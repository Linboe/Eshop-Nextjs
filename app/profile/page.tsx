// File: app/profile/page.tsx
// Owner: Person B (Users)   Tickets: 10
// The /profile page.
//
// - Server Component. Check the login yourself with getCurrentUser(); not logged in -> redirect("/login")
// - Show the full name (from profiles) and the email
// - Leave room for <OrderHistory userId={user.id} /> (Orders builds it in ticket 14)

import { redirect } from "next/navigation";
import OrderHistory from "@/components/OrderHistory";
import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";

export default async function Page() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [profile] = await sql<{ full_name: string }[]>`
    select full_name
    from public.profiles
    where id = ${user.id}
  `;
  if (!profile) throw new Error("Profile not found for authenticated user");

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 md:px-12">
      <div className="grid gap-6 md:grid-cols-[290px_1fr]">
        <article className="panel self-start">
          <div
            aria-hidden="true"
            className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-pink font-medium text-cocoa"
          >
            {profile.full_name.charAt(0).toUpperCase()}
          </div>
          <h1 className="heading text-2xl">{profile.full_name}</h1>
          <p className="mt-1 text-sm text-muted">{user.email}</p>
        </article>

        <section>
          <h2 className="heading mb-4 text-3xl">Order history</h2>
          <OrderHistory userId={user.id} />
        </section>
      </div>
    </section>
  );
}