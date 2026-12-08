// File: app/api/webhooks/stripe/route.ts
// Owner: Orders   Stories: O6   Ticket: 23
// POST /api/webhooks/stripe. Stripe calls this when a payment is finished.
//
// 1. verifyWebhook on the raw body. Wrong or missing signature: 400
// 2. checkout.session.completed: markOrderPaid in one transaction. If that throws: 500
// 3. Only when the order changed to paid: sendOrderConfirmation. A failure is logged
// 4. Only when the order changed to paid: updateSearchStock. A failure is logged, even if the email failed
// 5. Answer 200

import { sendOrderConfirmation } from "@/lib/integrations/email";
import { verifyWebhook } from "@/lib/integrations/payment";
import { updateSearchStock } from "@/lib/integrations/search";
import { markOrderPaid } from "@/lib/orders";

export async function POST(request: Request) {
  const rawBody = await request.text();
  let event: ReturnType<typeof verifyWebhook>;
  try {
    event = verifyWebhook(rawBody, request.headers.get("stripe-signature"));
  } catch {
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed") {
    return Response.json({ received: true });
  }

  const orderId = Number(event.data.object.client_reference_id);
  if (!Number.isInteger(orderId)) {
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }

  let result: Awaited<ReturnType<typeof markOrderPaid>>;
  try {
    result = await markOrderPaid(orderId);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Could not save the payment" }, { status: 500 });
  }

  if (result.status === "paid") {
    try {
      await sendOrderConfirmation(orderId, "automatic");
    } catch (error) {
      console.error(error);
    }
    try {
      await updateSearchStock(result.stock);
    } catch (error) {
      console.error(error);
    }
  }

  return Response.json({ received: true });
}
