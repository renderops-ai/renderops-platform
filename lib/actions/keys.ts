"use server";

import crypto from "crypto";
import { and, count, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { apiKeys, profiles, tierConfigs } from "@/lib/db/schema";
import { getUser } from "@/lib/auth-session";

// Fallback when the user's tier has no tier_configs row.
const DEFAULT_MAX_API_KEYS = 2;

export type ApiKeyRow = {
  id: string;
  name: string;
  key_prefix: string;
  created_at: string;
  last_used_at: string | null;
};

export type CreateKeyResult =
  | { error: string }
  | { key: string; row: ApiKeyRow };

export type DeleteKeyResult =
  | { error: string }
  | { success: true };

// ── List keys ─────────────────────────────────────────────────────────────────

export async function listKeys(): Promise<ApiKeyRow[] | { error: string }> {
  const user = await getUser();
  if (!user) return { error: "Unauthorized" };

  try {
    const rows = await db
      .select({
        id: apiKeys.id,
        name: apiKeys.name,
        key_prefix: apiKeys.keyPrefix,
        created_at: apiKeys.createdAt,
        last_used_at: apiKeys.lastUsedAt,
      })
      .from(apiKeys)
      .where(and(eq(apiKeys.userId, user.id), eq(apiKeys.isActive, true)))
      .orderBy(desc(apiKeys.createdAt));

    return rows;
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to load keys" };
  }
}

// ── Create key ────────────────────────────────────────────────────────────────

export async function createKey(name: string): Promise<CreateKeyResult> {
  const user = await getUser();
  if (!user) return { error: "Unauthorized" };

  // Tier lives on the app `profiles` row (keyed by the Better Auth user id);
  // the per-tier key limit lives on tier_configs.max_api_keys.
  const [profile] = await db
    .select({ tier: profiles.tier })
    .from(profiles)
    .where(eq(profiles.id, user.id))
    .limit(1);
  const tier = profile?.tier ?? "payg";
  const [tierConfig] = await db
    .select({ maxApiKeys: tierConfigs.maxApiKeys })
    .from(tierConfigs)
    .where(eq(tierConfigs.name, tier))
    .limit(1);
  const limit = tierConfig?.maxApiKeys ?? DEFAULT_MAX_API_KEYS;

  try {
    // Check existing active key count
    const [{ value: activeCount }] = await db
      .select({ value: count() })
      .from(apiKeys)
      .where(and(eq(apiKeys.userId, user.id), eq(apiKeys.isActive, true)));

    if ((activeCount ?? 0) >= limit) {
      return {
        error: `Key limit reached. ${tier} plan allows ${limit} active key${limit === 1 ? "" : "s"}.`,
      };
    }

    // Generate key: ro_live_ + 32 hex chars (16 random bytes)
    const raw = "ro_live_" + crypto.randomBytes(16).toString("hex");

    // Hash for storage — never store the raw key
    const key_hash = crypto.createHash("sha256").update(raw).digest("hex");

    // Prefix for display: ro_live_xxxx••••••••yyyy
    const key_prefix = raw.slice(0, 12) + "••••••••" + raw.slice(-4);

    const [row] = await db
      .insert(apiKeys)
      .values({
        userId: user.id,
        name: name.trim(),
        keyHash: key_hash,
        keyPrefix: key_prefix,
        isActive: true,
      })
      .returning({
        id: apiKeys.id,
        name: apiKeys.name,
        key_prefix: apiKeys.keyPrefix,
        created_at: apiKeys.createdAt,
        last_used_at: apiKeys.lastUsedAt,
      });

    // Return the full raw key once — it will never be retrievable again
    return { key: raw, row };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to create key" };
  }
}

// ── Delete key (soft delete) ──────────────────────────────────────────────────

export async function deleteKey(id: string): Promise<DeleteKeyResult> {
  const user = await getUser();
  if (!user) return { error: "Unauthorized" };

  try {
    await db
      .update(apiKeys)
      .set({ isActive: false })
      .where(and(eq(apiKeys.id, id), eq(apiKeys.userId, user.id))); // users can only delete their own keys

    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to delete key" };
  }
}
