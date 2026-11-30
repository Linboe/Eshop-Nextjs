// File: app/api/auth/logout/route.ts
// Owner: Person B (Users)   Tickets: 08
// POST /api/auth/logout.
//
// - supabase.auth.signOut(), then answer 204 with no body

export async function POST() {
  return Response.json({ error: "Not built yet" }, { status: 501 });
}
