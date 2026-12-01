// File: app/register/page.tsx
// Owner: Person B (Users)   Tickets: 06
// The /register page.
//
// - <RegisterForm /> and a link to /login

import Link from "next/link";
import RegisterForm from "@/components/RegisterForm";

export default function Page() {
  return (
    <section className="mx-auto w-full max-w-xl px-4 py-16 md:px-12">
      <div className="panel">
        <p className="label-small">Join Cozy Co</p>
        <h1 className="heading mt-3 text-4xl">Create an account</h1>
        <p className="mt-3 text-muted">Create an account to place and track your orders.</p>
        <RegisterForm />
        <p className="mt-2 text-sm">
          Already have an account?{" "}
          <Link href="/login" className="font-medium underline">
            Log in
          </Link>
        </p>
      </div>
    </section>
  );
}