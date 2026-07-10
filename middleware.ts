import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

// Edge middleware (runs on the Edge runtime by default).
// Next 16's `proxy.ts` is Node-only, which OpenNext/Workers can't run, so we use
// the classic `middleware.ts` form.
//
// This is an OPTIMISTIC check — it only looks for the presence of the Better
// Auth session cookie, it does NOT validate the session against the database.
// The server layouts (e.g. app/(dashboard)/layout.tsx) do the real validation
// via auth.api.getSession(); this middleware just keeps redirects snappy.
export function middleware(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);

  // Protect dashboard routes — redirect unauthenticated users to sign-in
  if (!sessionCookie && request.nextUrl.pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  // Redirect already-authenticated users away from sign-in and landing page
  if (sessionCookie && (request.nextUrl.pathname === "/sign-in" || request.nextUrl.pathname === "/")) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next({ request });
}

export const config = {
  matcher: [
    // Run on all routes except Next.js internals and static files
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
