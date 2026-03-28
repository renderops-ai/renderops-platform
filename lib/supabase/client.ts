import { createBrowserClient } from "@supabase/ssr";

// Used in Client Components ('use client').
// Reads/writes cookies via the browser API automatically.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
//ro_live_0c1904ddef0423d5ef771a18400a8a35