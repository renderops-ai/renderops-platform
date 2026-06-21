import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Edge middleware (runs on the Edge runtime by default).
// Next 16's `proxy.ts` is Node-only, which OpenNext/Workers can't run, so we use
// the classic `middleware.ts` form — which is also how Supabase SSR auth is designed to run.
export async function middleware(request: NextRequest) {
  // Start with a passthrough response.
  // We'll replace it if we need to set cookies or redirect.
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          // Write cookies into the request (so downstream Server Components can read them)
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          // Recreate supabaseResponse with the updated request cookies
          supabaseResponse = NextResponse.next({ request });
          // Write cookies into the response (so the browser receives them)
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // IMPORTANT: getUser() refreshes the access token if it's expired.
  // This is the mechanism that keeps users logged in past the 1-hour token expiry.
  // Do NOT remove this call or replace it with getSession() — getSession() doesn't refresh.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Protect dashboard routes — redirect unauthenticated users to sign-in
  if (!user && request.nextUrl.pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  // Redirect already-authenticated users away from sign-in and landing page
  if (user && (request.nextUrl.pathname === "/sign-in" || request.nextUrl.pathname === "/")) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    // Run on all routes except Next.js internals and static files
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
