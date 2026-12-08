// File: app/login/page.tsx
// Owner: Person B (Users)   Tickets: 03
// The /login page.
//
// - Server Component. Read ?next from searchParams (a Promise: await it) and clean it with safeNext(next, "/profile")
// - Show <LoginForm next={...} /> and a link to /register

import Link from "next/link";
import LoginForm from "@/components/LoginForm";
import { safeNext } from "@/lib/formats";

type LoginPageProps = {
  searchParams: Promise<{ next?: string | string[] }>;
};

export default async function Page({ searchParams }: LoginPageProps) {
  const { next } = await searchParams;
  const redirectTo = safeNext(typeof next === "string" ? next : undefined, "/profile");

  return (
    <section className="mx-auto w-full max-w-xl px-4 py-16 md:px-12">
      <div className="panel">
        <p className="label-small">Welcome back</p>
        <h1 className="heading mt-3 text-4xl">Log in</h1>
        <p className="mt-3 text-muted">Enter your email and password to continue.</p>
        <LoginForm next={redirectTo} />
        <p className="mt-4 text-sm">
          <Link href="/forgot-password" className="font-medium underline">
            Forgot password?
          </Link>
        </p>
        <p className="mt-2 text-sm">
          New to Cozy Co?{" "}
          <Link href="/register" className="font-medium underline">
            Create an account
          </Link>
        </p>
      </div>
    </section>
  );
}