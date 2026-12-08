// File: tests/search.test.ts
// Owner: Products   Stories: P6, P7
// Tests for the paging (ticket 19) and the search (ticket 20).
// - P6: search finds a product, no matches, a too long search word, search together with category and page
//
// - P7: 6 products per page, ?page=2 shows the next products, "Page 1 of N"
// - P7: Previous is off on page 1, Next is off on the last page
// - P7: ?page=0, ?page=abc and a page after the last show "This page does not exist"
// - The links keep the category and the search word
// - Needs npm run dev (like the other page tests), except the link tests

import { expect, test } from "vitest";
import { sql } from "../lib/db";
import { parseProductQuery, PER_PAGE, productListHref } from "../lib/schemas/products";
import { get } from "./helpers";

async function productsInOrder(category?: string) {
  const rows = category
    ? await sql<{ name: string }[]>`select name from products where category = ${category} order by id`
    : await sql<{ name: string }[]>`select name from products order by id`;
  return rows.map((row) => row.name);
}

test("P7: page 1 shows the first 6 products and 'Page 1 of N'", async () => {
  const names = await productsInOrder();
  const totalPages = Math.max(1, Math.ceil(names.length / PER_PAGE));
  const res = await get("/products");
  const html = await res.text();

  expect(res.status).toBe(200);
  expect(html).toContain(names[0]);
  expect(html).toContain(`Page 1 of ${totalPages}`);
  if (names.length > PER_PAGE) expect(html).not.toContain(names[PER_PAGE]);
});

test("P7: ?page=2 shows the next products", async () => {
  const names = await productsInOrder();
  if (names.length <= PER_PAGE) return; // fewer than 7 products: there is no page 2

  const res = await get("/products?page=2");
  const html = await res.text();
  expect(res.status).toBe(200);
  expect(html).toContain(names[PER_PAGE]);
  expect(html).not.toContain(names[0]);
  expect(html).toContain(`Page 2 of`);
  expect(html).toContain('href="/products"'); // Previous goes back to page 1
});

test("P7: Previous is off on the first page and Next is off on the last page", async () => {
  const names = await productsInOrder();
  const totalPages = Math.max(1, Math.ceil(names.length / PER_PAGE));

  const firstHtml = await (await get("/products")).text();
  expect(firstHtml).toMatch(/<span[^>]*aria-disabled="true"[^>]*>← Previous/);

  const lastHtml = await (await get(`/products?page=${totalPages}`)).text();
  expect(lastHtml).toMatch(/<span[^>]*aria-disabled="true"[^>]*>Next →/);
});

test("P7: a category keeps its own page count", async () => {
  const names = await productsInOrder("lighting");
  const totalPages = Math.max(1, Math.ceil(names.length / PER_PAGE));
  const res = await get("/products?category=lighting&page=1");
  const html = await res.text();
  expect(res.status).toBe(200);
  expect(html).toContain(`Page 1 of ${totalPages}`);
});

test.each(["0", "abc", "-1", "1.5", "999"])("P7: ?page=%s shows 'This page does not exist'", async (page) => {
  const res = await get(`/products?page=${page}`);
  const html = await res.text();
  expect(res.status).toBe(200);
  expect(html).toContain("This page does not exist");
  expect(html).toContain("Go to page 1");
});

test("the links keep the search word and the category, and leave out page 1", () => {
  expect(productListHref({})).toBe("/products");
  expect(productListHref({ page: 1 })).toBe("/products");
  expect(productListHref({ category: "decor", page: 2 })).toBe("/products?category=decor&page=2");
  expect(productListHref({ q: "oak lamp", category: "lighting", page: 3 })).toBe(
    "/products?q=oak+lamp&category=lighting&page=3",
  );
});

test("the URL check accepts good values and refuses bad ones", () => {
  expect(parseProductQuery({}).page).toBe(1);
  expect(parseProductQuery({ page: "2" }).page).toBe(2);
  expect(parseProductQuery({ page: "0" }).page).toBeNull();
  expect(parseProductQuery({ page: "abc" }).page).toBeNull();
  expect(parseProductQuery({ category: "decor" }).category).toBe("decor");
  expect(parseProductQuery({ category: "unknown" }).unknownCategory).toBe(true);
  expect(parseProductQuery({ q: "  lamp  " }).q).toBe("lamp");
  expect(parseProductQuery({ q: "x".repeat(101) }).qTooLong).toBe(true);
});

// P6 needs the products in Algolia: run npm run index-products first

test("P6: searching for a product name shows that product", async () => {
  const [product] = await sql<{ name: string; category: string }[]>`
    select name, category from products where name not like 'test-%' order by id limit 1
  `;
  const res = await get(`/products?q=${encodeURIComponent(product.name)}`);
  const html = await res.text();
  expect(res.status).toBe(200);
  expect(html).toContain(product.name);
  expect(html).toContain("Results for");
});

test("P6: a search with no matches shows the message", async () => {
  const res = await get("/products?q=zzqqxxnomatch");
  const html = await res.text();
  expect(res.status).toBe(200);
  expect(html).toContain("No products match your search");
});

test("P6: a search word over 100 characters shows a message and does not crash", async () => {
  const res = await get(`/products?q=${"a".repeat(101)}`);
  const html = await res.text();
  expect(res.status).toBe(200);
  expect(html).toContain("Your search is too long");
});

test("P6 and P7 together: search, category and page in the same URL", async () => {
  const [product] = await sql<{ name: string; category: string }[]>`
    select name, category from products where name not like 'test-%' order by id limit 1
  `;
  const res = await get(
    `/products?q=${encodeURIComponent(product.name)}&category=${product.category}&page=1`,
  );
  const html = await res.text();
  expect(res.status).toBe(200);
  expect(html).toContain(product.name);
  expect(html).toContain("Page 1 of");
});
