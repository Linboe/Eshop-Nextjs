// File: app/api/auth/forgot-password/route.ts
// Owner: Users   Stories: U5
// POST /api/auth/forgot-password { email }: asks Supabase to email a link for a new password.
//
// - 200 for every valid email, also when no account has it, so nobody can find out which emails have accounts
// - 400 if the email is not valid. 429 if Supabase has sent too many emails (a small limit on the free plan)
// - The link in the email goes to /auth/confirm (see the email template in README.md)

import { createSupabase } from "@/lib/supabase/server";
import { forgotPasswordSchema } from "@/lib/schemas/password";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Please enter a valid email" }, { status: 400 });
  }

  const appUrl = process.env.APP_URL ?? new URL(request.url).origin;
  const supabase = await createSupabase();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${appUrl}/auth/confirm?next=/reset-password`,
  });

  if (error?.status === 429) {
    return Response.json({ error: "Too many emails right now, please try again later" }, { status: 429 });
  }
  if (error) {
    // Logged, but the answer is the same as for a sent email
    console.error("resetPasswordForEmail failed:", error.message);
  }

  return Response.json({ message: "If the email has an account, we have sent a link" });
}
