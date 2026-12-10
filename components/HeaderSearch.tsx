// File: components/HeaderSearch.tsx
// Owner: Products   Stories: P6
// A small search box in the header. Submitting opens /products?q=... (the same search as on /products).
// fullWidth: the box fills its row (used on phones, where it has a row of its own).
// Hidden on /products, which has its own big search box, so the page never shows two.

"use client";

import Form from "next/form";
import { usePathname } from "next/navigation";

export default function HeaderSearch({ id, fullWidth = false }: { id: string; fullWidth?: boolean }) {
  const pathname = usePathname();
  if (pathname === "/products") return null;

  return (
    <Form action="/products" role="search" className="flex items-center">
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <input
        id={id}
        name="q"
        type="search"
        maxLength={100}
        placeholder="Search..."
        className={`rounded-full border border-line bg-transparent px-4 py-2 text-base outline-none transition focus:border-mocha md:text-sm ${
          fullWidth ? "w-full" : "w-40 focus:w-56"
        }`}
      />
    </Form>
  );
}
