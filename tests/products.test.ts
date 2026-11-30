// File: tests/products.test.ts
// Owner: Person A (Products)   Tickets: 02, 04, 05
// Integration tests for the product pages.
//
// - /products shows a product's name
// - ?category=lighting shows a lighting product and not a furniture product; ?category=unknown shows "No products in this category"
// - /products/[id] shows the name and "Add to cart"; /products/999999 gives 404

import { expect, test } from "vitest";
import { get, someProducts } from "./helpers";

test("P1: /products shows the products", async () => {
  const [product] = await someProducts();
  const res = await get("/products");
  expect(res.status).toBe(200);
  expect(await res.text()).toContain(product.name);
});