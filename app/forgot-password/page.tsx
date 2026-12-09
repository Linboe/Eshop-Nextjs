// File: app/forgot-password/page.tsx
// Owner: Users   Stories: U5
// The /forgot-password page. ?expired=1 means the link in the email was old or already used.

import Link from "next/link";
import ForgotPasswordForm from "@/components/ForgotPasswordForm";

export default async function Page({ searchParams }: { searchParams: Promise<{ expired?: string | string[] }> }) {
  const { expired } = await searchParams;

  return (
    <section className="mx-auto w-full max-w-xl px-4 py-16 md:px-12">
      <div className="panel">
        <p className="label-small">Forgot password</p>
        <h1 className="heading mt-3 text-4xl">Choose a new password</h1>
        {expired ? (
          <p className="mt-3 font-semibold text-mocha" role="alert">
            The link has expired or has already been used. Ask for a new one below.
          </p>
        ) : (
          <p className="mt-3 text-muted">Enter your email and we will send you a link.</p>
        )}
        <ForgotPasswordForm />
        <p className="mt-6 text-sm">
          <Link href="/login" className="font-medium underline">
            Back to log in
          </Link>
        </p>
      </div>
    </section>
  );
}
