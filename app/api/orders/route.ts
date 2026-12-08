// File: app/api/orders/route.ts
// Owner: Person C (Orders)   Tickets: 12
// POST /api/orders { fullName, address, postcode, city, items }.
//
// - Not logged in (getCurrentUser) -> 401. Empty field -> 400 "Please fill in all fields". Empty cart or unknown product -> 400
// - Read the prices from the database. NEVER trust a price from the browser
// - Save the order as pending, before payment, and its items together with sql.begin, then answer 201 { id }

import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { checkStock } from "@/lib/stock";

type Item = { productId: number; quantity: number };

type OrderBody = {
  fullName: string;
  address: string;
  postcode: string;
  city: string;
  items: Item[];
};

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function readItems(value: unknown): Item[] | null {
  if (!Array.isArray(value) || value.length === 0) return null;
  const items: Item[] = [];
  for (const item of value) {
    if (typeof item !== "object" || item === null) return null;
    const row = item as { productId?: unknown; quantity?: unknown };
    const productId = Number(row.productId);
    const quantity = Number(row.quantity);
    if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1) return null;
    items.push({ productId, quantity });
  }
  return items;
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Not logged in" }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Please fill in all fields" }, { status: 400 });
  }

  const body = (typeof payload === "object" && payload !== null ? payload : {}) as Partial<OrderBody>;
  const fullName = text(body.fullName);
  const address = text(body.address);
  const postcode = text(body.postcode);
  const city = text(body.city);
  if (!fullName || !address || !postcode || !city) {
    return Response.json({ error: "Please fill in all fields" }, { status: 400 });
  }

  const items = readItems(body.items);
  if (!items) {
    return Response.json({ error: "Your cart is empty" }, { status: 400 });
  }

  const products = await sql<{ id: number; name: string; price: number }[]>`
    select id, name, price from products where id in ${sql(items.map((item) => item.productId))}
  `;
  const byId = new Map(products.map((product) => [Number(product.id), product]));
  const lines: { productId: number; name: string; unitPrice: number; quantity: number }[] = [];
  for (const item of items) {
    const product = byId.get(item.productId);
    if (!product) {
      return Response.json({ error: "Unknown product" }, { status: 400 });
    }
    lines.push({
      productId: item.productId,
      name: product.name,
      unitPrice: Number(product.price),
      quantity: item.quantity,
    });
  }

  // P9: stop the order if a product has too little stock
  const stock = await checkStock(items);
  if (!stock.ok) {
    return Response.json({ error: "Not enough stock", problems: stock.problems }, { status: 409 });
  }

  const total = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const id = await sql.begin(async (tx) => {
    const [order] = await tx<{ id: number }[]>`
      insert into orders (user_id, full_name, address, postcode, city, total, status)
      values (${user.id}, ${fullName}, ${address}, ${postcode}, ${city}, ${total}, ${"pending"})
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

  return Response.json({ id }, { status: 201 });
}
