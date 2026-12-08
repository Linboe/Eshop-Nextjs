// File: lib/integrations/email.ts
// Owner: Customers   Stories: see docs/PRD.md   Ticket numbers: set when the tickets are written
// All code that talks to Resend, with fetch (no library).
//
// - sendOrderConfirmation(orderId, kind) where kind is 'automatic' or 'resend'. It reads the address, the items and the total from the database, never from the browser
// - POST https://api.resend.com/emails with an Authorization header and an Idempotency-Key. Automatic: 'order-confirmation-<orderId>'. Resend: a new random key every time
// - If EMAIL_TEST_RECIPIENT is set, send to that address instead (delivered@resend.dev while developing)
// - A time limit on every call (about 8 seconds). If Resend is down, throw an EmailUnavailableError
//
// Ticket 25 fills in the real email. Until then the call fails, and the webhook logs it.

export async function sendOrderConfirmation(orderId: number, kind: "automatic" | "resend") {
  void orderId;
  void kind;
  throw new Error("Email is not built yet");
}
