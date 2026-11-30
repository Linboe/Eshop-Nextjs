// File: app/api/auth/register/route.ts
// Owner: Person B (Users)   Tickets: 06
// POST /api/auth/register { email, password, fullName }.
//
// - Empty name, bad email or password under 8 characters -> 400
// - supabase.auth.signUp. Email already used -> 409. Success -> 201 and save the name in the profiles table
// - Supabase must have "Confirm email" turned off, so new users can log in at once

export async function POST() {
  return Response.json({ error: "Not built yet" }, { status: 501 });
}