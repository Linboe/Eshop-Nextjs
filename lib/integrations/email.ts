// File: lib/integrations/email.ts
// Owner: Customers   Stories: C1, C2
// All code that talks to Resend, with fetch (no library).
// The function below is the agreed contract (docs/PRD.md, Touchpoints). Customers fills it in.
//
// - sendOrderConfirmation reads the address, the items and the total from the database, never from the browser
// - Idempotency-Key: automatic = "order-confirmation-<orderId>", resend = a new random key every time
// - If EMAIL_TEST_RECIPIENT is set, the email goes there instead
// - A time limit of 8 seconds. If Resend is down, throw EmailUnavailableError

import { randomUUID } from "node:crypto";
import { sql } from "@/lib/db";
import { getOrderEmail } from "@/lib/order-email";

export type ConfirmationKind = "automatic" | "resend";
export type EmailFailureOutcome = "rejected" | "uncertain";

export class EmailUnavailableError extends Error {
  constructor(reason: string, readonly outcome: EmailFailureOutcome = "uncertain") {
    super(`Email is not available: ${reason}`);
    this.name = "EmailUnavailableError";
  }
}

export async function sendOrderConfirmation(orderId: number, kind: ConfirmationKind): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM;
  if (!apiKey || !from) throw new EmailUnavailableError("Resend is not configured", "rejected");

  const email = await getOrderEmail(orderId);
  const idempotencyKey =
    kind === "automatic" ? `order-confirmation-${orderId}` : `resend-${randomUUID()}`;

  let response: Response;
  try {
    response = await fetch(process.env.RESEND_API_URL || "https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify({
        from,
        to: process.env.EMAIL_TEST_RECIPIENT || email.to,
        subject: email.subject,
        html: email.html,
        text: email.text,
      }),
      signal: AbortSignal.timeout(8_000),
    });
  } catch {
    throw new EmailUnavailableError("Resend did not respond", "uncertain");
  }

  if (!response.ok) {
    const outcome =
      response.status === 408 || response.status >= 500 ? "uncertain" : "rejected";
    throw new EmailUnavailableError(`Resend returned HTTP ${response.status}`, outcome);
  }
  await sql`update orders set confirmation_sent_at = now() where id = ${orderId}`;
}
