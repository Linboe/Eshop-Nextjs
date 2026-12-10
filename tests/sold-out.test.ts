// File: tests/sold-out.test.ts
// Owner: Products   Stories: P9
// Tests for sold-out products.
//
// - P9: a test product with stock 0 shows 'Sold out' on its page, and its button is off
// - P9: POST /api/orders with that product gives 409 (turned on when Orders calls checkStock in the checkout)
// - The test makes its own product named test-... and removes it in afterAll

import { afterAll, beforeAll, expect, test } from "vitest";
import { sql } from "../lib/db";
import { get, loginAsTestUser, postJson } from "./helpers";

let productId: number;

beforeAll(async () => {
  const [product] = await sql<{ id: number }[]>`
    insert into products (name, description, material, price, stock, category, image_url)
    values (${`test-sold-out-${Date.now()}`}, 'A test product', 'Test', 100, 0, 'decor', '/images/brass-vase.jpg')
    returning id
  `;
  productId = product.id;
});

afterAll(async () => {
  if (productId) await sql`delete from products where id = ${productId}`;
});

test("P9: a product with stock 0 shows 'Sold out' on its page", async () => {
  const res = await get(`/products/${productId}`);
  const html = await res.text();
  expect(res.status).toBe(200);
  expect(html).toContain("Sold out");
  expect(html).not.toContain(">Add to cart<");
  expect(html).toMatch(/<button[^>]*disabled/);
});

const delivery = {
  fullName: `test-sold-out-${Date.now()}`,
  address: "Street 1",
  postcode: "12345",
  city: "Town",
};

test("P9: POST /api/orders with a sold-out product gives 409 and saves no order", async () => {
  const cookie = await loginAsTestUser();
  const res = await postJson("/api/orders", { ...delivery, items: [{ productId, quantity: 1 }] }, cookie);
  expect(res.status).toBe(409);

  const body = await res.json();
  expect(body.problems).toHaveLength(1);
  expect(body.problems[0].productId).toBe(productId);
  expect(body.problems[0].name).toContain("test-sold-out");
  expect(body.problems[0].available).toBe(0);

  const saved = await sql`select id from orders where full_name = ${delivery.fullName}`;
  expect(saved).toHaveLength(0);
});

test("P9: ordering more than the stock gives 409 and says how many are left", async () => {
  const cookie = await loginAsTestUser();
  const [few] = await sql<{ id: number }[]>`
    insert into products (name, description, material, price, stock, category, image_url)
    values (${`test-low-stock-${Date.now()}`}, 'A test product', 'Test', 100, 2, 'decor', '/images/brass-vase.jpg')
    returning id
  `;
  try {
    const res = await postJson("/api/orders", { ...delivery, items: [{ productId: Number(few.id), quantity: 3 }] }, cookie);
    expect(res.status).toBe(409);
    const body = await res.json();
    expect(body.problems[0].available).toBe(2);
  } finally {
    await sql`delete from products where id = ${few.id}`;
  }
});

test("P9: a product with enough stock is not blocked by the stock check", async () => {
  const cookie = await loginAsTestUser();
  const [enough] = await sql<{ id: number }[]>`
    insert into products (name, description, material, price, stock, category, image_url)
    values (${`test-enough-stock-${Date.now()}`}, 'A test product', 'Test', 100, 5, 'decor', '/images/brass-vase.jpg')
    returning id
  `;
  let orderId: number | undefined;
  try {
    const res = await postJson("/api/orders", { ...delivery, items: [{ productId: Number(enough.id), quantity: 5 }] }, cookie);
    expect(res.status).toBe(201);
    orderId = Number((await res.json()).id);
  } finally {
    await sql`delete from orders where id in (select order_id from order_items where product_id = ${enough.id})`;
    await sql`delete from products where id = ${enough.id}`;
  }
});