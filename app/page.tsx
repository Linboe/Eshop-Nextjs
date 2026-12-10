import Image from "next/image";
import Link from "next/link";
import ProductArt from "@/components/ProductArt";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import { categories } from "@/lib/categories";
import { sql } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { homeImages } from "@/lib/home-images";
import type { Product } from "@/lib/types";

export default async function HomePage() {
  const featured = await sql<Product[]>`
    select id, name, description, material, price, stock, category, image_url
    from products
    order by id
    limit 4
  `;
  const first = featured[0];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 md:px-12">
      {/* Hero */}
      <section className="mt-6 grid items-center gap-10 rounded-[40px] bg-mocha p-6 text-sand sm:p-10 md:p-16 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="label-small anim-up !text-sage">New season</p>
          <h1
            className="heading anim-up mt-4 text-4xl leading-none sm:text-5xl md:text-7xl"
            style={{ animationDelay: "120ms" }}
          >
            Rooms worth coming home to
          </h1>
          <p
            className="anim-up mt-6 max-w-md leading-relaxed text-sand-dark"
            style={{ animationDelay: "240ms" }}
          >
            Lighting, furniture and textiles chosen for calm, considered homes.
          </p>
          <Link href="/products" className="btn anim-up mt-9" style={{ animationDelay: "360ms" }}>
            Shop the collection
          </Link>
        </div>

        <div
          className="anim-up relative min-h-80 overflow-hidden rounded-[28px] md:min-h-[460px]"
          style={{ animationDelay: "200ms" }}
        >
          {homeImages.hero ? (
            <Image
              src={homeImages.hero}
              alt="A calm living room in warm light"
              fill
              priority
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="slow-zoom object-cover"
            />
          ) : (
            <ProductArt category="lighting" tone={2} className="absolute inset-0" />
          )}
          {first && (
            <Link
              href={`/products/${first.id}`}
              className="absolute bottom-5 left-5 rounded-2xl bg-cream/90 px-5 py-3 text-sm text-mocha backdrop-blur transition hover:-translate-y-0.5"
            >
              <span className="block font-medium">{first.name}</span>
              <span className="text-muted">{formatPrice(first.price)}</span>
            </Link>
          )}
        </div>
      </section>

      {/* Short promises */}
      <section className="flex flex-wrap justify-center gap-x-14 gap-y-3 py-10 font-medium">
        {["Curated pieces", "Honest materials", "Calm design"].map((text, index) => (
          <Reveal key={text} delay={index * 100}>
            <div className="flex items-center gap-3">
              <span className="h-3 w-3 rounded-full bg-pink" />
              {text}
            </div>
          </Reveal>
        ))}
      </section>

      {/* Categories */}
      <section>
        <Reveal>
          <div className="mb-6 flex items-baseline justify-between">
            <h2 className="heading text-3xl md:text-4xl">Shop by category</h2>
            <Link href="/products" className="text-sm hover:underline">
              View all
            </Link>
          </div>
        </Reveal>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {categories.map((c, index) => {
            const photo = homeImages[c.slug as keyof typeof homeImages];
            return (
              <Reveal key={c.slug} delay={index * 90}>
                <Link
                  href={`/products?category=${c.slug}`}
                  className="group relative block aspect-[4/5] overflow-hidden rounded-[28px]"
                >
                  {photo ? (
                    <Image
                      src={photo}
                      alt={c.name}
                      fill
                      sizes="(min-width: 768px) 20vw, 50vw"
                      className="object-cover transition duration-700 ease-out group-hover:scale-105"
                    />
                  ) : (
                    <ProductArt
                      category={c.slug}
                      tone={index}
                      className="absolute inset-0 transition duration-700 ease-out group-hover:scale-105"
                    />
                  )}
                  <span className="absolute bottom-4 left-4 rounded-full bg-cream/90 px-4 py-2 text-sm font-medium text-mocha backdrop-blur">
                    {c.name}
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Featured products */}
      <section className="mt-20">
        <Reveal>
          <h2 className="heading mb-6 text-3xl md:text-4xl">Featured</h2>
        </Reveal>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      </section>

      {/* Call to action */}
      <Reveal className="mt-20">
        <section className="flex flex-col items-start justify-between gap-6 rounded-[40px] bg-sage p-6 sm:p-8 md:flex-row md:items-center md:p-14">
          <div>
            <h2 className="heading text-3xl md:text-4xl">Find your next favorite piece</h2>
            <p className="mt-2 text-muted">Browse the whole collection and filter by category.</p>
          </div>
          <Link href="/products" className="btn">
            Browse all products
          </Link>
        </section>
      </Reveal>
    </div>
  );
}
