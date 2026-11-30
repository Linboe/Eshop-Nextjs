// File: app/api/auth/login/route.ts
// Owner: Person B (Users)   Tickets: 03
// POST /api/auth/login { email, password }.
//
// - signInWithPassword. Success -> 200. Wrong or missing -> 401 { error: "Wrong email or password" }

import { createSupabase } from "@/lib/supabase/server";

type Credentials = {
  email: string;
  password: string;
};

function isCredentials(value: unknown): value is Credentials {
  return (
    typeof value === "object" &&
    value !== null &&
    "email" in value &&
    typeof value.email === "string" &&
    "password" in value &&
    typeof value.password === "string"
  );
}

export async function POST(request: Request) {
  const credentials: unknown = await request.json();
  if (!isCredentials(credentials) || !credentials.email || !credentials.password) {
    return Response.json({ error: "Wrong email or password" }, { status: 401 });
  }

  const supabase = await createSupabase();
  const { data, error } = await supabase.auth.signInWithPassword(credentials);
  if (error) {
    return Response.json({ error: "Wrong email or password" }, { status: 401 });
  }

  return Response.json({ user: { id: data.user.id, email: data.user.email } });
}