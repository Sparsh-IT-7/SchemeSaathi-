-- =============================================================================
-- SchemeSaathi: Email OTP Verification Audit Table (Idempotent)
-- Target Project ID: zqgkctvlwsuqjlesqwbm
-- Run in: Supabase Dashboard -> SQL Editor -> New Query -> Run
--
-- Notes:
--   - Stores ONLY hashed OTP metadata (never plain-text OTPs or passwords).
--   - Strictly restricted to service_role via RLS + REVOKE ALL from anon/authenticated.
--   - Preserves all existing tables and data.
-- =============================================================================

create extension if not exists pgcrypto;

create table if not exists public.otp_verifications (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  purpose text not null check (purpose in ('signup', 'login')),
  otp_hash text not null,
  attempts integer not null default 0 check (attempts >= 0),
  max_attempts integer not null default 5 check (max_attempts > 0),
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_otp_verifications_email_expires
  on public.otp_verifications (email, expires_at desc);

alter table public.otp_verifications enable row level security;

revoke all on table public.otp_verifications from anon, authenticated;

drop policy if exists "otp_verifications_service_role_only" on public.otp_verifications;
create policy "otp_verifications_service_role_only"
  on public.otp_verifications
  for all
  using (coalesce(current_setting('role', true), '') = 'service_role')
  with check (coalesce(current_setting('role', true), '') = 'service_role');
