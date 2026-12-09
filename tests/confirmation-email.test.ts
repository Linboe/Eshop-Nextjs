// File: tests/confirmation-email.test.ts
// Owner: Customers   Stories: see docs/PRD.md   Ticket numbers: set when the tickets are written
// Tests for the order confirmation.
//
// - C1: after the webhook has paid an order, confirmation_sent_at is set, and a second webhook call does not change it
// - C2: resend gives 200, a second try right after gives 429, someone else's order gives 404, an unpaid order gives 404
// - Set EMAIL_TEST_RECIPIENT=delivered@resend.dev, so no real email is sent

import { createHmac } from "node:crypto";
import { afterAll, expect, test } from "vitest";
import { sql } from "../lib/db";
import { BASE } from "./helpers";

const orderIds: number[] = [];
const productIds: number[] = [];

afterAll(async () => {
  if (orderIds.length > 0) await sql`delete from orders where id in ${sql(orderIds)}`;
  if (productIds.length > 0) await sql`delete from products where id in ${sql(productIds)}`;
});

function sign(body: string) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new Error("STRIPE_WEBHOOK_SECRET is not set");
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex");
  return `t=${timestamp},v1=${signature}`;
}

function completedEvent(orderId: number) {
  return JSON.stringify({
    id: `evt_test_confirmation_${orderId}`,
    type: "checkout.session.completed",
    data: {
      object: {
        id: `cs_test_confirmation_${orderId}`,
        client_reference_id: String(orderId),
      },
    },
  });
}

async function postWebhook(body: string) {
  return fetch(`${BASE}/api/webhooks/stripe`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "stripe-signature": sign(body),
    },
    body,
  });
}

test(
  "a paid order gets one confirmation and records the sent time",
  async () => {
    const email = process.env.TEST_USER_EMAIL;
    if (!email) throw new Error("TEST_USER_EMAIL is not set");
    if (!process.env.EMAIL_TEST_RECIPIENT) throw new Error("EMAIL_TEST_RECIPIENT is not set");

    const [user] = await sql<{ id: string }[]>`select id from auth.users where email = ${email}`;
    const [product] = await sql<{ id: number }[]>`
      insert into products (name, description, material, price, stock, category, image_url)
      values (${`test-confirmation-${Date.now()}`}, ${"A test product"}, ${"Test"}, 100, 5, ${"decor"}, ${"/images/brass-vase.jpg"})
      returning id
    `;
    productIds.push(Number(product.id));

    const [order] = await sql<{ id: number }[]>`
      insert into orders (user_id, full_name, address, postcode, city, total, status)
      values (${user.id}, ${"test-<script>alert(1)</script>"}, ${"Street 1"}, ${"12345"}, ${"Town"}, 200, ${"pending"})
      returning id
    `;
    orderIds.push(Number(order.id));
    await sql`
      insert into order_items (order_id, product_id, product_name, unit_price, quantity)
      values (${order.id}, ${product.id}, ${"test-confirmation product"}, 100, 2)
    `;

    const body = completedEvent(Number(order.id));
    const first = await postWebhook(body);
    expect(first.status).toBe(200);
    const [sent] = await sql<{ confirmation_sent_at: Date | null }[]>`
      select confirmation_sent_at from orders where id = ${order.id}
    `;
    expect(sent.confirmation_sent_at).not.toBeNull();

    const second = await postWebhook(body);
    expect(second.status).toBe(200);
    const [afterDuplicate] = await sql<{ confirmation_sent_at: Date | null }[]>`
      select confirmation_sent_at from orders where id = ${order.id}
    `;
    expect(String(afterDuplicate.confirmation_sent_at)).toBe(String(sent.confirmation_sent_at));
  },
  20_000,
);

test.todo("C2: resend gives 200, a second try right after gives 429, someone else's order gives 404, an unpaid order gives 404");
