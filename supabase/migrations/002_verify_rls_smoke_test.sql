-- =============================================================================
-- SchemeSaathi: Read-Only Verification Queries for Supabase SQL Editor
-- Run AFTER executing 001_schemesaathi_integration.sql to confirm setup.
-- =============================================================================

-- 1. Confirm tables exist and RLS is enabled
select
  schemaname,
  tablename,
  rowsecurity as rls_enabled
from pg_tables
where schemaname = 'public'
  and tablename in (
    'profiles',
    'schemes',
    'saved_schemes',
    'document_progress',
    'eligibility_history',
    'activity_logs'
  )
order by tablename;

-- 2. Confirm RLS policies are active
select
  tablename,
  policyname,
  cmd as operation,
  roles
from pg_policies
where schemaname = 'public'
order by tablename, policyname;

-- 3. Check scheme record totals and verification breakdown
select
  count(*) as total_schemes,
  count(*) filter (where active = true) as active_schemes,
  count(*) filter (where verification_status = 'Verified') as verified_schemes,
  count(*) filter (where verification_status = 'Pending') as pending_schemes,
  count(*) filter (where official_url is not null and official_url <> '') as with_official_url,
  count(*) filter (where application_url is not null and application_url <> '') as with_application_url,
  count(*) filter (where guideline_url is not null and guideline_url <> '') as with_guideline_url
from public.schemes;
