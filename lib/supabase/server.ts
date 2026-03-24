import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Used in Server Components and Route Handlers.
// Must be told how to read/write cookies because there's no browser here.
// Next.js 15+ requires await on cookies().
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        },
      },
    }
  );
}
