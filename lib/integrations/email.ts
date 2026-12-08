// File: lib/integrations/email.ts
// Owner: Customers   Stories: C1, C2
// All code that talks to Resend, with fetch (no library).
// The function below is the agreed contract (docs/PRD.md, Touchpoints). Customers fills it in.
//
// - sendOrderConfirmation reads the address, the items and the total from the database, never from the browser
// - Idempotency-Key: automatic = "order-confirmation-<orderId>", resend = a new random key every time
// - If EMAIL_TEST_RECIPIENT is set, the email goes there instead
// - A time limit of 8 seconds. If Resend is down, throw EmailUnavailableError

export type ConfirmationKind = "automatic" | "resend";

export class EmailUnavailableError extends Error {
  constructor(reason: string) {
    super(`Email is not available: ${reason}`);
    this.name = "EmailUnavailableError";
  }
}

export async function sendOrderConfirmation(orderId: number, kind: ConfirmationKind): Promise<void> {
  void orderId;
  void kind;
  throw new Error("Not built yet (Customers, ticket 25)");
}
