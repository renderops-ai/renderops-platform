-- db-setup.sql — run AFTER `npm run db:push` succeeds (push creates user,
-- session, verification and account's FK; review its preview, confirm).
-- Run this whole file in the Supabase SQL editor (or psql). Ordered; safe to
-- run once, top to bottom. Statements are idempotent-ish where possible.

-- ── 1. Unhook profiles from Supabase auth (REQUIRED before first sign-in) ────
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;

-- ── 2. Lock the Better Auth tables away from the anon REST API (SECURITY) ────
-- PostgREST exposes public tables to anon-key holders; these hold session +
-- OAuth tokens. RLS with no policies = deny anon/authenticated; the app
-- connects as table owner (postgres) and bypasses RLS.
ALTER TABLE public."user"       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification ENABLE ROW LEVEL SECURITY;

-- ── 3. Force integrity: profiles must belong to a Better Auth user ───────────
-- NOT VALID = enforced for new/updated rows only; old Supabase-era profile
-- rows are tolerated until you remap them, then run:
--   ALTER TABLE public.profiles VALIDATE CONSTRAINT profiles_user_fk;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_user_fk
  FOREIGN KEY (id) REFERENCES public."user"(id)
  ON DELETE CASCADE
  NOT VALID;

-- ── 4. tier_configs.max_api_keys — kill the hardcoded map in keys.ts ─────────
ALTER TABLE public.tier_configs
  ADD COLUMN IF NOT EXISTS max_api_keys integer NOT NULL DEFAULT 2;
UPDATE public.tier_configs SET max_api_keys = 20 WHERE name = 'pro';
-- (free/payg keep the default 2; adjust per tier as you like)

-- ── 5. Prevent duplicate linked OAuth accounts (race safety) ─────────────────
CREATE UNIQUE INDEX IF NOT EXISTS account_provider_account_uniq
  ON public.account (provider_id, account_id);
