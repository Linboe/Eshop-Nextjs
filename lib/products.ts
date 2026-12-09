// File: lib/products.ts
// Owner: Products   Stories: P1, P2, P6, P7
// Gets the products for /products: browsing, search and paging in one place.
//
// - listProducts({ q, category, page }) returns { products, page, totalPages, total, searchUnavailable }
// - No search word: read the database with limit and offset, 6 per page (PER_PAGE)
// - With a search word: Algolia gives the ids in order, then the database gives the rows,
//   so the price and the stock on the page are always right
// - If Algolia fails, searchUnavailable is true instead of a crash

import { sql } from "@/lib/db";
import { searchProducts, SearchUnavailableError } from "@/lib/integrations/search";
import { PER_PAGE } from "@/lib/schemas/products";
import type { Product } from "@/lib/types";

export type ProductList = {
  products: Product[];
  page: number;
  totalPages: number;
  total: number;
  searchUnavailable: boolean;
};

function pageCount(total: number) {
  return Math.max(1, Math.ceil(total / PER_PAGE));
}

export async function listProducts({
  q = "",
  category,
  page,
}: {
  q?: string;
  category?: string;
  page: number;
}): Promise<ProductList> {
  if (q) return searchList({ q, category, page });

  const where = category ? sql`where category = ${category}` : sql``;

  const [{ total }] = await sql<{ total: number }[]>`
    select count(*)::int as total from products ${where}
  `;
  const totalPages = pageCount(total);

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

async function searchList({ q, category, page }: { q: string; category?: string; page: number }): Promise<ProductList> {
  let result: { ids: number[]; total: number };
  try {
    result = await searchProducts({ q, category, page, perPage: PER_PAGE });
  } catch (error) {
    if (!(error instanceof SearchUnavailableError)) throw error;
    console.error(error.message);
    return { products: [], page, totalPages: 1, total: 0, searchUnavailable: true };
  }

  const totalPages = pageCount(result.total);
  if (result.ids.length === 0) {
    return { products: [], page, totalPages, total: result.total, searchUnavailable: false };
  }

  // The rows come from the database. A product that is in the index but not in the
  // database any more is left out.
  const rows = await sql<Product[]>`
    select id, name, description, material, price, stock, category, image_url
    from products
    where id in ${sql(result.ids)}
  `;
  const byId = new Map(rows.map((row) => [Number(row.id), row]));
  const products = result.ids.map((id) => byId.get(id)).filter((row): row is Product => row !== undefined);

  return { products, page, totalPages, total: result.total, searchUnavailable: false };
}
