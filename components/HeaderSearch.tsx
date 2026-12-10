// File: components/HeaderSearch.tsx
// Owner: Products   Stories: P6
// A small search box in the header. Submitting opens /products?q=... (the same search as on /products).

import Form from "next/form";

export default function HeaderSearch() {
  return (
    <Form action="/products" role="search" className="flex items-center">
      <label htmlFor="header-search" className="sr-only">
        Search products
      </label>
      <input
        id="header-search"
        name="q"
        type="search"
        maxLength={100}
        placeholder="Search..."
        className="w-28 rounded-full border border-line bg-transparent px-4 py-2 text-sm outline-none transition focus:w-44 focus:border-mocha md:w-40 md:focus:w-56"
      />
    </Form>
  );
}
