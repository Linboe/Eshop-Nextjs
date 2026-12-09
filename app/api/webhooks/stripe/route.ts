// File: app/api/webhooks/stripe/route.ts
// Owner: Orders   Stories: O6, O7, O8   Ticket: 23, 24
// POST /api/webhooks/stripe. Stripe calls this when a payment is finished or runs out of time.
//
// 1. verifyWebhook on the raw body. Wrong or missing signature: 400
// 2. checkout.session.expired: cancel the pending order. A paid order is left as it is
// 3. checkout.session.completed: markOrderPaid in one transaction. If that throws: 500
// 4. Out of stock: cancel the order, refund the payment, answer 200. No email and no search update
// 5. Only when the order changed to paid: sendOrderConfirmation. A failure is logged
// 6. Only when the order changed to paid: updateSearchStock. A failure is logged, even if the email failed
// 7. Answer 200

import { sendOrderConfirmation } from "@/lib/integrations/email";
import { refundPayment, verifyWebhook } from "@/lib/integrations/payment";
import { updateSearchStock } from "@/lib/integrations/search";
import { cancelOrder, markOrderPaid } from "@/lib/orders";

export async function POST(request: Request) {
  const rawBody = await request.text();
  let event: ReturnType<typeof verifyWebhook>;
  try {
    event = verifyWebhook(rawBody, request.headers.get("stripe-signature"));
  } catch {
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type !== "checkout.session.expired" && event.type !== "checkout.session.completed") {
    return Response.json({ received: true });
  }

  const orderId = Number(event.data.object.client_reference_id);
  if (!Number.isInteger(orderId)) {
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.expired") {
    await cancelOrder(orderId);
    return Response.json({ received: true });
  }

  let result: Awaited<ReturnType<typeof markOrderPaid>>;
  try {
    result = await markOrderPaid(orderId);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Could not save the payment" }, { status: 500 });
  }

  if (result.status === "out-of-stock") {
    await cancelOrder(orderId);
    try {
      const paymentIntent = event.data.object.payment_intent;
      if (typeof paymentIntent !== "string") throw new Error("Refund failed");
      await refundPayment(paymentIntent);
    } catch (error) {
      console.error(error);
    }
    return Response.json({ received: true });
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
