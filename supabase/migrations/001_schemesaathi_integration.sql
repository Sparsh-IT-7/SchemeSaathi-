-- =============================================================================
-- SchemeSaathi: Supabase Integration Migration (Non-Destructive & Idempotent)
-- Target Project ID: zqgkctvlwsuqjlesqwbm
-- Run in: Supabase Dashboard -> SQL Editor -> New Query -> Run
--
-- What this migration does:
--   1. Creates (or safely extends) profiles, schemes, saved_schemes,
--      document_progress, eligibility_history, and activity_logs.
--   2. Ensures public.schemes contains all requested columns including:
--      id, slug, name, description, ministry, department, state, category,
--      beneficiary_type, benefits, eligibility_text, documents_required,
--      application_process, official_url, application_url, verification_status,
--      created_at, updated_at — while preserving all existing SchemeSaathi
--      structured eligibility columns.
--   3. Preserves existing data (zero DROP TABLE, zero DELETE, zero TRUNCATE).
--   4. Enables Row Level Security (RLS) on all tables and configures policies:
--      - Public users: read-only access to active schemes.
--      - Authenticated citizens: manage only their own profile & workspace data;
--        strictly blocked from self-promoting to admin.
--      - Authorized admins (profiles.role = 'admin'): manage schemes,
--        official_url, application_url, and verification_status.
-- =============================================================================

create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

-- -----------------------------------------------------------------------------
-- 1. Helper: Updated-At Timestamp Trigger
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 2. Profiles Table (1:1 with auth.users)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'citizen' check (role in ('citizen', 'admin')),
  name text not null default '',
  age integer check (age is null or (age >= 1 and age <= 120)),
  gender text not null default 'Prefer not to say',
  state text not null default 'Maharashtra',
  district text not null default '',
  area_type text not null default 'Urban' check (area_type in ('Rural', 'Urban')),
  occupation text not null default 'Student',
  annual_income bigint check (annual_income is null or annual_income >= 0),
  income_category text not null default '',
  social_category text not null default 'Prefer not to say',
  ews_holder boolean not null default false,
  has_disability boolean not null default false,
  disability_percentage integer check (disability_percentage is null or (disability_percentage >= 0 and disability_percentage <= 100)),
  highest_education text not null default '',
  current_education text not null default '',
  interested_categories text[] not null default '{}',
  interested_groups text[] not null default '{}',
  notes text not null default '',
  saved_on_device boolean not null default false,
  has_category_certificate boolean not null default false,
  has_landholding_record boolean not null default false,
  has_business_plan boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists name text not null default '';
alter table public.profiles add column if not exists role text not null default 'citizen';
alter table public.profiles add column if not exists age integer check (age is null or (age >= 1 and age <= 120));
alter table public.profiles add column if not exists gender text not null default 'Prefer not to say';
alter table public.profiles add column if not exists state text not null default 'Maharashtra';
alter table public.profiles add column if not exists district text not null default '';
alter table public.profiles add column if not exists area_type text not null default 'Urban';
alter table public.profiles add column if not exists occupation text not null default 'Student';
alter table public.profiles add column if not exists annual_income bigint check (annual_income is null or annual_income >= 0);
alter table public.profiles add column if not exists income_category text not null default '';
alter table public.profiles add column if not exists social_category text not null default 'Prefer not to say';
alter table public.profiles add column if not exists ews_holder boolean not null default false;
alter table public.profiles add column if not exists has_disability boolean not null default false;
alter table public.profiles add column if not exists disability_percentage integer check (disability_percentage is null or (disability_percentage >= 0 and disability_percentage <= 100));
alter table public.profiles add column if not exists highest_education text not null default '';
alter table public.profiles add column if not exists current_education text not null default '';
alter table public.profiles add column if not exists interested_categories text[] not null default '{}';
alter table public.profiles add column if not exists interested_groups text[] not null default '{}';
alter table public.profiles add column if not exists notes text not null default '';
alter table public.profiles add column if not exists saved_on_device boolean not null default false;
alter table public.profiles add column if not exists has_category_certificate boolean not null default false;
alter table public.profiles add column if not exists has_landholding_record boolean not null default false;
alter table public.profiles add column if not exists has_business_plan boolean not null default false;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Prevent normal users from escalating their own role to 'admin'.
-- Only service_role or direct database owner (SQL Editor) can change roles.
create or replace function public.prevent_role_self_escalation()
returns trigger
language plpgsql
as $$
begin
  if new.role is distinct from old.role
     and coalesce(current_setting('role', true), '') <> 'service_role'
     and current_user not in ('postgres', 'supabase_admin') then
    raise exception 'Role changes are restricted to database administrators.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_profiles_role_guard on public.profiles;
create trigger trg_profiles_role_guard
  before update on public.profiles
  for each row execute function public.prevent_role_self_escalation();

-- Automatically provision a 'citizen' profile row when a new Auth user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, name, role)
  values (
    new.id,
    lower(new.email),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(new.email, '@', 1)),
    'citizen'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Check whether a user ID holds the 'admin' role without exposing profiles via RLS recursion.
create or replace function public.is_admin(check_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = check_user_id
      and role = 'admin'
  );
$$;

-- -----------------------------------------------------------------------------
-- 3. Government Schemes Table
--    Preserves all ~4,692 dataset records + separate official_url / application_url
-- -----------------------------------------------------------------------------
create table if not exists public.schemes (
  id text primary key,
  slug text,
  name text not null,
  short_name text not null,
  description text not null default '',
  ministry text,
  department text not null default 'Department of Citizen Welfare',
  state text not null default 'All India',
  category text not null,
  raw_category text,
  beneficiary_type text,
  beneficiary_groups text[] not null default '{}',
  level text,
  application_mode text,
  benefits text,
  benefit_summary text not null default '',
  benefit_cards jsonb not null default '[]'::jsonb,
  overview text not null default '',
  objectives text[] not null default '{}',
  scheme_type text not null default 'Government Welfare Scheme',
  eligibility_text text,
  eligibility_general text,
  eligibility_bullets text[] not null default '{}',
  criteria_highlights text[] not null default '{}',
  exclusions text,
  faqs jsonb not null default '[]'::jsonb,
  documents_required text,
  documents jsonb not null default '[]'::jsonb,
  application_process text,
  application_steps text[] not null default '{}',
  deadline text not null default 'Refer to official notification',
  important_conditions text not null default 'Verify final terms on the official government website.',
  -- Separate URL fields (never redirect citizens to myScheme by default)
  official_url text,
  application_url text,
  guideline_url text,
  official_portal_url text not null default '',
  official_domain text not null default '',
  myscheme_url text,
  source_url text,
  source_type text not null default 'dataset' check (source_type in ('manual', 'dataset', 'api')),
  -- Structured eligibility fields used by the deterministic Rule Engine
  age_group text not null default 'All Ages' check (age_group in ('18-25', '26-59', '60+', 'All Ages')),
  age_min integer not null default 0 check (age_min >= 0 and age_min <= 120),
  age_max integer not null default 120 check (age_max >= age_min and age_max <= 120),
  occupation text not null default 'Other',
  allowed_occupations text[] not null default '{Other}',
  gender_restriction text check (gender_restriction is null or gender_restriction in ('Female', 'Male')),
  eligibility_gender text check (eligibility_gender is null or eligibility_gender in ('all', 'female', 'male')),
  eligibility_caste text[] not null default '{}',
  eligibility_residence text check (eligibility_residence is null or eligibility_residence in ('both', 'rural', 'urban')),
  eligibility_states text[] not null default '{}',
  eligibility_disability boolean not null default false,
  eligibility_bpl boolean not null default false,
  requires_disability boolean not null default false,
  requires_ews boolean not null default false,
  allowed_social_categories text[] not null default '{}',
  income_filter text not null default 'No Limit' check (income_filter in ('Up to 2.5L', 'Up to 8L', 'No Limit')),
  income_max bigint check (income_max is null or income_max >= 0),
  education_filter text not null default 'Any' check (education_filter in ('Class 10+', 'Graduate', 'Any')),
  education_requirement_text text not null default 'No minimum education required',
  has_structured_rules boolean not null default false,
  has_structured_age boolean not null default false,
  has_structured_income boolean not null default false,
  has_structured_state boolean not null default false,
  has_structured_gender boolean not null default false,
  has_structured_caste boolean not null default false,
  has_structured_residence boolean not null default false,
  has_structured_disability boolean not null default false,
  has_structured_bpl boolean not null default false,
  review_flags text[] not null default '{}',
  scraped_at text,
  tags text[] not null default '{}',
  verified_date text not null default to_char(now(), 'DD Mon YYYY'),
  verification_status text not null default 'Pending' check (verification_status in ('Verified', 'Pending')),
  is_selected_200 boolean not null default false,
  official_url_status text not null default 'PENDING_RESEARCH' check (official_url_status in ('VERIFIED', 'OFFLINE_ONLY', 'NOT_FOUND_AFTER_RESEARCH', 'NEEDS_MANUAL_REVIEW', 'PENDING_RESEARCH')),
  application_url_status text not null default 'PENDING_RESEARCH' check (application_url_status in ('VERIFIED', 'OFFLINE_ONLY', 'NOT_FOUND_AFTER_RESEARCH', 'NEEDS_MANUAL_REVIEW', 'PENDING_RESEARCH')),
  verification_note text,
  active boolean not null default true,
  extra_rule_label text,
  extra_rule_req text,
  extra_rule_note text,
  extra_rule_key text check (extra_rule_key is null or extra_rule_key in ('hasCategoryCertificate', 'hasLandholdingRecord', 'hasBusinessPlan')),
  search_tsv tsvector,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Non-destructive additive columns for any pre-existing schemes table
alter table public.schemes add column if not exists slug text;
alter table public.schemes add column if not exists ministry text;
alter table public.schemes add column if not exists raw_category text;
alter table public.schemes add column if not exists beneficiary_type text;
alter table public.schemes add column if not exists beneficiary_groups text[] not null default '{}';
alter table public.schemes add column if not exists level text;
alter table public.schemes add column if not exists application_mode text;
alter table public.schemes add column if not exists benefits text;
alter table public.schemes add column if not exists eligibility_text text;
alter table public.schemes add column if not exists eligibility_general text;
alter table public.schemes add column if not exists exclusions text;
alter table public.schemes add column if not exists faqs jsonb not null default '[]'::jsonb;
alter table public.schemes add column if not exists documents_required text;
alter table public.schemes add column if not exists application_process text;
alter table public.schemes add column if not exists official_url text;
alter table public.schemes add column if not exists application_url text;
alter table public.schemes add column if not exists guideline_url text;
alter table public.schemes add column if not exists myscheme_url text;
alter table public.schemes add column if not exists source_url text;
alter table public.schemes add column if not exists source_type text not null default 'dataset';
alter table public.schemes add column if not exists eligibility_gender text;
alter table public.schemes add column if not exists eligibility_caste text[] not null default '{}';
alter table public.schemes add column if not exists eligibility_residence text;
alter table public.schemes add column if not exists eligibility_states text[] not null default '{}';
alter table public.schemes add column if not exists eligibility_disability boolean not null default false;
alter table public.schemes add column if not exists eligibility_bpl boolean not null default false;
alter table public.schemes add column if not exists gender_restriction text;
alter table public.schemes add column if not exists requires_disability boolean not null default false;
alter table public.schemes add column if not exists requires_ews boolean not null default false;
alter table public.schemes add column if not exists allowed_social_categories text[] not null default '{}';
alter table public.schemes add column if not exists has_structured_rules boolean not null default false;
alter table public.schemes add column if not exists has_structured_age boolean not null default false;
alter table public.schemes add column if not exists has_structured_income boolean not null default false;
alter table public.schemes add column if not exists has_structured_state boolean not null default false;
alter table public.schemes add column if not exists has_structured_gender boolean not null default false;
alter table public.schemes add column if not exists has_structured_caste boolean not null default false;
alter table public.schemes add column if not exists has_structured_residence boolean not null default false;
alter table public.schemes add column if not exists has_structured_disability boolean not null default false;
alter table public.schemes add column if not exists has_structured_bpl boolean not null default false;
alter table public.schemes add column if not exists review_flags text[] not null default '{}';
alter table public.schemes add column if not exists scraped_at text;
alter table public.schemes add column if not exists is_selected_200 boolean not null default false;
alter table public.schemes add column if not exists official_url_status text not null default 'PENDING_RESEARCH';
alter table public.schemes add column if not exists application_url_status text not null default 'PENDING_RESEARCH';
alter table public.schemes add column if not exists verification_note text;
alter table public.schemes add column if not exists extra_rule_key text;
alter table public.schemes add column if not exists search_tsv tsvector;

-- Safe URL protocol & verification status constraints (allow NULL or http(s):// only)
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'chk_schemes_official_url_http'
  ) then
    alter table public.schemes
      add constraint chk_schemes_official_url_http
      check (official_url is null or official_url = '' or official_url ~* '^https?://');
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'chk_schemes_application_url_http'
  ) then
    alter table public.schemes
      add constraint chk_schemes_application_url_http
      check (application_url is null or application_url = '' or application_url ~* '^https?://');
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'chk_schemes_guideline_url_http'
  ) then
    alter table public.schemes
      add constraint chk_schemes_guideline_url_http
      check (guideline_url is null or guideline_url = '' or guideline_url ~* '^https?://');
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'chk_schemes_official_url_status'
  ) then
    alter table public.schemes
      add constraint chk_schemes_official_url_status
      check (official_url_status in ('VERIFIED', 'OFFLINE_ONLY', 'NOT_FOUND_AFTER_RESEARCH', 'NEEDS_MANUAL_REVIEW', 'PENDING_RESEARCH'));
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'chk_schemes_application_url_status'
  ) then
    alter table public.schemes
      add constraint chk_schemes_application_url_status
      check (application_url_status in ('VERIFIED', 'OFFLINE_ONLY', 'NOT_FOUND_AFTER_RESEARCH', 'NEEDS_MANUAL_REVIEW', 'PENDING_RESEARCH'));
  end if;
end $$;

update public.schemes set slug = id where slug is null;

-- Performance & Deduplication Indexes
create unique index if not exists idx_schemes_slug_unique on public.schemes(slug) where slug is not null;
create index if not exists idx_schemes_category on public.schemes(category);
create index if not exists idx_schemes_ministry on public.schemes(ministry);
create index if not exists idx_schemes_state on public.schemes(state);
create index if not exists idx_schemes_level on public.schemes(level);
create index if not exists idx_schemes_verification_status on public.schemes(verification_status);
create index if not exists idx_schemes_selected_200 on public.schemes(is_selected_200) where is_selected_200 = true;
create index if not exists idx_schemes_official_url_status on public.schemes(official_url_status);
create index if not exists idx_schemes_application_url_status on public.schemes(application_url_status);
create index if not exists idx_schemes_active on public.schemes(active);
create index if not exists idx_schemes_source_type on public.schemes(source_type);
create index if not exists idx_schemes_groups on public.schemes using gin(beneficiary_groups);
create index if not exists idx_schemes_tags on public.schemes using gin(tags);
create index if not exists idx_schemes_search_tsv on public.schemes using gin(search_tsv);
create index if not exists idx_schemes_name_trgm on public.schemes using gin(name gin_trgm_ops);

-- Full-text search trigger
create or replace function public.schemes_update_search_tsv()
returns trigger
language plpgsql
as $$
begin
  new.search_tsv :=
    setweight(to_tsvector('english', coalesce(new.name, '') || ' ' || coalesce(new.short_name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(array_to_string(new.tags, ' '), '') || ' ' || coalesce(new.category, '') || ' ' || coalesce(new.ministry, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(new.description, '') || ' ' || coalesce(new.eligibility_text, '')), 'C') ||
    setweight(to_tsvector('english', coalesce(new.benefit_summary, '') || ' ' || coalesce(new.department, '') || ' ' || coalesce(new.beneficiary_type, '')), 'D');
  return new;
end;
$$;

drop trigger if exists trg_schemes_search_tsv on public.schemes;
create trigger trg_schemes_search_tsv
  before insert or update on public.schemes
  for each row execute function public.schemes_update_search_tsv();

update public.schemes
set search_tsv =
  setweight(to_tsvector('english', coalesce(name, '') || ' ' || coalesce(short_name, '')), 'A') ||
  setweight(to_tsvector('english', coalesce(array_to_string(tags, ' '), '') || ' ' || coalesce(category, '') || ' ' || coalesce(ministry, '')), 'B') ||
  setweight(to_tsvector('english', coalesce(description, '') || ' ' || coalesce(eligibility_text, '')), 'C') ||
  setweight(to_tsvector('english', coalesce(benefit_summary, '') || ' ' || coalesce(department, '') || ' ' || coalesce(beneficiary_type, '')), 'D')
where search_tsv is null;

drop trigger if exists trg_schemes_updated_at on public.schemes;
create trigger trg_schemes_updated_at
  before update on public.schemes
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. Citizen Workspace Tables
-- -----------------------------------------------------------------------------
create table if not exists public.saved_schemes (
  user_id uuid not null references auth.users(id) on delete cascade,
  scheme_id text not null references public.schemes(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, scheme_id)
);

create table if not exists public.document_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  doc_id text not null,
  ready boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, doc_id)
);

drop trigger if exists trg_document_progress_updated_at on public.document_progress;
create trigger trg_document_progress_updated_at
  before update on public.document_progress
  for each row execute function public.set_updated_at();

create table if not exists public.eligibility_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  scheme_id text not null references public.schemes(id) on delete cascade,
  scheme_name text not null,
  status text not null check (status in ('eligible', 'potential', 'not-eligible', 'info', 'not-met')),
  matched_count integer not null default 0,
  total_rules integer not null default 0,
  checked_at timestamptz not null default now()
);

create index if not exists idx_elig_history_user on public.eligibility_history(user_id, checked_at desc);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('eligibility', 'save', 'document', 'profile', 'scheme')),
  description text not null,
  highlight text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_activity_logs_user on public.activity_logs(user_id, created_at desc);

-- -----------------------------------------------------------------------------
-- 5. Least-Privilege Grants & Row Level Security (RLS) Policies
-- -----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

revoke all on public.schemes from anon;
grant select on public.schemes to anon;
grant select, insert, update, delete on public.schemes to authenticated;

revoke all on public.profiles from anon;
grant select, insert, update on public.profiles to authenticated;

revoke all on public.saved_schemes, public.document_progress, public.eligibility_history, public.activity_logs from anon;
grant select, insert, update, delete on public.saved_schemes, public.document_progress, public.eligibility_history, public.activity_logs to authenticated;

alter table public.profiles enable row level security;
alter table public.schemes enable row level security;
alter table public.saved_schemes enable row level security;
alter table public.document_progress enable row level security;
alter table public.eligibility_history enable row level security;
alter table public.activity_logs enable row level security;

-- Profiles: users read/update only their own row; cannot insert with role='admin'
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin(auth.uid()));

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id and role = 'citizen');

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Schemes: public READ of active schemes; ADMIN-ONLY INSERT/UPDATE/DELETE
drop policy if exists "Public can view active schemes" on public.schemes;
create policy "Public can view active schemes"
  on public.schemes for select
  using (active = true or public.is_admin(auth.uid()));

drop policy if exists "Admins can insert schemes" on public.schemes;
create policy "Admins can insert schemes"
  on public.schemes for insert
  with check (public.is_admin(auth.uid()));

drop policy if exists "Admins can update schemes" on public.schemes;
create policy "Admins can update schemes"
  on public.schemes for update
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

drop policy if exists "Admins can delete schemes" on public.schemes;
create policy "Admins can delete schemes"
  on public.schemes for delete
  using (public.is_admin(auth.uid()));

-- Citizen Workspace: strictly scoped to auth.uid() = user_id
drop policy if exists "Users manage own saved schemes" on public.saved_schemes;
create policy "Users manage own saved schemes"
  on public.saved_schemes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage own document progress" on public.document_progress;
create policy "Users manage own document progress"
  on public.document_progress for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage own eligibility history" on public.eligibility_history;
create policy "Users manage own eligibility history"
  on public.eligibility_history for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage own activity logs" on public.activity_logs;
create policy "Users manage own activity logs"
  on public.activity_logs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Notify PostgREST to reload its schema cache immediately
notify pgrst, 'reload schema';

-- =============================================================================
-- Optional: Promote your own registered user to Admin (run AFTER signing up):
--   update public.profiles
--   set role = 'admin'
--   where email = 'YOUR_ADMIN_EMAIL@example.com';
-- =============================================================================
