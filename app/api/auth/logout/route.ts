// File: app/api/auth/logout/route.ts
// Owner: Person B (Users)   Tickets: 08
// POST /api/auth/logout.
//
// - supabase.auth.signOut(), then answer 204 with no body

import { createSupabase } from "@/lib/supabase/server";

export async function POST() {
  const supabase = await createSupabase();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;

  return new Response(null, { status: 204 });
}
