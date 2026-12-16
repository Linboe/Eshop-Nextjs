// File: components/SearchBox.tsx
// Owner: Products   Stories: P6
// The search box on /products.
//
// - Submitting opens /products?q=... on page 1, and keeps the category
// - Uses next/form: it moves to the new URL without a full reload, and works
//   as a normal form even without JavaScript
// - Emptying the box (or the small x in it) goes back to all products, and keeps the category

"use client";

import Form from "next/form";
import { useRouter } from "next/navigation";
import { MAX_SEARCH_LENGTH, productListHref } from "@/lib/schemas/products";

export default function SearchBox({ q, category }: { q?: string; category?: string }) {
  const router = useRouter();

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    // Only when there was a search: an empty box shows all products again
    if (q && event.target.value.trim() === "") {
      router.push(productListHref({ category }));
    }
  }

  return (
    <Form action="/products" role="search" className="relative w-full max-w-xl">
      <label htmlFor="search" className="sr-only">
        Search products
      </label>
      <input
        id="search"
        name="q"
        type="search"
        key={q ?? ""}
        defaultValue={q}
        onChange={handleChange}
        maxLength={MAX_SEARCH_LENGTH}
        placeholder="Search lamps, oak, linen..."
        className="w-full rounded-full border border-line bg-cream py-4 pr-16 pl-6 sm:pr-32 outline-none transition focus:border-mocha"
      />
      {category && <input type="hidden" name="category" value={category} />}
      <button
        type="submit"
        aria-label="Search"
        className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-2 rounded-full bg-mocha px-5 py-2.5 text-sm font-medium text-sand transition hover:bg-pink hover:text-mocha"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" strokeLinecap="round" />
        </svg>
        <span className="hidden sm:inline">Search</span>
      </button>
    </Form>
  );
}
