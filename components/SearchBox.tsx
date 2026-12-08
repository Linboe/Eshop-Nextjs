// File: components/SearchBox.tsx
// Owner: Products   Stories: P6
// The search box on /products.
//
// - Submitting opens /products?q=... on page 1, and keeps the category
// - Uses next/form: it moves to the new URL without a full reload, and works
//   as a normal form even without JavaScript

import Form from "next/form";
import { MAX_SEARCH_LENGTH } from "@/lib/schemas/products";

export default function SearchBox({ q, category }: { q?: string; category?: string }) {
  return (
    <Form action="/products" role="search" className="flex w-full max-w-xl gap-3">
      <label htmlFor="search" className="sr-only">
        Search products
      </label>
      <input
        id="search"
        name="q"
        type="search"
        defaultValue={q}
        maxLength={MAX_SEARCH_LENGTH}
        placeholder="Search lamps, oak, linen..."
        className="input flex-1"
      />
      {category && <input type="hidden" name="category" value={category} />}
      <button type="submit" className="btn">
        Search
      </button>
    </Form>
  );
}
