// File: tests/confirmation-email.test.ts
// Owner: Customers   Stories: see docs/PRD.md   Ticket numbers: set when the tickets are written
// Tests for the order confirmation.
//
// - C1: after the webhook has paid an order, confirmation_sent_at is set, and a second webhook call does not change it
// - C2: resend gives 200, a second try right after gives 429, someone else's order gives 404, an unpaid order gives 404
// - Set EMAIL_TEST_RECIPIENT=delivered@resend.dev, so no real email is sent

import { createHmac } from "node:crypto";
import { createServer } from "node:http";
import { afterAll, afterEach, beforeAll, expect, test } from "vitest";
import { sql } from "../lib/db";
import { BASE, loginAsTestUser, postJson } from "./helpers";

const orderIds: number[] = [];
const productIds: number[] = [];
const extraEmails: string[] = [];
const resendResponses: number[] = [];
let resendRequestCount = 0;

beforeAll(async () => {
  const configuredUrl = process.env.RESEND_API_URL;
  if (!configuredUrl) {
    throw new Error(
      "Set RESEND_API_URL=http://127.0.0.1:4173/emails and restart npm run dev before running these integration tests",
    );
  }

  const endpoint = new URL(configuredUrl);
  if (endpoint.hostname !== "127.0.0.1" || !endpoint.port) {
    throw new Error("RESEND_API_URL must point to the local test stub at 127.0.0.1");
  }

  await new Promise<void>((resolve, reject) => {
    const server = createServer((_request, response) => {
      resendRequestCount += 1;
      const status = resendResponses.shift() ?? 200;
      response.writeHead(status, { "Content-Type": "application/json" });
      response.end(JSON.stringify(status < 300 ? { id: "test-email" } : { error: "test rejection" }));
    });
    server.once("error", reject);
    server.listen(Number(endpoint.port), endpoint.hostname, () => {
      server.unref();
      resolve();
    });
  });
});

afterEach(() => {
  resendResponses.length = 0;
});

afterAll(async () => {
  if (orderIds.length > 0) await sql`delete from orders where id in ${sql(orderIds)}`;
  if (productIds.length > 0) await sql`delete from products where id in ${sql(productIds)}`;
  if (extraEmails.length > 0) await sql`delete from auth.users where email in ${sql(extraEmails)}`;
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

function postResend(orderId: string | number, cookie = "") {
  return fetch(`${BASE}/api/orders/${orderId}/resend-confirmation`, {
    method: "POST",
    headers: cookie ? { Cookie: cookie } : {},
  });
}

async function makeOrder(status: "paid" | "pending" = "paid", userId?: string) {
  let ownerId = userId;
  if (!ownerId) {
    const email = process.env.TEST_USER_EMAIL;
    if (!email) throw new Error("TEST_USER_EMAIL is not set");
    const [user] = await sql<{ id: string }[]>`select id from auth.users where email = ${email}`;
    ownerId = user.id;
  }

  const [product] = await sql<{ id: number }[]>`
    insert into products (name, description, material, price, stock, category, image_url)
    values (${`test-resend-${Date.now()}`}, ${"A test product"}, ${"Test"}, 100, 5, ${"decor"}, ${"/images/brass-vase.jpg"})
    returning id
  `;
  productIds.push(Number(product.id));

  const [order] = await sql<{ id: number }[]>`
    insert into orders (user_id, full_name, address, postcode, city, total, status)
    values (${ownerId}, ${"test-resend-order"}, ${"Street 1"}, ${"12345"}, ${"Town"}, 100, ${status})
    returning id
  `;
  orderIds.push(Number(order.id));
  await sql`
    insert into order_items (order_id, product_id, product_name, unit_price, quantity)
    values (${order.id}, ${product.id}, ${"test-resend product"}, 100, 1)
  `;
  return Number(order.id);
}

test("C2: only paid orders show the resend button in order history", async () => {
  const cookie = await loginAsTestUser();
  const paidOrderId = await makeOrder("paid");
  const pendingOrderId = await makeOrder("pending");

  const response = await fetch(`${BASE}/profile`, {
    headers: { Cookie: cookie },
  });
  expect(response.status).toBe(200);

  const html = await response.text();
  const orderItems = html.split("</li>");
  const paidOrderItem = orderItems.find((item) => item.includes(`href="/orders/${paidOrderId}"`));
  const pendingOrderItem = orderItems.find((item) =>
    item.includes(`href="/orders/${pendingOrderId}"`),
  );

  expect(paidOrderItem).toContain("Send again");
  expect(pendingOrderItem).not.toContain("Send again");
});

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

test("C2: POST resend confirmation without login returns 401", async () => {
  const res = await fetch(`${BASE}/api/orders/123/resend-confirmation`, { method: "POST" });
  expect(res.status).toBe(401);
});

test("C2: an invalid order id returns 400", async () => {
  const cookie = await loginAsTestUser();
  const res = await postResend("not-an-order-id", cookie);
  expect(res.status).toBe(400);
});

test("C2: a missing order and an unpaid order return 404", async () => {
  const cookie = await loginAsTestUser();
  const unpaidOrderId = await makeOrder("pending");

  const missing = await postResend(999999999, cookie);
  const unpaid = await postResend(unpaidOrderId, cookie);

  expect(missing.status).toBe(404);
  expect(unpaid.status).toBe(404);
});

test("C2: another customer's paid order returns 404", async () => {
  const cookie = await loginAsTestUser();
  const email = `test-resend-other-${Date.now()}@example.com`;
  extraEmails.push(email);
  const registered = await postJson("/api/auth/register", {
    email,
    password: "test-password-123",
    fullName: "test-resend-other",
  });
  expect(registered.status).toBe(201);
  const [otherUser] = await sql<{ id: string }[]>`
    select id from auth.users where email = ${email}
  `;
  const orderId = await makeOrder("paid", otherUser.id);

  const res = await postResend(orderId, cookie);
  expect(res.status).toBe(404);
});

test(
  "C2: the owner can resend a paid order once per minute",
  async () => {
    if (!process.env.EMAIL_TEST_RECIPIENT) throw new Error("EMAIL_TEST_RECIPIENT is not set");
    const cookie = await loginAsTestUser();
    const orderId = await makeOrder();

    const sentResponse = await postResend(orderId, cookie);
    expect(sentResponse.status).toBe(200);
    const sentBody = await sentResponse.json();
    expect(typeof sentBody.sentAt).toBe("string");

    const [sent] = await sql<{
      confirmation_sent_at: Date | null;
      confirmation_attempted_at: Date | null;
    }[]>`
      select confirmation_sent_at, confirmation_attempted_at from orders where id = ${orderId}
    `;
    expect(sent.confirmation_sent_at).not.toBeNull();
    expect(sent.confirmation_attempted_at).not.toBeNull();

    const limitedResponse = await postResend(orderId, cookie);
    expect(limitedResponse.status).toBe(429);
    const limitedBody = await limitedResponse.json();
    expect(Number.isInteger(limitedBody.retryAfterSeconds)).toBe(true);
    expect(limitedBody.retryAfterSeconds).toBeGreaterThan(0);
    expect(limitedBody.retryAfterSeconds).toBeLessThanOrEqual(60);

    const [afterLimit] = await sql<{
      confirmation_sent_at: Date | null;
      confirmation_attempted_at: Date | null;
    }[]>`
      select confirmation_sent_at, confirmation_attempted_at from orders where id = ${orderId}
    `;
    expect(String(afterLimit.confirmation_sent_at)).toBe(String(sent.confirmation_sent_at));
    expect(String(afterLimit.confirmation_attempted_at)).toBe(String(sent.confirmation_attempted_at));
  },
  20_000,
);

test(
  "C2: concurrent resend requests reserve only one attempt",
  async () => {
    if (!process.env.EMAIL_TEST_RECIPIENT) throw new Error("EMAIL_TEST_RECIPIENT is not set");
    const cookie = await loginAsTestUser();
    const orderId = await makeOrder();

    const responses = await Promise.all([
      postResend(orderId, cookie),
      postResend(orderId, cookie),
    ]);

    expect(responses.map((response) => response.status).sort()).toEqual([200, 429]);
  },
  20_000,
);

test(
  "C2: a definitive email rejection releases the reservation for an immediate retry",
  async () => {
    const cookie = await loginAsTestUser();
    const orderId = await makeOrder();
    const requestsBefore = resendRequestCount;
    resendResponses.push(422, 200);

    const rejected = await postResend(orderId, cookie);
    expect(rejected.status).toBe(502);
    const [afterRejection] = await sql<{
      confirmation_attempted_at: Date | null;
      confirmation_sent_at: Date | null;
    }[]>`
      select confirmation_attempted_at, confirmation_sent_at from orders where id = ${orderId}
    `;
    expect(afterRejection.confirmation_attempted_at).toBeNull();
    expect(afterRejection.confirmation_sent_at).toBeNull();

    const retry = await postResend(orderId, cookie);
    expect(retry.status).toBe(200);
    expect(resendRequestCount).toBe(requestsBefore + 2);
  },
  20_000,
);

test(
  "C2: an uncertain email outcome keeps the reservation and blocks an immediate retry",
  async () => {
    const cookie = await loginAsTestUser();
    const orderId = await makeOrder();
    const requestsBefore = resendRequestCount;
    resendResponses.push(503);

    const uncertain = await postResend(orderId, cookie);
    expect(uncertain.status).toBe(502);
    const [afterUncertain] = await sql<{
      confirmation_attempted_at: Date | null;
      confirmation_sent_at: Date | null;
    }[]>`
      select confirmation_attempted_at, confirmation_sent_at from orders where id = ${orderId}
    `;
    expect(afterUncertain.confirmation_attempted_at).not.toBeNull();
    expect(afterUncertain.confirmation_sent_at).toBeNull();

    const retry = await postResend(orderId, cookie);
    expect(retry.status).toBe(429);
    const retryBody = await retry.json();
    expect(Number.isInteger(retryBody.retryAfterSeconds)).toBe(true);
    expect(retryBody.retryAfterSeconds).toBeGreaterThan(0);
    expect(resendRequestCount).toBe(requestsBefore + 1);
  },
  20_000,
);
