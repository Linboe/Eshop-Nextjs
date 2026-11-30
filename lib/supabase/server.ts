// File: lib/supabase/server.ts
// Owner: Person B (Users)   Tickets: 03
// Supabase client for the server (keeps the login in cookies).
//
// - createServerClient from @supabase/ssr with NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
// - cookies() from next/headers is async. Use getAll and setAll. setAll must be wrapped in try/catch (Server Components cannot set cookies)
// - Never use a secret key here

/* import { createServerClient } from "@supabase/ssr";      // KOMMENTERA UT DENNA RAD NÄR DU HAR INSTALLERAT @SUPABASE/SSR
import { cookies } from "next/headers";

// Supabase client for the server. It keeps the login session in cookies.
export async function createSupabase() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Server Components cannot set cookies. Route Handlers can, and that is where we log in.
          }
        },
      },
    },
  );
}
*/     // KOMMENTERA UT DENNA RAD NÄR DU HAR INSTALLERAT @SUPABASE/SSR