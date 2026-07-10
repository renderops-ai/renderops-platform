import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/lib/db";
import { user, session, account, verification, profiles } from "@/lib/db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user, session, account, verification },
  }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    },
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      // The Google OAuth app has http://<host>/auth/v1/callback registered as
      // its redirect URI (Supabase-era path, not Better Auth's default
      // /api/auth/callback/google). The route at app/auth/v1/callback forwards
      // the OAuth response to Better Auth's real handler.
      redirectURI: `${process.env.BETTER_AUTH_URL}/auth/v1/callback`,
    },
  },
  databaseHooks: {
    user: {
      create: {
        // profiles owns tier + credit and every data table's user_id
        // FK-references profiles.id, so a Better Auth user needs a matching
        // profiles row (same id + email) before any data insert. DB defaults
        // fill tier ('payg') and free_usd_remaining (20).
        after: async (user) => {
          await db
            .insert(profiles)
            .values({ id: user.id, email: user.email })
            .onConflictDoNothing();
        },
      },
    },
  },
  advanced: {
    database: { generateId: () => crypto.randomUUID() },
  },
});
