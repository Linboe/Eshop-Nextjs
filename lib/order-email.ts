// File: lib/order-email.ts
// Owner: Customers   Stories: see docs/PRD.md   Ticket numbers: set when the tickets are written
// Builds the email from the database.
//
// - getOrderEmail(orderId) reads the order, the items, the total, the delivery address and the customer's email (auth.users) and returns { to, subject, html, text }
// - Make the text from the database safe to put in HTML
// - The email has the order number, the products, the quantities, the total and the delivery address

import { sql } from "@/lib/db";
import { formatPrice } from "@/lib/format";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function getOrderEmail(orderId: number) {
  const [order] = await sql<
    {
      id: number;
      full_name: string;
      address: string;
      postcode: string;
      city: string;
      total: number;
      email: string | null;
    }[]
  >`
    select orders.id, orders.full_name, orders.address, orders.postcode, orders.city, orders.total,
      auth.users.email
    from orders
    join auth.users on auth.users.id = orders.user_id
    where orders.id = ${orderId}
  `;
  if (!order) throw new Error("Order not found");
  if (!order.email) throw new Error("The customer has no email address");

  const items = await sql<{ product_name: string; quantity: number; unit_price: number }[]>`
    select product_name, quantity, unit_price
    from order_items
    where order_id = ${orderId}
    order by id
  `;

  const lines = items.map(
    (item) =>
      `${item.product_name} — ${item.quantity} × ${formatPrice(item.unit_price)} = ${formatPrice(item.unit_price * item.quantity)}`,
  );
  const deliveryAddress = `${order.full_name}\n${order.address}\n${order.postcode} ${order.city}`;
  const htmlItems = items
    .map(
      (item) =>
        `<li>${escapeHtml(item.product_name)} — ${item.quantity} × ${formatPrice(item.unit_price)} = ${formatPrice(item.unit_price * item.quantity)}</li>`,
    )
    .join("");
  const htmlAddress = [order.full_name, order.address, `${order.postcode} ${order.city}`]
    .map(escapeHtml)
    .join("<br>");

  return {
    to: order.email,
    subject: `Order confirmation #${order.id}`,
    text: [
      `Order confirmation #${order.id}`,
      "",
      ...lines,
      "",
      `Total: ${formatPrice(order.total)}`,
      "",
      "Delivery address:",
      deliveryAddress,
    ].join("\n"),
    html: `<h1>Order confirmation #${order.id}</h1><h2>Products</h2><ul>${htmlItems}</ul><p>Total: ${formatPrice(order.total)}</p><h2>Delivery address</h2><p>${htmlAddress}</p>`,
  };
}
