/*import Link from "next/link";
import { getCurrentUser } from "@/lib/auth"; 
import { categories } from "@/lib/categories";
import CartCount from "@/components/CartCount";
import LogoutButton from "@/components/LogoutButton";

export default async function Header() {
  const user = await getCurrentUser(); 

  return (
    <header className="mx-auto w-full max-w-7xl px-4 pt-5 md:px-12">
      <nav className="flex items-center justify-between rounded-full border border-line bg-cream py-3 pr-3 pl-6 md:pl-8">
        <Link href="/" className="heading text-3xl font-semibold">
          Cozy Co
        </Link>

        <div className="hidden gap-7 text-sm lg:flex">
          {categories.map((c) => (
            <Link key={c.slug} href={`/products?category=${c.slug}`} className="hover:underline">
              {c.name}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4 text-sm md:gap-6">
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
          <CartCount />
        </div>
      </nav>
    </header>
  );
}*/   // KOMMENTERA UT ALLT OCH LÄGG TILL ENKEL HEADER NEDAN, SÅ ATT VI KAN TESTA SIDORNA. VI KOMMER ATT LÄGGA TILL MER SENARE.
