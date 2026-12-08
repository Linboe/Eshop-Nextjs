// File: app/reset-password/page.tsx
// Owner: Users   Stories: U5
// The /reset-password page. The link in the email logs the customer in and sends them here.
// Without a login the page says the link has expired.

import Link from "next/link";
import ResetPasswordForm from "@/components/ResetPasswordForm";
import { getCurrentUser } from "@/lib/auth";

export default async function Page() {
  const user = await getCurrentUser();

  return (
    <section className="mx-auto w-full max-w-xl px-4 py-16 md:px-12">
      <div className="panel">
        <p className="label-small">New password</p>
        <h1 className="heading mt-3 text-4xl">Choose a new password</h1>
        {user ? (
          <>
            <p className="mt-3 text-muted">For {user.email}</p>
            <ResetPasswordForm />
          </>
        ) : (
          <>
            <p className="mt-3 font-semibold text-mocha">The link has expired, please ask for a new one.</p>
            <Link href="/forgot-password" className="btn mt-6">
              Send me a new link
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
