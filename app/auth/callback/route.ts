import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// This route handles the OAuth redirect from GitHub/Google.
// Flow: User clicks "Sign in with GitHub" → GitHub redirects here with ?code=xxx
// → we exchange the code for a session → redirect to dashboard.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // Code missing or exchange failed — redirect to sign-in with an error flag
  return NextResponse.redirect(`${origin}/sign-in?error=auth_failed`);
}
