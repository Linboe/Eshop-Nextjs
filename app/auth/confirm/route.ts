// File: app/auth/confirm/route.ts
// Owner: Users   Stories: U5
// The link in the "Reset password" email ends up here.
//
// - Supabase's default email: the link goes through Supabase and comes back as /auth/confirm?code=...&next=/reset-password.
//   exchangeCodeForSession logs the customer in. It only works in the same browser that asked for the email
// - A custom email template (needs custom SMTP): /auth/confirm?token_hash=...&type=recovery. verifyOtp logs the customer in
// - A good link goes on to /reset-password. An old, used or wrong link goes to /forgot-password?expired=1

import { redirect } from "next/navigation";
import { safeNext } from "@/lib/formats";
import { createSupabase } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  const type = params.get("type");
  const next = safeNext(params.get("next") ?? undefined, "/reset-password");

  if (code) {
    const supabase = await createSupabase();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) redirect(next);
  } else if (tokenHash && type === "recovery") {
    const supabase = await createSupabase();
    const { error } = await supabase.auth.verifyOtp({ type: "recovery", token_hash: tokenHash });
    if (!error) redirect(next);
  }

  redirect("/forgot-password?expired=1");
}
