// File: app/api/webhooks/stripe/route.ts
// Owner: Orders   Stories: see docs/PRD.md   Ticket numbers: set when the tickets are written
// POST /api/webhooks/stripe: Stripe calls it. All three roles meet here.
//
// - 1. Verify the signature with verifyWebhook, using the raw text of the body. Wrong or missing: 400
// - 2. checkout.session.completed: markOrderPaid. Failure: 500, so Stripe tries again. checkout.session.expired: cancelOrder
// - 3. Only if step 2 changed the order: sendOrderConfirmation(orderId, 'automatic'). Failure: log it and go on
// - 4. Only if step 2 changed the order: updateSearchStock(stock). Failure: log it and go on. Run this even if the email failed
// - 5. Answer 200. Out of stock: cancel the order, refund the payment, answer 200 and skip steps 3 and 4

export async function POST() {
  return Response.json({ error: "Not built yet" }, { status: 501 });
}
