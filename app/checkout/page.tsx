// File: app/checkout/page.tsx
// Owner: Person C (Orders)   Tickets: 11
// The /checkout page.
//
// - Server Component. Not logged in -> redirect("/login?next=/checkout")
// - Show a title and <CheckoutForm />

import { redirect } from "next/navigation";
import CheckoutForm from "@/components/CheckoutForm";
import { getCurrentUser } from "@/lib/auth";

export default async function Page() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/checkout");

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 md:px-12">
      <h1 className="heading mb-8 text-4xl md:text-5xl">Checkout</h1>
      <CheckoutForm />
    </div>
  );
}
