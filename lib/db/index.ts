import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// postgres() parses the connection string eagerly (but does NOT connect until
// the first query). Constructing the client at module load would run during the
// Next.js build's analyse pass, which we want to avoid. So we build the client
// lazily behind a Proxy: nothing is constructed until the first `db.*` access.

type Db = ReturnType<typeof drizzle<typeof schema>>;

let instance: Db | undefined;

function getDb(): Db {
  if (!instance) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error("DATABASE_URL is not set");
    }
    // `prepare: false` keeps us safe behind the Supabase transaction pooler,
    // which does not support prepared statements.
    const client = postgres(url, { prepare: false });
    instance = drizzle(client, { schema });
  }
  return instance;
}

export const db = new Proxy({} as Db, {
  get(_target, prop) {
    const real = getDb() as unknown as Record<string | symbol, unknown>;
    const value = real[prop];
    return typeof value === "function" ? value.bind(real) : value;
  },
});
