// Better Auth tables — the ONLY tables drizzle-kit manages.
//
// drizzle.config.ts points its `schema` at THIS file (not schema.ts) so that
// `drizzle-kit push` never sees the app data tables. Lesson learned the hard
// way: `tablesFilter` only filters the DATABASE side (introspection) — tables
// in the schema file but filtered out of introspection look "missing" to push,
// which then emits CREATE TABLE for tables that already exist in the DB.
//
// App code should keep importing from "@/lib/db/schema", which re-exports
// everything here.

import { pgTable, text, boolean, timestamp, uuid } from "drizzle-orm/pg-core";

// id / user_id columns are uuid (not Better Auth's default text): lib/auth.ts
// overrides generateId with crypto.randomUUID(), and profiles.id (uuid) has an
// FK onto "user".id — Postgres requires matching types on both ends.

// Standard Better Auth `user` table (auth identity only). tier + credit live on
// `profiles` (see schema.ts), not here.
export const user = pgTable("user", {
  id: uuid("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const session = pgTable("session", {
  id: uuid("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: uuid("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: uuid("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: uuid("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: uuid("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
