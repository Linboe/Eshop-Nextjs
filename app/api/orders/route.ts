// File: app/api/orders/route.ts
// Owner: Orders   Ticket: 21
// POST /api/orders { fullName, address, postcode, city, items }.
//
// - 401 not logged in. 400 empty field, empty cart or unknown product
// - 409 not enough stock. Prices come from the database
// - 201 { id, url } sends the customer to Stripe. 502 if Stripe is down, and the order is cancelled
// - A key that does not start with sk_test_ starts no payment

import { getCurrentUser } from "@/lib/auth";
import { saveDetails } from "@/lib/customer-details";
import { cancelOrder, createPendingOrder } from "@/lib/orders";
import { createCheckoutSession, PaymentUnavailableError } from "@/lib/integrations/payment";
import { checkoutBody } from "@/lib/schemas/orders";
import { checkStock } from "@/lib/stock";

const UNAVAILABLE = "Payment is unavailable right now, please try again";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Not logged in" }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Please fill in all fields" }, { status: 400 });
  }

  const parsed = checkoutBody.safeParse(payload);
  if (!parsed.success) {
    const onlyItems = parsed.error.issues.every((issue) => issue.path[0] === "items");
    const error = onlyItems ? "Your cart is empty" : "Please fill in all fields";
    return Response.json({ error }, { status: 400 });
  }

  const { fullName, address, postcode, city, items } = parsed.data;
  const stock = await checkStock(items);
  if (!stock.ok) {
    return Response.json({ error: "Not enough stock", problems: stock.problems }, { status: 409 });
  }

  if (!(process.env.STRIPE_SECRET_KEY ?? "").startsWith("sk_test_")) {
    return Response.json({ error: UNAVAILABLE }, { status: 502 });
  }

  const order = await createPendingOrder(user.id, { fullName, address, postcode, city }, items);
  if (!order) {
    return Response.json({ error: "Unknown product" }, { status: 400 });
  }

  // Remember the delivery details for the next checkout. A failure here must not stop the payment
  try {
    await saveDetails(user.id, { fullName, address, postcode, city });
  } catch (error) {
    console.error("Could not save the delivery details:", error);
  }

  try {
    const session = await createCheckoutSession({
      orderId: order.id,
      items: order.items,
      customerEmail: user.email,
      origin: new URL(request.url).origin,
    });
    return Response.json({ id: order.id, url: session.url }, { status: 201 });
  } catch (error) {
    await cancelOrder(order.id);
    const message = error instanceof PaymentUnavailableError ? error.message : UNAVAILABLE;
    return Response.json({ id: order.id, error: message }, { status: 502 });
  }
}
