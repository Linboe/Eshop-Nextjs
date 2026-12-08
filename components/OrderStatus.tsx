// File: components/OrderStatus.tsx
// Owner: Orders   Stories: O3   Ticket: 22
// The status part of /orders/[id].
//
// - pending: "We are confirming your payment", then refresh every 2 seconds for 30 seconds
// - after 30 seconds: "Still confirming, check your order history later"
// - paid: show the confirmation and call clearCart() once
// - cancelled: "The payment was cancelled" and a link to /cart
// - Opening the page never changes the status

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { clearCart } from "@/lib/cart";

const startedAt = new Map<number, number>();

export default function OrderStatus({ status, orderId }: { status: string; orderId: number }) {
  const router = useRouter();
  const cleared = useRef(false);
  const [gaveUp, setGaveUp] = useState(false);

  useEffect(() => {
    if (status !== "paid" || cleared.current) return;
    cleared.current = true;
    clearCart();
  }, [status]);

  useEffect(() => {
    if (status !== "pending") return;
    if (!startedAt.has(orderId)) startedAt.set(orderId, Date.now());

    const timer = setInterval(() => {
      const started = startedAt.get(orderId) ?? Date.now();
      if (Date.now() - started >= 30_000) {
        setGaveUp(true);
        clearInterval(timer);
        return;
      }
      router.refresh();
    }, 2000);

    return () => clearInterval(timer);
  }, [status, orderId, router]);

  return (
    <div className="mt-4">
      <p className="text-sm text-muted">{status}</p>
      {status === "pending" && (
        <p className="mt-2">
          {gaveUp ? "Still confirming, check your order history later" : "We are confirming your payment"}
        </p>
      )}
      {status === "paid" && <p className="label-small mt-2">Order confirmation</p>}
      {status === "cancelled" && (
        <p className="mt-2">
          The payment was cancelled. <Link href="/cart">Back to cart</Link>
        </p>
      )}
    </div>
  );
}
