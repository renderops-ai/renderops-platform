import { defineConfig } from "drizzle-kit";

// drizzle-kit runs standalone (not through Next), so .env.local isn't loaded
// automatically. Node 20.12+ can load it natively.
process.loadEnvFile(".env.local");

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");

export default defineConfig({
  dialect: "postgresql",
  // ONLY the Better Auth tables. The data tables + profiles (lib/db/schema.ts)
  // are owned by the Go backend / existing Supabase migrations and must stay
  // invisible to drizzle-kit: tablesFilter alone is NOT enough — it filters
  // only the DB side, so schema-file tables outside the filter get spurious
  // CREATE TABLE statements. Hence the separate schema file here.
  schema: "./lib/db/auth-schema.ts",
  // Belt-and-suspenders: also filter the DB side so push can never DROP
  // anything it doesn't own.
  tablesFilter: ["user", "session", "account", "verification"],
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  strict: true,
  verbose: true,
});
