import { headers } from "next/headers";
import { auth } from "@/lib/auth";

// Full session (session + user), or null. The backend bearer token lives at
// session.session.token.
export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

// The current Better Auth user (auth identity only — tier/credit live on the
// app `profiles` row, fetched separately), or null.
export async function getUser() {
  const session = await getSession();
  return session?.user ?? null;
}
