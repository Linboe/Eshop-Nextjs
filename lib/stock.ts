// File: lib/stock.ts
// Owner: Products   Stories: P9, P10
// Stock in the database. Orders uses these functions.
//
// - checkStock(items) returns { ok: true }, or { ok: false, problems: [{ productId, name, available }] }
// - decrementStock(tx, items) lowers the stock only where it is enough (update ... where stock >= quantity), and returns [{ productId, stock }] with the new stock
// - If any product is short, throw NotEnoughStockError, so the transaction is rolled back

import type { TransactionSql } from "postgres";
import { sql } from "@/lib/db";
import type { CartItem } from "@/lib/types";

export type StockProblem = { productId: number; name: string; available: number };

export type StockCheck = { ok: true } | { ok: false; problems: StockProblem[] };

// Thrown by decrementStock when a product has too little stock.
// Throwing inside sql.begin(...) rolls back the whole transaction.
export class NotEnoughStockError extends Error {
  constructor() {
    super("Not enough stock");
    this.name = "NotEnoughStockError";
  }
}

// Checks that every product in the cart has enough stock (used by the checkout).
// Products that do not exist are left out here: the checkout already answers 400 for them.
export async function checkStock(items: CartItem[]): Promise<StockCheck> {
  if (items.length === 0) return { ok: true };

  const ids = items.map((item) => item.productId);
  const products = await sql<{ id: number; name: string; stock: number }[]>`
    select id, name, stock from products where id in ${sql(ids)}
  `;

  const problems: StockProblem[] = [];
  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (product && product.stock < item.quantity) {
      problems.push({ productId: product.id, name: product.name, available: product.stock });
    }
  }

  if (problems.length > 0) return { ok: false, problems };
  return { ok: true };
}

// Lowers the stock of every product in the order, inside the webhook's transaction.
// "where stock >= quantity" means the stock can never go below 0: if it is too low,
// no row is updated, and we throw so that nothing in the transaction is saved.
export async function decrementStock(tx: TransactionSql<Record<string, unknown>>, items: CartItem[]) {
  const newStock: { productId: number; stock: number }[] = [];

  for (const item of items) {
    const [row] = await tx<{ id: number; stock: number }[]>`
      update products
      set stock = stock - ${item.quantity}
      where id = ${item.productId} and stock >= ${item.quantity}
      returning id, stock
    `;
    if (!row) throw new NotEnoughStockError();
    newStock.push({ productId: Number(row.id), stock: row.stock });
  }

  return newStock;
}