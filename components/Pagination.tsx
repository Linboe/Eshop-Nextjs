// File: components/Pagination.tsx
// Owner: Products   Stories: P7
// Previous, Next and "Page 2 of 5" under the products.
//
// - The links keep the search word and the category in the URL
// - Previous is off on the first page, Next is off on the last page
// - A Server Component: plain links, no JavaScript in the browser

import Link from "next/link";
import { productListHref } from "@/lib/schemas/products";

export default function Pagination({
  page,
  totalPages,
  q,
  category,
}: {
  page: number;
  totalPages: number;
  q?: string;
  category?: string;
}) {
  const hasPrevious = page > 1;
  const hasNext = page < totalPages;

  return (
    <nav aria-label="Pages" className="mt-14 flex flex-wrap items-center justify-center gap-2 sm:gap-4">
      {hasPrevious ? (
        <Link href={productListHref({ q, category, page: page - 1 })} className="chip" rel="prev">
          ← Previous
        </Link>
      ) : (
        <span className="chip cursor-not-allowed opacity-40" aria-disabled="true">
          ← Previous
        </span>
      )}

      {/* One text, so the HTML says "Page 2 of 5" without extra markers in between */}
      <span className="label-small">{`Page ${page} of ${totalPages}`}</span>

      {hasNext ? (
        <Link href={productListHref({ q, category, page: page + 1 })} className="chip" rel="next">
          Next →
        </Link>
      ) : (
        <span className="chip cursor-not-allowed opacity-40" aria-disabled="true">
          Next →
        </span>
      )}
    </nav>
  );
}
