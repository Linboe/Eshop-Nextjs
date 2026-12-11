// File: app/orders/[id]/page.tsx
// Owner: Orders   Tickets: 13, 22
// The order page. It shows the order and its status, and never changes the status.
//
// - Server Component. Not logged in -> redirect to /login
// - Read the order where id AND user_id match the logged-in user. No match -> notFound()
// - Show number, date, delivery details, the items (with photos), the total and the status

import { notFound, redirect } from "next/navigation";
import OrderStatus from "@/components/OrderStatus";
import ProductImage from "@/components/ProductImage";
import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { formatDate, formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";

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
  product_id: number;
  product_name: string;
  unit_price: number;
  quantity: number;
  image_url: string | null;
  category: string | null;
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
    select oi.id, oi.product_id, oi.product_name, oi.unit_price, oi.quantity, p.image_url, p.category
    from order_items oi
    left join products p on p.id = oi.product_id
    where oi.order_id = ${order.id}
    order by oi.id
  `;
  const count = items.reduce((sum, item) => sum + Number(item.quantity), 0);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 md:px-12">
      <OrderStatus status={order.status} orderId={Number(order.id)} />

      <div className="mt-10 flex flex-wrap items-end justify-between gap-2">
        <h1 className="heading text-3xl md:text-4xl">{`Order ${Number(order.id)}`}</h1>
        <p className="text-muted">
          {formatDate(new Date(order.created_at))}
          {count > 0 && ` · ${count} ${count === 1 ? "item" : "items"}`}
        </p>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section className="panel">
          <p className="label-small">Items</p>
          <ul className="mt-5">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-4 border-b border-line py-4 last:border-b-0">
                <ProductImage
                  product={
                    {
                      id: Number(item.product_id),
                      name: item.product_name,
                      image_url: item.image_url,
                      category: item.category ?? "decor",
                    } as Product
                  }
                  className="h-16 w-16 shrink-0 rounded-2xl sm:h-20 sm:w-20"
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{item.product_name}</span>
                  <span className="mt-1 block text-sm text-muted">{`Quantity: ${item.quantity}`}</span>
                </span>
                <span className="font-medium whitespace-nowrap">
                  {formatPrice(Number(item.unit_price) * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-2 space-y-2 border-t border-line pt-5 text-sm">
            <p className="flex justify-between text-muted">
              <span>Delivery</span>
              <span>Free</span>
            </p>
            <p className="flex items-baseline justify-between pt-2">
              <span className="label-small">Total</span>
              <span className="heading text-3xl">{formatPrice(Number(order.total))}</span>
            </p>
          </div>
        </section>

        <section className="panel">
          <p className="label-small">Delivery details</p>
          <div className="mt-5 space-y-1 leading-relaxed">
            <p className="font-medium">{order.full_name}</p>
            <p>{order.address}</p>
            <p>
              {order.postcode} {order.city}
            </p>
          </div>
          <p className="mt-6 rounded-2xl bg-sand px-4 py-3 text-sm text-muted">
            Questions about your order? Write to us and mention order number {Number(order.id)}.
          </p>
        </section>
      </div>
    </div>
  );
}
