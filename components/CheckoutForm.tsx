// File: components/CheckoutForm.tsx
// Owner: Person C (Orders)   Tickets: 11, 12
// Cart summary and the delivery form.
//
// - "use client". Use useCartProducts() for the items and the total
// - Form: full name, address, postcode, city. Empty cart -> "Your cart is empty" and a link to /products
// - Place order: POST /api/orders with the delivery fields and the cart (ids and quantities only)
// - 201 -> clearCart() and go to /orders/[id]. 401 -> /login?next=/checkout. Other error -> show the message

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/formats";
import type { Product } from "@/lib/types";

type CartItem = { productId: number; quantity: number };

function readCart(): CartItem[] {
  try {
    const data = JSON.parse(localStorage.getItem("cart") ?? "[]");
    if (!Array.isArray(data)) return [];
    const items: CartItem[] = [];
    for (const item of data) {
      const productId = Number(item?.productId);
      const quantity = Number(item?.quantity);
      if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1) continue;
      items.push({ productId, quantity });
    }
    return items;
  } catch {
    return [];
  }
}

export default function CheckoutForm() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [fullName, setFullName] = useState("");
  const [address, setAddress] = useState("");
  const [postcode, setPostcode] = useState("");
  const [city, setCity] = useState("");

  useEffect(() => {
    const items = readCart();
    setCart(items);
    if (items.length === 0) return;

    const ids = items.map((item) => item.productId).join(",");
    fetch(`/api/products?ids=${ids}`)
      .then((res) => (res.ok ? res.json() : { products: [] }))
      .then((data: { products?: Product[] }) => setProducts(data.products ?? []))
      .catch(() => setProducts([]));
  }, []);

  if (cart.length === 0) {
    return (
      <p>
        Your cart is empty.{" "}
        <Link href="/products" className="underline">
          Browse products
        </Link>
      </p>
    );
  }

  const lines = cart.map((item) => ({
    item,
    product: products.find((row) => Number(row.id) === item.productId),
  }));
  const total = lines.reduce(
    (sum, line) => sum + (line.product ? Number(line.product.price) * line.item.quantity : 0),
    0,
  );

  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
      <form className="panel">
        <p className="label-small">Delivery details</p>
        <label className="mt-6 block">
          Full name
          <input className="input" value={fullName} onChange={(event) => setFullName(event.target.value)} />
        </label>
        <label className="block">
          Address
          <input className="input" value={address} onChange={(event) => setAddress(event.target.value)} />
        </label>
        <label className="block">
          Postcode
          <input className="input" value={postcode} onChange={(event) => setPostcode(event.target.value)} />
        </label>
        <label className="block">
          City
          <input className="input" value={city} onChange={(event) => setCity(event.target.value)} />
        </label>
      </form>

      <section className="panel">
        <p className="label-small">Your order</p>
        <ul className="mt-6 space-y-4">
          {lines.map(({ item, product }) => (
            <li key={item.productId} className="flex items-baseline justify-between gap-4">
              <span>
                {product?.name ?? `Product ${item.productId}`}
                <span className="mt-1 block text-sm text-muted">Qty {item.quantity}</span>
              </span>
              <span>{product ? formatPrice(Number(product.price) * item.quantity) : ""}</span>
            </li>
          ))}
        </ul>
        <p className="mt-6 flex justify-between border-t border-line pt-4 font-medium">
          <span>Total</span>
          <span>{formatPrice(total)}</span>
        </p>
      </section>
    </div>
  );
}
