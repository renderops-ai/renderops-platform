"use server";

import { createClient } from "@/lib/supabase/server";
import crypto from "crypto";

// Hardcoded limits per tier until tier_configs gets a max_api_keys column
const KEY_LIMITS: Record<string, number> = {
  free: 2,
  pro: 20,
};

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
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const { data, error } = await supabase
    .from("api_keys")
    .select("id, name, key_prefix, created_at, last_used_at")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) return { error: error.message };
  return data ?? [];
}

// ── Create key ────────────────────────────────────────────────────────────────

export async function createKey(name: string): Promise<CreateKeyResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  // Fetch user's tier
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("tier")
    .eq("id", user.id)
    .single();

  if (profileError) return { error: "Failed to fetch account tier" };

  const tier = profile?.tier ?? "free";
  const limit = KEY_LIMITS[tier] ?? KEY_LIMITS.free;

  // Check existing active key count
  const { count, error: countError } = await supabase
    .from("api_keys")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("is_active", true);

  if (countError) return { error: "Failed to check key limit" };

  if ((count ?? 0) >= limit) {
    return {
      error: `Key limit reached. ${tier} plan allows ${limit} active key${limit === 1 ? "" : "s"}.`,
    };
  }

  // Generate key: ro_live_ + 32 hex chars (16 random bytes)
  const raw = "ro_live_" + crypto.randomBytes(16).toString("hex");

  // Hash for storage — never store the raw key
  const key_hash = crypto.createHash("sha256").update(raw).digest("hex");

  // Prefix for display: ro_live_xxxx••••••••yyyy
  const key_prefix =
    raw.slice(0, 12) + "••••••••" + raw.slice(-4);

  const { data, error: insertError } = await supabase
    .from("api_keys")
    .insert({
      user_id: user.id,
      name: name.trim(),
      key_hash,
      key_prefix,
      is_active: true,
    })
    .select("id, name, key_prefix, created_at, last_used_at")
    .single();

  if (insertError) return { error: insertError.message };

  // Return the full raw key once — it will never be retrievable again
  return { key: raw, row: data };
}

// ── Delete key (soft delete) ──────────────────────────────────────────────────

export async function deleteKey(id: string): Promise<DeleteKeyResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const { error } = await supabase
    .from("api_keys")
    .update({ is_active: false })
    .eq("id", id)
    .eq("user_id", user.id); // ensures users can only delete their own keys

  if (error) return { error: error.message };
  return { success: true };
}
