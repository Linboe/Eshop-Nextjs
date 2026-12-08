import Link from "next/link";
import Pagination from "@/components/Pagination";
import ProductCard from "@/components/ProductCard";
import { categories } from "@/lib/categories";
import { listProducts } from "@/lib/products";
import { parseProductQuery, productListHref } from "@/lib/schemas/products";

type Params = { q?: string | string[]; category?: string | string[]; page?: string | string[] };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const query = parseProductQuery(await searchParams);
  const { category } = query;

  // An unknown category or a bad page number shows a message, and the database is not asked
  const list =
    query.unknownCategory || query.page === null ? null : await listProducts({ category, page: query.page });
  const pageMissing = query.page === null || (list !== null && list.page > list.totalPages);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 md:px-12">
      <p className="label-small anim-up">Shop</p>
      <h1 className="heading anim-up mt-2 mb-7 text-5xl md:text-6xl" style={{ animationDelay: "80ms" }}>
        All pieces
      </h1>

      <div className="anim-up mb-10 flex flex-wrap gap-3" style={{ animationDelay: "160ms" }}>
        <Link href="/products" className={`chip ${!category && !query.unknownCategory ? "chip-on" : ""}`}>
          All
        </Link>
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={productListHref({ category: c.slug })}
            className={`chip ${category === c.slug ? "chip-on" : ""}`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      {query.unknownCategory ? (
        <p className="py-16 text-center text-muted">No products in this category</p>
      ) : pageMissing ? (
        <div className="py-16 text-center">
          <p className="text-muted">This page does not exist</p>
          <Link href={productListHref({ category })} className="btn mt-6">
            Go to page 1
          </Link>
        </div>
      ) : !list || list.products.length === 0 ? (
        <p className="py-16 text-center text-muted">
          {category ? "No products in this category" : "No products yet"}
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {list.products.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
          <Pagination page={list.page} totalPages={list.totalPages} category={category} />
        </>
      )}
    </div>
  );
}
