// File: lib/integrations/payment.ts
// Owner: Orders   Stories: O2, O5, O8   Ticket: 21, 24
// All code that talks to Stripe. No other file imports stripe.
//
// - createCheckoutSession({ orderId, items, customerEmail }) returns { url, sessionId }
// - Prices are kronor from the database, sent to Stripe as öre. The session lasts 30 minutes
// - client_reference_id is the order number. An idempotency key stops a second session for the same order
// - Refuse to start unless STRIPE_SECRET_KEY starts with sk_test_
// - A time limit of 10 seconds. If Stripe is down, throw PaymentUnavailableError
// - verifyWebhook(rawBody, header) checks Stripe's signature. A bad or missing signature throws
// - refundPayment(paymentIntentId) refunds a finished payment. It throws if Stripe refuses

import { createHmac, timingSafeEqual } from "node:crypto";

const MESSAGE = "Payment is unavailable right now, please try again";

export class PaymentUnavailableError extends Error {
  constructor() {
    super(MESSAGE);
    this.name = "PaymentUnavailableError";
  }
}

type CheckoutItem = { name: string; unitPrice: number; quantity: number };

export async function createCheckoutSession({
  orderId,
  items,
  customerEmail,
  origin,
}: {
  orderId: number;
  items: CheckoutItem[];
  customerEmail: string;
  origin: string;
}) {
  const secret = process.env.STRIPE_SECRET_KEY ?? "";
  if (!secret.startsWith("sk_test_")) throw new PaymentUnavailableError();

  const params = new URLSearchParams();
  params.set("mode", "payment");
  params.set("success_url", `${origin}/orders/${orderId}`);
  params.set("cancel_url", `${origin}/cart`);
  params.set("client_reference_id", String(orderId));
  params.set("customer_email", customerEmail);
  params.set("expires_at", String(Math.floor(Date.now() / 1000) + 30 * 60));
  items.forEach((item, index) => {
    params.set(`line_items[${index}][quantity]`, String(item.quantity));
    params.set(`line_items[${index}][price_data][currency]`, "sek");
    params.set(`line_items[${index}][price_data][unit_amount]`, String(item.unitPrice * 100));
    params.set(`line_items[${index}][price_data][product_data][name]`, item.name);
  });

  let res: Response;
  try {
    res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "Idempotency-Key": `order-${orderId}`,
      },
      body: params,
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new PaymentUnavailableError();
  }

  if (!res.ok) throw new PaymentUnavailableError();
  const data: { id?: unknown; url?: unknown } = await res.json();
  if (typeof data.id !== "string" || typeof data.url !== "string") throw new PaymentUnavailableError();
  return { url: data.url, sessionId: data.id };
}

// Sends the money back for one payment. Throws when Stripe does not refund it.
export async function refundPayment(paymentIntentId: string) {
  const secret = process.env.STRIPE_SECRET_KEY ?? "";
  if (!secret.startsWith("sk_test_")) throw new Error("Refund failed");

  const params = new URLSearchParams();
  params.set("payment_intent", paymentIntentId);

  let res: Response;
  try {
    res = await fetch("https://api.stripe.com/v1/refunds", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params,
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new Error("Refund failed");
  }

  if (!res.ok) throw new Error("Refund failed");
}

// Stripe signs the raw body. The header looks like t=<unix time>,v1=<hex>.
export function verifyWebhook(rawBody: string, header: string | null) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET ?? "";
  if (!header || !secret) throw new Error("Invalid signature");

  const parts = new Map<string, string[]>();
  for (const piece of header.split(",")) {
    const [key, value] = piece.split("=");
    if (!key || !value) continue;
    const list = parts.get(key) ?? [];
    list.push(value);
    parts.set(key, list);
  }

  const timestamp = parts.get("t")?.[0];
  const signatures = parts.get("v1") ?? [];
  if (!timestamp || signatures.length === 0) throw new Error("Invalid signature");

  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(age) || age > 5 * 60) throw new Error("Invalid signature");

  const expected = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
  const expectedBuffer = Buffer.from(expected);
  const matches = signatures.some((signature) => {
    const actual = Buffer.from(signature);
    return actual.length === expectedBuffer.length && timingSafeEqual(actual, expectedBuffer);
  });
  if (!matches) throw new Error("Invalid signature");

  const event = JSON.parse(rawBody) as {
    type?: unknown;
    data?: { object?: { client_reference_id?: unknown; payment_intent?: unknown } };
  };
  if (typeof event.type !== "string" || !event.data?.object) throw new Error("Invalid signature");
  return { type: event.type, data: { object: event.data.object } };
}
