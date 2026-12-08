// File: tests/checkout.test.ts
// Owner: Orders   Stories: O2, O5   Ticket: 21
// Tests for starting the payment.
//
// - Without a login: 401. An empty field: 400. Not enough stock: 409
// - A valid order is saved as pending, the total comes from the database, and the answer has a Stripe url
// - O3 stays for ticket 22

import { afterAll, expect, test } from "vitest";
import { sql } from "../lib/db";
import { loginAsTestUser, postJson, someProducts } from "./helpers";

const orderIds: number[] = [];
const productIds: number[] = [];

afterAll(async () => {
  if (orderIds.length > 0) await sql`delete from orders where id in ${sql(orderIds)}`;
  if (productIds.length > 0) await sql`delete from products where id in ${sql(productIds)}`;
});

test("POST /api/orders without a login returns 401", async () => {
  const res = await postJson("/api/orders", {
    fullName: "test-checkout",
    address: "Street 1",
    postcode: "12345",
    city: "Town",
    items: [{ productId: 1, quantity: 1 }],
  });
  expect(res.status).toBe(401);
});

test("an empty delivery field returns 400", async () => {
  const cookie = await loginAsTestUser();
  const [product] = await someProducts();
  const res = await postJson(
    "/api/orders",
    {
      fullName: "",
      address: "Street 1",
      postcode: "12345",
      city: "Town",
      items: [{ productId: Number(product.id), quantity: 1 }],
    },
    cookie,
  );
  expect(res.status).toBe(400);
  const body = await res.json();
  expect(body.error).toBe("Please fill in all fields");
});

test("not enough stock returns 409 and saves no order", async () => {
  const cookie = await loginAsTestUser();
  const [product] = await sql<{ id: number }[]>`
    insert into products (name, description, material, price, stock, category, image_url)
    values (${"test-checkout-stock"}, ${"A test product"}, ${"Test"}, 100, 0, ${"decor"}, ${"/images/brass-vase.jpg"})
    returning id
  `;
  productIds.push(Number(product.id));

  const res = await postJson(
    "/api/orders",
    {
      fullName: "test-checkout-stock",
      address: "Street 1",
      postcode: "12345",
      city: "Town",
      items: [{ productId: Number(product.id), quantity: 1 }],
    },
    cookie,
  );
  expect(res.status).toBe(409);
  const saved = await sql`select id from orders where full_name = ${"test-checkout-stock"}`;
  expect(saved).toHaveLength(0);
});

test("a valid order is pending and the answer has a Stripe url", async () => {
  const cookie = await loginAsTestUser();
  const [product] = await someProducts();
  const quantity = 2;
  const res = await postJson(
    "/api/orders",
    {
      fullName: "test-checkout",
      address: "Street 1",
      postcode: "12345",
      city: "Town",
      items: [{ productId: Number(product.id), quantity, price: 1 }],
    },
    cookie,
  );
  const body = await res.json();
  if (body.id) orderIds.push(Number(body.id));
  expect(res.status).toBe(201);
  expect(body.url).toContain("checkout.stripe.com");

  const [saved] = await sql<{ total: number; status: string; unit_price: number }[]>`
    select orders.total, orders.status, order_items.unit_price
    from orders
    join order_items on order_items.order_id = orders.id
    where orders.id = ${body.id}
  `;
  expect(saved.status).toBe("pending");
  expect(Number(saved.unit_price)).toBe(Number(product.price));
  expect(Number(saved.total)).toBe(Number(product.price) * quantity);
});

test.todo("O3: a pending order shows 'We are confirming your payment', someone else's order gives 404, and opening the page does not change the status");
