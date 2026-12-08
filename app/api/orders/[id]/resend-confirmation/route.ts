// File: app/api/orders/[id]/resend-confirmation/route.ts
// Owner: Customers   Stories: see docs/PRD.md   Ticket numbers: set when the tickets are written
// POST /api/orders/[id]/resend-confirmation: 'Send again'.
//
// - Check the login with getCurrentUser, and the id with the Zod schema
// - Not the customer's own order, a missing order, or an order that is not paid: 404
// - In one SQL statement, set confirmation_sent_at = now() only if it is empty or older than 1 minute. Nothing changed: 429 with { retryAfterSeconds }
// - Send with sendOrderConfirmation(orderId, 'resend'). Failure: put the old time back and answer 502
// - Success: 200 with { sentAt }

export async function POST() {
  return Response.json({ error: "Not built yet" }, { status: 501 });
}
