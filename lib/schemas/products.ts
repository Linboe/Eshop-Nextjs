// File: lib/schemas/products.ts
// Owner: Products   Stories: P6, P7
// Checks the search word, the category and the page number from the URL of /products,
// and builds the links for the product list.
//
// - q: trimmed text, at most 100 characters
// - category: one of the five categories (an unknown category is not an error, the page shows a message)
// - page: a whole number from 1, default 1. Anything else gives page: null, and the page shows "This page does not exist"
// - Relative imports only, so the tests can import this file

import { z } from "zod";
import { isCategory } from "../categories";

export const PER_PAGE = 6;
export const MAX_SEARCH_LENGTH = 100;

const searchWordSchema = z.string().trim().max(MAX_SEARCH_LENGTH);
const pageSchema = z
  .string()
  .regex(/^[1-9]\d{0,5}$/) // 1 to 999999, no "0", "-1", "1.5" or "abc"
  .transform(Number);

type RawParam = string | string[] | undefined;

export type ProductQuery = {
  q: string; // "" when there is no search word
  qTooLong: boolean;
  category: string | undefined; // only set when it is a real category
  unknownCategory: boolean;
  page: number | null; // null when the page number is not valid
};

// A URL like ?page=1&page=2 gives an array. We use the first value.
function first(value: RawParam) {
  return Array.isArray(value) ? value[0] : value;
}

export function parseProductQuery(params: { q?: RawParam; category?: RawParam; page?: RawParam }): ProductQuery {
  const rawQ = first(params.q) ?? "";
  const rawCategory = first(params.category) || undefined; // an empty category= counts as no category
  const rawPage = first(params.page);

  const q = searchWordSchema.safeParse(rawQ);
  const page = rawPage === undefined ? { success: true as const, data: 1 } : pageSchema.safeParse(rawPage);

  return {
    q: q.success ? q.data : "",
    qTooLong: !q.success,
    category: isCategory(rawCategory) ? rawCategory : undefined,
    unknownCategory: rawCategory !== undefined && !isCategory(rawCategory),
    page: page.success ? page.data : null,
  };
}

// The link to a page of the product list. Leaves out empty values and page 1,
// so the links stay short: /products, /products?category=decor, /products?q=lamp&page=2
export function productListHref({ q, category, page }: { q?: string; category?: string; page?: number }) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (category) params.set("category", category);
  if (page && page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/products?${query}` : "/products";
}
