-- =============================================================================
-- SchemeSaathi Multilingual Translation Storage (Non-Destructive Additive Migration)
-- Stores dynamic Hindi (hi) and Marathi (mr) translations alongside source hashes
-- without ever mutating original English scheme records in public.schemes.
-- =============================================================================

create table if not exists public.scheme_translations (
  id uuid primary key default gen_random_uuid(),
  scheme_id text not null references public.schemes(id) on delete cascade,
  language text not null check (language in ('hi', 'mr')),
  tier text not null default 'full' check (tier in ('summary', 'full')),
  source_hash text not null,
  translated_fields jsonb not null default '{}'::jsonb,
  model text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_scheme_translations_scheme_lang_tier unique (scheme_id, language, tier)
);

create index if not exists idx_scheme_translations_lookup
  on public.scheme_translations (scheme_id, language, tier, source_hash);

drop trigger if exists trg_scheme_translations_updated_at on public.scheme_translations;
create trigger trg_scheme_translations_updated_at
  before update on public.scheme_translations
  for each row execute function public.set_updated_at();

grant select on public.scheme_translations to anon, authenticated;
grant insert, update, delete on public.scheme_translations to authenticated;

alter table public.scheme_translations enable row level security;

drop policy if exists "Public can read scheme translations" on public.scheme_translations;
create policy "Public can read scheme translations"
  on public.scheme_translations for select
  using (true);

drop policy if exists "Admins can write scheme translations" on public.scheme_translations;
create policy "Admins can write scheme translations"
  on public.scheme_translations for insert
  with check (public.is_admin(auth.uid()));

drop policy if exists "Admins can update scheme translations" on public.scheme_translations;
create policy "Admins can update scheme translations"
  on public.scheme_translations for update
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

drop policy if exists "Admins can delete scheme translations" on public.scheme_translations;
create policy "Admins can delete scheme translations"
  on public.scheme_translations for delete
  using (public.is_admin(auth.uid()));

notify pgrst, 'reload schema';
