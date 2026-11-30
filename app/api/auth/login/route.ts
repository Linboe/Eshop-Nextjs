// File: app/api/auth/login/route.ts
// Owner: Person B (Users)   Tickets: 03
// POST /api/auth/login { email, password }.
//
// - signInWithPassword. Success -> 200. Wrong or missing -> 401 { error: "Wrong email or password" }

export async function POST() {
  return Response.json({ error: "Not built yet" }, { status: 501 });
}