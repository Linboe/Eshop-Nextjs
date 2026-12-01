"use client";

import Link from "next/link";
import { countItems, useCart } from "@/lib/cart";

// The "Cart · 2" button in the header.
export default function CartCount() {
  const count = countItems(useCart());
  return (
    <Link href="/cart" className="btn-dark">
      {`Cart · ${count}`}
    </Link>
  );
}
