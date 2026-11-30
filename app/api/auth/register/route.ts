// File: app/api/auth/register/route.ts
// Owner: Person B (Users)   Tickets: 06
// POST /api/auth/register { email, password, fullName }.
//
// - Empty name, bad email or password under 8 characters -> 400
// - supabase.auth.signUp. Email already used -> 409. Success -> 201 and save the name in the profiles table
// - Supabase must have "Confirm email" turned off, so new users can log in at once

import { sql } from "@/lib/db";
import { createSupabase } from "@/lib/supabase/server";

type Registration = {
  email: string;
  password: string;
  fullName: string;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isRegistration(value: unknown): value is Registration {
  return (
    typeof value === "object" &&
    value !== null &&
    "email" in value &&
    typeof value.email === "string" &&
    "password" in value &&
    typeof value.password === "string" &&
    "fullName" in value &&
    typeof value.fullName === "string"
  );
}

export async function POST(request: Request) {
  const body: unknown = await request.json();
  if (!isRegistration(body)) {
    return Response.json({ error: "Please enter your name, email and password" }, { status: 400 });
  }

  const fullName = body.fullName.trim();
  if (!fullName || !emailPattern.test(body.email) || body.password.length < 8) {
    return Response.json({ error: "Please enter your name, email and password" }, { status: 400 });
  }

  const supabase = await createSupabase();
  const { data, error } = await supabase.auth.signUp({
    email: body.email,
    password: body.password,
  });
  if (error) {
    if (error.code === "user_already_exists" || error.code === "email_exists") {
      return Response.json({ error: "This email is already in use" }, { status: 409 });
    }
    throw error;
  }
  if (!data.user || !data.session) {
    throw new Error("Supabase email confirmation must be disabled for registration to log in");
  }

  await sql`
    insert into public.profiles (id, full_name)
    values (${data.user.id}, ${fullName})
  `;

  return Response.json(
    { user: { id: data.user.id, email: data.user.email } },
    { status: 201 },
  );
}