// File: components/OrderHistory.tsx
// Owner: Orders   Tickets: 14, 22
// The list of a customer's orders. Users place it on /profile.
//
// - Server Component with a userId prop. Read the orders newest first
// - Each order: number, date, total, status (pending, paid, cancelled), and a link to /orders/[id]
// - Paid orders get the Send again button. No orders -> "No orders yet"

import Link from "next/link";
import ResendConfirmationButton from "@/components/ResendConfirmationButton";
import { sql } from "@/lib/db";
import { formatDate, formatPrice } from "@/lib/format";

type OrderRow = {
  id: number;
  created_at: Date;
  total: number;
  status: string;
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

  return (
    <ul className="space-y-4">
      {orders.map((order) => {
        const id = Number(order.id);
        return (
          <li key={id} className="panel flex items-center justify-between gap-4">
            <Link href={`/orders/${id}`} className="flex min-w-0 flex-1 items-baseline justify-between gap-4">
              <span>
                {`Order ${id}`}
                <span className="mt-1 block text-sm text-muted">{formatDate(new Date(order.created_at))}</span>
              </span>
              <span>
                {formatPrice(Number(order.total))}
                <span className="mt-1 block text-right text-sm text-muted">{order.status}</span>
              </span>
            </Link>
            {order.status === "paid" && <ResendConfirmationButton orderId={id} />}
          </li>
        );
      })}
    </ul>
  );
}
