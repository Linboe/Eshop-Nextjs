// File: lib/auth.ts
// Owner: Person B (Users)   Tickets: 03
// getCurrentUser(): who is logged in? Orders and the header use it, so keep the shape.
//
// - Return { id, email } or null
// - Use supabase.auth.getUser() from lib/supabase/server.ts
// - Never trust a user id sent from the browser

/* import { createSupabase } from "@/lib/supabase/server"; 

// Returns the logged-in user, or null if nobody is logged in.
// Use this on the server. Never trust a user id that comes from the browser.
export async function getCurrentUser() {
  const supabase = await createSupabase();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  return { id: data.user.id, email: data.user.email ?? "" };
}
*/   //KOMMENTERA UT DENNA RAD NÄR DU HAR INSTALLERAT @SUPABASE/SSR