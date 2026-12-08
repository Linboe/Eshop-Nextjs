// File: app/orders/[id]/page.tsx
// Owner: Orders   Tickets: 13, 22
// The order page. It shows the order and its status, and never changes the status.
//
// - Server Component. Not logged in -> redirect to /login
// - Read the order where id AND user_id match the logged-in user. No match -> notFound()
// - Show number, date, delivery details, the items, the total and the status

import { notFound, redirect } from "next/navigation";
import OrderStatus from "@/components/OrderStatus";
import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { formatDate, formatPrice } from "@/lib/format";

type Order = {
  id: number;
  full_name: string;
  address: string;
  postcode: string;
  city: string;
  total: number;
  status: string;
  created_at: Date;
};

type Item = {
  id: number;
  product_name: string;
  unit_price: number;
  quantity: number;
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const orderId = Number(id);
  if (!/^\d+$/.test(id) || !Number.isSafeInteger(orderId)) notFound();

  const [order] = await sql<Order[]>`
    select id, full_name, address, postcode, city, total, status, created_at
    from orders
    where id = ${orderId} and user_id = ${user.id}
  `;
  if (!order) notFound();

  const items = await sql<Item[]>`
    select id, product_name, unit_price, quantity
    from order_items
    where order_id = ${order.id}
    order by id
  `;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 md:px-12">
      <h1 className="heading mt-2 text-4xl md:text-5xl">{`Order ${Number(order.id)}`}</h1>
      <p className="mt-2 text-muted">{formatDate(new Date(order.created_at))}</p>
      <OrderStatus status={order.status} orderId={Number(order.id)} />

      <section className="panel mt-8">
        <p className="label-small">Delivery details</p>
        <p className="mt-4">{order.full_name}</p>
        <p>{order.address}</p>
        <p>
          {order.postcode} {order.city}
        </p>
      </section>

      <section className="panel mt-6">
        <p className="label-small">Items</p>
        <ul className="mt-6 space-y-4">
          {items.map((item) => (
            <li key={item.id} className="flex items-baseline justify-between gap-4">
              <span>
                {item.product_name}
                <span className="mt-1 block text-sm text-muted">{`Qty ${item.quantity}`}</span>
              </span>
              <span>{formatPrice(Number(item.unit_price) * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-6 flex justify-between border-t border-line pt-4 font-medium">
          <span>Total</span>
          <span>{formatPrice(Number(order.total))}</span>
        </p>
      </section>
    </div>
  );
}
