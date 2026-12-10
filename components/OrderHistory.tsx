// File: components/OrderHistory.tsx
// Owner: Orders   Tickets: 14, 22
// The list of a customer's orders. Users place it on /profile.
//
// - Server Component with a userId prop. Read the orders newest first
// - Each order: product photos, number, date, number of items, total, status (pending, paid, cancelled), and a link to /orders/[id]
// - Paid orders get the Send again button. No orders -> "No orders yet"

import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import ResendConfirmationButton from "@/components/ResendConfirmationButton";
import { sql } from "@/lib/db";
import { formatDate, formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";

type OrderRow = {
  id: number;
  created_at: Date;
  total: number;
  status: string;
};

type ItemRow = {
  order_id: number;
  product_id: number;
  product_name: string;
  quantity: number;
  image_url: string | null;
  category: string;
};

const statusStyle: Record<string, string> = {
  paid: "bg-sage text-mocha",
  pending: "bg-pink/30 text-mocha",
  cancelled: "bg-line text-muted",
};

export default async function OrderHistory({ userId }: { userId: string }) {
  const orders = await sql<OrderRow[]>`
    select id, created_at, total, status
    from orders
    where user_id = ${userId}
    order by created_at desc
  `;

  if (orders.length === 0) {
    return <p>No orders yet</p>;
  }

  // All items of these orders in one query, with the photo of each product
  const items = await sql<ItemRow[]>`
    select oi.order_id, oi.product_id, oi.product_name, oi.quantity, p.image_url, p.category
    from order_items oi
    join products p on p.id = oi.product_id
    where oi.order_id in ${sql(orders.map((order) => Number(order.id)))}
    order by oi.id
  `;

  return (
    <ul className="space-y-4">
      {orders.map((order) => {
        const id = Number(order.id);
        const lines = items.filter((item) => Number(item.order_id) === id);
        const count = lines.reduce((sum, line) => sum + Number(line.quantity), 0);
        const shown = lines.slice(0, 3);

        return (
          <li
            key={id}
            className="panel flex flex-wrap items-center gap-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
          >
            <Link href={`/orders/${id}`} className="flex min-w-0 flex-1 items-center gap-3 sm:gap-5">
              {/* Up to three product photos that overlap a little */}
              <div className="flex shrink-0 -space-x-3 sm:-space-x-4">
                {shown.map((line) => (
                  <ProductImage
                    key={line.product_id}
                    product={
                      {
                        id: Number(line.product_id),
                        name: line.product_name,
                        image_url: line.image_url,
                        category: line.category,
                      } as Product
                    }
                    className="h-11 w-11 rounded-full ring-4 ring-cream sm:h-16 sm:w-16"
                  />
                ))}
                {lines.length > 3 && (
                  <span className="flex h-11 w-11 items-center sm:h-16 sm:w-16 justify-center rounded-full bg-sand-dark text-sm font-medium ring-4 ring-cream">
                    {`+${lines.length - 3}`}
                  </span>
                )}
              </div>

              <span className="min-w-0 flex-1">
                <span className="heading block text-lg sm:text-xl">{`Order ${id}`}</span>
                <span className="mt-1 block text-sm text-muted">
                  {formatDate(new Date(order.created_at))}
                  {count > 0 && ` · ${count} ${count === 1 ? "item" : "items"}`}
                </span>
              </span>

              <span className="flex flex-col items-end gap-2">
                <span className="font-medium">{formatPrice(Number(order.total))}</span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle[order.status] ?? "bg-line text-muted"}`}
                >
                  {order.status}
                </span>
              </span>
            </Link>
            {order.status === "paid" && <ResendConfirmationButton orderId={id} />}
          </li>
        );
      })}
    </ul>
  );
}
