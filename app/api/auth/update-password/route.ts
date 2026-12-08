// File: app/api/auth/update-password/route.ts
// Owner: Users   Stories: U5
// POST /api/auth/update-password { password }: saves a new password for the logged-in customer.
//
// - 401 if nobody is logged in (the link in the email logs the customer in first)
// - 400 if the password is shorter than 8 characters, or Supabase refuses it
// - 200 when it is saved

import { getCurrentUser } from "@/lib/auth";
import { newPasswordSchema } from "@/lib/schemas/password";
import { createSupabase } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "The link has expired, please ask for a new one" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  const parsed = newPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "The password must be at least 8 characters" }, { status: 400 });
  }

  const supabase = await createSupabase();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    const message =
      error.code === "same_password"
        ? "Choose a password you have not used before"
        : "The password could not be saved, please try another one";
    return Response.json({ error: message }, { status: 400 });
  }

  return Response.json({ message: "Your password is saved" });
}
