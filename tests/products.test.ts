import { expect, test } from "vitest";
import { get, someProducts } from "./helpers";

test("P1: /products shows the products", async () => {
  const [product] = await someProducts();
  const res = await get("/products");
  expect(res.status).toBe(200);
  expect(await res.text()).toContain(product.name);
});

test("P2: filtering by category shows only that category", async () => {
  const lighting = await get("/products?category=lighting");
  const html = await lighting.text();
  expect(lighting.status).toBe(200);
  expect(html).toContain("Arc Floor Lamp");
  expect(html).not.toContain("Oak Lounge Chair");
});

test("P2: an unknown category shows a message", async () => {
  const res = await get("/products?category=unknown");
  expect(res.status).toBe(200);
  expect(await res.text()).toContain("No products in this category");
});

test("P3: a product page shows the product", async () => {
  const [product] = await someProducts();
  const res = await get(`/products/${product.id}`);
  expect(res.status).toBe(200);
  expect(await res.text()).toContain(product.name);
});

test("P3: a product that does not exist gives 404", async () => {
  const res = await get("/products/999999");
  expect(res.status).toBe(404);
});

test("P4: the product page has the add to cart button", async () => {
  const [product] = await someProducts();
  const res = await get(`/products/${product.id}`);
  expect(await res.text()).toContain("Add to cart");
});
