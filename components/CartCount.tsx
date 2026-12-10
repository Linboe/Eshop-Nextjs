"use client";

import Link from "next/link";
import { countItems, useCart } from "@/lib/cart";

// The "Cart · 2" button in the header. The number "pops" when it changes.
export default function CartCount() {
  const count = countItems(useCart());
  return (
    <Link href="/cart" className="btn-dark !px-4 !py-2.5 md:!px-6 md:!py-3">
      <span key={count} className={`inline-block ${count > 0 ? "anim-pop" : ""}`}>
        {`Cart · ${count}`}
      </span>
    </Link>
  );
}
