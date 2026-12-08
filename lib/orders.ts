// File: lib/orders.ts
// Owner: Orders   Stories: O2   Ticket: 21
// Order handling that the checkout and the webhook share.
//
// - createPendingOrder(userId, delivery, items) saves the order and its items as pending, with prices from the database
// - cancelOrder(orderId) sets a pending order to cancelled
// - markOrderPaid(orderId) sets a pending order to paid and lowers the stock, in one transaction

import { sql } from "@/lib/db";
import { decrementStock, NotEnoughStockError } from "@/lib/stock";

type Delivery = { fullName: string; address: string; postcode: string; city: string };
type Item = { productId: number; quantity: number };
type Line = { productId: number; name: string; unitPrice: number; quantity: number };

export async function createPendingOrder(userId: string, delivery: Delivery, items: Item[]) {
  const products = await sql<{ id: number; name: string; price: number }[]>`
    select id, name, price from products where id in ${sql(items.map((item) => item.productId))}
  `;
  const byId = new Map(products.map((product) => [Number(product.id), product]));
  const lines: Line[] = [];
  for (const item of items) {
    const product = byId.get(item.productId);
    if (!product) return null;
    lines.push({
      productId: item.productId,
      name: product.name,
      unitPrice: Number(product.price),
      quantity: item.quantity,
    });
  }

  const total = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const id = await sql.begin(async (tx) => {
    const [order] = await tx<{ id: number }[]>`
      insert into orders (user_id, full_name, address, postcode, city, total, status)
      values (${userId}, ${delivery.fullName}, ${delivery.address}, ${delivery.postcode}, ${delivery.city}, ${total}, ${"pending"})
      returning id
    `;
    for (const line of lines) {
      await tx`
        insert into order_items (order_id, product_id, product_name, unit_price, quantity)
        values (${order.id}, ${line.productId}, ${line.name}, ${line.unitPrice}, ${line.quantity})
      `;
    }
    return Number(order.id);
  });

  return { id, items: lines, total };
}

export async function cancelOrder(orderId: number) {
  await sql`update orders set status = ${"cancelled"} where id = ${orderId} and status = ${"pending"}`;
}

// Returns paid with the new stock, already-processed, or out-of-stock.
// Out of stock rolls the transaction back, so the order stays pending.
export async function markOrderPaid(orderId: number) {
  try {
    return await sql.begin(async (tx) => {
      const [order] = await tx<{ id: number }[]>`
        update orders
        set status = ${"paid"}, paid_at = now()
        where id = ${orderId} and status = ${"pending"}
        returning id
      `;
      if (!order) return { status: "already-processed" as const };

      const items = await tx<{ product_id: number; quantity: number }[]>`
        select product_id, quantity from order_items where order_id = ${orderId}
      `;
      const stock = await decrementStock(
        tx,
        items.map((item) => ({ productId: Number(item.product_id), quantity: item.quantity })),
      );
      return { status: "paid" as const, stock };
    });
  } catch (error) {
    if (error instanceof NotEnoughStockError) return { status: "out-of-stock" as const };
    throw error;
  }
}
