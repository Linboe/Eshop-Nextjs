import Link from "next/link";
import ProductArt from "@/components/ProductArt";
import ProductCard from "@/components/ProductCard";
import { categories } from "@/lib/categories";
import { sql } from "@/lib/db";
import type { Product } from "@/lib/types";

export default async function HomePage() {
  const featured = await sql<Product[]>`
    select id, name, description, material, price, category, image_url
    from products
    order by id
    limit 4
  `;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 md:px-12">
      {/* Hero */}
      <section className="mt-6 grid items-center gap-10 rounded-[40px] bg-mocha p-8 text-sand md:p-16 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="label-small !text-sage">New season</p>
          <h1 className="heading mt-4 text-5xl leading-none md:text-7xl">Rooms worth coming home to</h1>
          <p className="mt-6 max-w-md leading-relaxed text-sand-dark">
            Lighting, furniture and textiles chosen for calm, considered homes.
          </p>
          <Link href="/products" className="btn mt-9">
            Shop the collection
          </Link>
        </div>
        <ProductArt category="lighting" tone={2} className="min-h-80 rounded-[28px] md:min-h-[440px]" />
      </section>

      {/* Short promises */}
      <section className="flex flex-wrap justify-center gap-x-14 gap-y-3 py-10 font-medium">
        {["Curated pieces", "Honest materials", "Calm design"].map((text) => (
          <div key={text} className="flex items-center gap-3">
            <span className="h-3 w-3 rounded-full bg-pink" />
            {text}
          </div>
        ))}
      </section>

      {/* Categories */}
      <section>
        <div className="mb-6 flex items-baseline justify-between">
          <h2 className="heading text-3xl md:text-4xl">Shop by category</h2>
          <Link href="/products" className="text-sm hover:underline">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {categories.map((c, index) => (
            <Link key={c.slug} href={`/products?category=${c.slug}`} className="block">
              <ProductArt category={c.slug} tone={index} className="h-44 rounded-[28px]" />
              <div className="mt-3 text-center font-medium">{c.name}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="mt-20">
        <h2 className="heading mb-6 text-3xl md:text-4xl">Featured</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Call to action */}
      <section className="mt-20 flex flex-col items-start justify-between gap-6 rounded-[40px] bg-sage p-8 md:flex-row md:items-center md:p-14">
        <div>
          <h2 className="heading text-3xl md:text-4xl">Find your next favorite piece</h2>
          <p className="mt-2 text-muted">Browse the whole collection and filter by category.</p>
        </div>
        <Link href="/products" className="btn">
          Browse all products
        </Link>
      </section>
    </div>
  );
}
