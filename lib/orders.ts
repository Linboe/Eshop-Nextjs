// File: lib/orders.ts
// Owner: Orders   Stories: O2   Ticket: 21
// Order handling that the checkout and the webhook share.
//
// - createPendingOrder(userId, delivery, items) saves the order and its items as pending, with prices from the database
// - cancelOrder(orderId) sets a pending order to cancelled

import { sql } from "@/lib/db";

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
