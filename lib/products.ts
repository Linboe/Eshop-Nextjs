// File: lib/products.ts
// Owner: Products   Stories: P1, P2, P7 (P6 search is added in ticket 20)
// Gets the products for /products: browsing and paging in one place.
//
// - listProducts({ category, page }) returns { products, page, totalPages, total, searchUnavailable }
// - Reads the database with limit and offset, 6 per page (PER_PAGE)
// - Ticket 20 adds the search word: Algolia gives the ids, the database gives the rows

import { sql } from "@/lib/db";
import { PER_PAGE } from "@/lib/schemas/products";
import type { Product } from "@/lib/types";

export type ProductList = {
  products: Product[];
  page: number;
  totalPages: number;
  total: number;
  searchUnavailable: boolean;
};

export async function listProducts({ category, page }: { category?: string; page: number }): Promise<ProductList> {
  const where = category ? sql`where category = ${category}` : sql``;

  const [{ total }] = await sql<{ total: number }[]>`
    select count(*)::int as total from products ${where}
  `;
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));

  // A page after the last one: no query, the page shows "This page does not exist"
  if (page > totalPages) {
    return { products: [], page, totalPages, total, searchUnavailable: false };
  }

  const products = await sql<Product[]>`
    select id, name, description, material, price, stock, category, image_url
    from products
    ${where}
    order by id
    limit ${PER_PAGE} offset ${(page - 1) * PER_PAGE}
  `;

  return { products, page, totalPages, total, searchUnavailable: false };
}
