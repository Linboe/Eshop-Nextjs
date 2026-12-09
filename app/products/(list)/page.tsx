import Link from "next/link";
import Pagination from "@/components/Pagination";
import ProductCard from "@/components/ProductCard";
import SearchBox from "@/components/SearchBox";
import { categories } from "@/lib/categories";
import { listProducts } from "@/lib/products";
import { MAX_SEARCH_LENGTH, parseProductQuery, productListHref } from "@/lib/schemas/products";

type Params = { q?: string | string[]; category?: string | string[]; page?: string | string[] };

function Message({ text, linkText, href }: { text: string; linkText?: string; href?: string }) {
  return (
    <div className="py-16 text-center">
      <p className="text-muted">{text}</p>
      {linkText && href && (
        <Link href={href} className="btn mt-6">
          {linkText}
        </Link>
      )}
    </div>
  );
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const query = parseProductQuery(await searchParams);
  const { q, category } = query;

  // An unknown category, a bad page number or a too long search word shows a message,
  // and neither the database nor Algolia is asked
  const list =
    query.unknownCategory || query.page === null || query.qTooLong
      ? null
      : await listProducts({ q, category, page: query.page });
  const pageMissing =
    query.page === null || (list !== null && !list.searchUnavailable && list.page > list.totalPages);

  let content;
  if (query.qTooLong) {
    content = <Message text={`Your search is too long. Use at most ${MAX_SEARCH_LENGTH} characters.`} />;
  } else if (query.unknownCategory) {
    content = <Message text="No products in this category" />;
  } else if (list?.searchUnavailable) {
    content = <Message text="Search is not available right now" linkText="See all products" href="/products" />;
  } else if (pageMissing) {
    content = (
      <Message text="This page does not exist" linkText="Go to page 1" href={productListHref({ q, category })} />
    );
  } else if (!list || list.products.length === 0) {
    content = (
      <Message
        text={q ? "No products match your search" : category ? "No products in this category" : "No products yet"}
      />
    );
  } else {
    content = (
      <>
        <div className="grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {list.products.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
        <Pagination page={list.page} totalPages={list.totalPages} q={q} category={category} />
      </>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 md:px-12">
      <p className="label-small anim-up">Shop</p>
      <h1 className="heading anim-up mt-2 mb-7 text-5xl md:text-6xl" style={{ animationDelay: "80ms" }}>
        {q ? `Results for “${q}”` : "All pieces"}
      </h1>

      <div className="anim-up mb-6" style={{ animationDelay: "120ms" }}>
        <SearchBox q={q} category={category} />
      </div>

      {/* The category links keep the search word */}
      <div className="anim-up mb-10 flex flex-wrap gap-3" style={{ animationDelay: "160ms" }}>
        <Link href={productListHref({ q })} className={`chip ${!category && !query.unknownCategory ? "chip-on" : ""}`}>
          All
        </Link>
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={productListHref({ q, category: c.slug })}
            className={`chip ${category === c.slug ? "chip-on" : ""}`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      {content}
    </div>
  );
}
