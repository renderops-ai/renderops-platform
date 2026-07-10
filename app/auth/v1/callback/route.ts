import { auth } from "@/lib/auth";

/**
 * Keep the Google redirect URI compatible with the app's original Supabase
 * callback path while letting Better Auth process the OAuth response.
 */
export function GET(request: Request) {
  const handlerUrl = new URL(request.url);
  handlerUrl.pathname = "/api/auth/callback/google";

  return auth.handler(new Request(handlerUrl, request));
}
