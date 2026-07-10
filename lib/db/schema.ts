// Single import surface for the app's Drizzle schema.
//
// Two groups:
//  A) Better Auth tables — live in ./auth-schema.ts (the only file drizzle-kit
//     sees; see drizzle.config.ts). Re-exported here so app code has one
//     import path.
//  B) `profiles` + the data tables — copied verbatim from the LIVE database
//     introspection (drizzle-kit pull). These are owned by the Go backend /
//     existing Supabase-era migrations and must never be pushed/dropped from
//     here. We only carry their column definitions so query result types are
//     correct; DB-side constructs (policies, indexes, foreign keys, checks)
//     are intentionally omitted. drizzle-kit never reads this file.
//
// App-profile design: `profiles` is the source of truth for tier + credit.
// Every data table's user_id FK-references profiles.id (in the DB). A Better
// Auth database hook auto-inserts a profiles row (same id + email) on user
// creation so those FKs are always satisfiable.
//
// Numeric columns come back from drizzle as strings (numeric) / numbers
// (doublePrecision, integer, bigint); timestamps use mode 'string' so they
// read back as ISO strings, matching how the actions treat them.

import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  doublePrecision,
  numeric,
  bigint,
  jsonb,
  timestamp,
  primaryKey,
} from "drizzle-orm/pg-core";

// ── A) Better Auth tables (drizzle-kit-managed, defined in auth-schema.ts) ────

export { user, session, account, verification } from "./auth-schema";

// ── B) profiles + data tables (verbatim from live-DB introspection) ────────────

export const sandboxRuns = pgTable("sandbox_runs", {
  id: uuid().defaultRandom().primaryKey().notNull(),
  sandboxId: uuid("sandbox_id").notNull(),
  userId: uuid("user_id").notNull(),
  kind: text().notNull(),
  language: text(),
  command: text(),
  exitCode: integer("exit_code"),
  status: text().default('ok').notNull(),
  durationMs: integer("duration_ms"),
  startedAt: timestamp("started_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

export const profiles = pgTable("profiles", {
  id: uuid().primaryKey().notNull(),
  email: text().notNull(),
  tier: text().default('payg').notNull(),
  freeUsdRemaining: numeric("free_usd_remaining", { precision: 10, scale:  6 }).default('20.000000').notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

export const apiKeys = pgTable("api_keys", {
  id: uuid().defaultRandom().primaryKey().notNull(),
  keyHash: text("key_hash").notNull(),
  keyPrefix: text("key_prefix").notNull(),
  userId: uuid("user_id").notNull(),
  name: text().notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  lastUsedAt: timestamp("last_used_at", { withTimezone: true, mode: 'string' }),
  expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }),
});

export const tierConfigs = pgTable("tier_configs", {
  name: text().primaryKey().notNull(),
  rateLimit: numeric("rate_limit").notNull(),
  rateBurst: integer("rate_burst").notNull(),
  maxExecTimeoutMs: integer("max_exec_timeout_ms").notNull(),
  workers: integer().notNull(),
  poolSize: integer("pool_size").notNull(),
  maxSessions: integer("max_sessions").notNull(),
  sessionIdleTimeoutMs: integer("session_idle_timeout_ms").notNull(),
  sessionMaxLifetimeMs: integer("session_max_lifetime_ms").notNull(),
  rateUsdPerSec: numeric("rate_usd_per_sec", { precision: 12, scale:  8 }).default('0.00002000').notNull(),
  maxApiKeys: integer("max_api_keys").default(2).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

export const usageLogs = pgTable("usage_logs", {
  id: uuid().defaultRandom().primaryKey().notNull(),
  apiKeyId: uuid("api_key_id").notNull(),
  userId: uuid("user_id").notNull(),
  executionType: text("execution_type").notNull(),
  language: text().notNull(),
  durationMs: integer("duration_ms").notNull(),
  exitCode: integer("exit_code").notNull(),
  costUsd: numeric("cost_usd", { precision: 10, scale:  6 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  stdout: text(),
  stderr: text(),
});

export const usageMeters = pgTable("usage_meters", {
  // You can use { mode: "bigint" } if numbers are exceeding js number limitations
  id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity({ name: "usage_meters_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
  userId: uuid("user_id").notNull(),
  sandboxId: uuid("sandbox_id"),
  tier: text(),
  bucket: timestamp({ withTimezone: true, mode: 'string' }).notNull(),
  vcpuSeconds: doublePrecision("vcpu_seconds").default(0).notNull(),
  ramGbSeconds: doublePrecision("ram_gb_seconds").default(0).notNull(),
  diskGbSeconds: doublePrecision("disk_gb_seconds").default(0).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

export const sandboxLogs = pgTable("sandbox_logs", {
  // You can use { mode: "bigint" } if numbers are exceeding js number limitations
  id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity({ name: "sandbox_logs_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
  sandboxId: uuid("sandbox_id").notNull(),
  userId: uuid("user_id").notNull(),
  ts: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  stream: text().default('stdout').notNull(),
  language: text(),
  content: text(),
  runId: uuid("run_id"),
  level: text(),
});

export const sandboxes = pgTable("sandboxes", {
  id: uuid().defaultRandom().primaryKey().notNull(),
  userId: uuid("user_id").notNull(),
  apiKeyId: uuid("api_key_id"),
  name: text().default('sandbox').notNull(),
  state: text().default('active').notNull(),
  tier: text().default('payg').notNull(),
  vcpus: integer().default(1).notNull(),
  memoryMb: integer("memory_mb").default(256).notNull(),
  diskGb: integer("disk_gb").default(10).notNull(),
  internet: boolean().default(true).notNull(),
  hostId: text("host_id"),
  snapshotRef: text("snapshot_ref"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  lastUsedAt: timestamp("last_used_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  pausedAt: timestamp("paused_at", { withTimezone: true, mode: 'string' }),
  expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }),
  metadata: jsonb(),
});

export const tierRates = pgTable("tier_rates", {
  tier: text().notNull(),
  version: integer().default(1).notNull(),
  effectiveFrom: timestamp("effective_from", { withTimezone: true, mode: 'string' }).notNull(),
  rateVcpuSec: doublePrecision("rate_vcpu_sec").default(0).notNull(),
  rateGbRamSec: doublePrecision("rate_gb_ram_sec").default(0).notNull(),
  rateGbDiskHour: doublePrecision("rate_gb_disk_hour").default(0).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
  primaryKey({ columns: [table.tier, table.version], name: "tier_rates_pkey" }),
]);
