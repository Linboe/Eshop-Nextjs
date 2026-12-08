// File: tests/sold-out.test.ts
// Owner: Products   Stories: P9
// Tests for sold-out products.
//
// - P9: a test product with stock 0 shows 'Sold out' on its page, and its button is off
// - P9: POST /api/orders with that product gives 409 (turned on when Orders calls checkStock in the checkout)
// - The test makes its own product named test-... and removes it in afterAll

import { afterAll, beforeAll, expect, test } from "vitest";
import { sql } from "../lib/db";
import { get } from "./helpers";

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

test.todo("P9: POST /api/orders with that product gives 409");