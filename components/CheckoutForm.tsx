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
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore, type FormEvent } from "react";
import { formatPrice } from "@/lib/formats";
import type { Product } from "@/lib/types";

type CartItem = { productId: number; quantity: number };

function subscribe(onChange: () => void) {
  window.addEventListener("cart-changed", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener("cart-changed", onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readRaw() {
  try {
    return localStorage.getItem("cart") ?? "[]";
  } catch {
    return "[]";
  }
}

function readCart(raw: string): CartItem[] {
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const items: CartItem[] = [];
    for (const item of data) {
      if (typeof item !== "object" || item === null) continue;
      const row = item as { productId?: unknown; quantity?: unknown };
      const productId = Number(row.productId);
      const quantity = Number(row.quantity);
      if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1) continue;
      items.push({ productId, quantity });
    }
    return items;
  } catch {
    return [];
  }
}

// Products owns clearCart() in lib/cart.ts. That file does not export it yet,
// so this empties the same localStorage key their function will use.
function clearCart() {
  localStorage.setItem("cart", "[]");
  window.dispatchEvent(new Event("cart-changed"));
}

export default function CheckoutForm() {
  const router = useRouter();
  const raw = useSyncExternalStore(subscribe, readRaw, () => "[]");
  const cart = useMemo(() => readCart(raw), [raw]);
  const [products, setProducts] = useState<Product[]>([]);
  const [fullName, setFullName] = useState("");
  const [address, setAddress] = useState("");
  const [postcode, setPostcode] = useState("");
  const [city, setCity] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const ids = cart.map((item) => item.productId).join(",");

  useEffect(() => {
    if (!ids) return;
    let cancelled = false;
    fetch(`/api/products?ids=${ids}`)
      .then((res) => (res.ok ? res.json() : { products: [] }))
      .then((data: { products?: Product[] }) => {
        if (!cancelled) setProducts(data.products ?? []);
      })
      .catch(() => {
        if (!cancelled) setProducts([]);
      });
    return () => {
      cancelled = true;
    };
  }, [ids]);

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

  async function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!fullName.trim() || !address.trim() || !postcode.trim() || !city.trim()) {
      setError("Please fill in all fields");
      return;
    }

    setPending(true);
    setError("");
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: fullName.trim(),
        address: address.trim(),
        postcode: postcode.trim(),
        city: city.trim(),
        items: cart.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      }),
    });

    if (res.status === 201) {
      const data: { id: number } = await res.json();
      clearCart();
      router.push(`/orders/${data.id}`);
      return;
    }

    setPending(false);
    if (res.status === 401) {
      router.push("/login?next=/checkout");
      return;
    }

    const data: { error?: string } = await res.json().catch(() => ({}));
    if (data.error) setError(data.error);
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
      <form className="panel" onSubmit={placeOrder}>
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
        {error ? <p>{error}</p> : null}
        <button className="btn w-full" type="submit" disabled={pending}>
          Place order
        </button>
        <p className="mt-4 text-sm text-muted">Payment is a demo and no card is charged.</p>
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
