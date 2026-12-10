import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { categories } from "@/lib/categories";
import CartCount from "@/components/CartCount";
import LogoutButton from "@/components/LogoutButton";
import HeaderSearch from "@/components/HeaderSearch";

export default async function Header() {
  const user = await getCurrentUser();

  return (
    <header className="mx-auto w-full max-w-7xl px-4 pt-5 md:px-12">
      {/* On a phone: logo, account and cart on the first row, the search on its own row below */}
      <nav className="flex flex-wrap items-center justify-between gap-x-3 gap-y-3 rounded-[28px] border border-line bg-cream py-3 pr-3 pl-5 md:flex-nowrap md:rounded-full md:pl-8">
        <Link href="/" className="heading text-2xl font-semibold whitespace-nowrap md:text-3xl">
          Cozy Co
        </Link>

        <div className="hidden gap-7 text-sm lg:flex">
          {categories.map((c) => (
            <Link key={c.slug} href={`/products?category=${c.slug}`} className="hover:underline">
              {c.name}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3 text-sm whitespace-nowrap md:gap-6">
          {user ? (
            <>
              <Link href="/profile" className="hover:underline">
                Account
              </Link>
              <LogoutButton />
            </>
          ) : (
            <Link href="/login" className="hover:underline">
              Log in
            </Link>
          )}
          <div className="hidden md:block">
            <HeaderSearch id="header-search" />
          </div>
          <CartCount />
        </div>

        <div className="w-full md:hidden">
          <HeaderSearch id="header-search-mobile" fullWidth />
        </div>
      </nav>

      {/* Categories on phones and tablets: one row that scrolls sideways */}
      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 lg:hidden">
        {categories.map((c) => (
          <Link key={c.slug} href={`/products?category=${c.slug}`} className="chip shrink-0 !px-4 !py-2">
            {c.name}
          </Link>
        ))}
      </div>
    </header>
  );
}
