import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { categories, isCategory } from "@/lib/categories";
import { sql } from "@/lib/db";
import type { Product } from "@/lib/types";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;

  let products: Product[] = [];

  if (category === undefined) {
    products = await sql<Product[]>`
      select id, name, description, material, price, stock, category, image_url
      from products
      order by id
    `;
  } else if (isCategory(category)) {
    products = await sql<Product[]>`
      select id, name, description, material, price, stock, category, image_url
      from products
      where category = ${category}
      order by id
    `;
  }
  // An unknown category gives an empty list, and the page shows a message.

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 md:px-12">
      <p className="label-small anim-up">Shop</p>
      <h1 className="heading anim-up mt-2 mb-7 text-5xl md:text-6xl" style={{ animationDelay: "80ms" }}>
        All pieces
      </h1>

      <div className="anim-up mb-10 flex flex-wrap gap-3" style={{ animationDelay: "160ms" }}>
        <Link href="/products" className={`chip ${category === undefined ? "chip-on" : ""}`}>
          All
        </Link>
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/products?category=${c.slug}`}
            className={`chip ${category === c.slug ? "chip-on" : ""}`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <p className="py-16 text-center text-muted">
          {category === undefined ? "No products yet" : "No products in this category"}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}
