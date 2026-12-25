import fs from 'node:fs';
import path from 'node:path';
import type { Scheme } from '../src/types.ts';
import { mapClientSchemeToDbRow } from '../server/mappers.ts';

const SCHEMES_JSON_PATH = path.resolve(process.cwd(), 'data/schemes.json');
const OUT_SQL_PATH = path.resolve(process.cwd(), 'supabase/migrations/003_upsert_selected_200_checkpoint.sql');

const COLUMNS: Array<{ name: string; type: 'text' | 'int' | 'bigint' | 'bool' | 'text_arr' | 'jsonb' }> = [
  { name: 'id', type: 'text' },
  { name: 'slug', type: 'text' },
  { name: 'name', type: 'text' },
  { name: 'short_name', type: 'text' },
  { name: 'description', type: 'text' },
  { name: 'ministry', type: 'text' },
  { name: 'department', type: 'text' },
  { name: 'state', type: 'text' },
  { name: 'category', type: 'text' },
  { name: 'raw_category', type: 'text' },
  { name: 'beneficiary_type', type: 'text' },
  { name: 'beneficiary_groups', type: 'text_arr' },
  { name: 'level', type: 'text' },
  { name: 'application_mode', type: 'text' },
  { name: 'benefits', type: 'text' },
  { name: 'benefit_summary', type: 'text' },
  { name: 'benefit_cards', type: 'jsonb' },
  { name: 'overview', type: 'text' },
  { name: 'objectives', type: 'text_arr' },
  { name: 'scheme_type', type: 'text' },
  { name: 'eligibility_text', type: 'text' },
  { name: 'eligibility_general', type: 'text' },
  { name: 'eligibility_bullets', type: 'text_arr' },
  { name: 'criteria_highlights', type: 'text_arr' },
  { name: 'exclusions', type: 'text' },
  { name: 'faqs', type: 'jsonb' },
  { name: 'documents_required', type: 'text' },
  { name: 'documents', type: 'jsonb' },
  { name: 'application_process', type: 'text' },
  { name: 'application_steps', type: 'text_arr' },
  { name: 'deadline', type: 'text' },
  { name: 'important_conditions', type: 'text' },
  { name: 'official_url', type: 'text' },
  { name: 'application_url', type: 'text' },
  { name: 'guideline_url', type: 'text' },
  { name: 'official_portal_url', type: 'text' },
  { name: 'official_domain', type: 'text' },
  { name: 'myscheme_url', type: 'text' },
  { name: 'source_url', type: 'text' },
  { name: 'source_type', type: 'text' },
  { name: 'age_group', type: 'text' },
  { name: 'age_min', type: 'int' },
  { name: 'age_max', type: 'int' },
  { name: 'occupation', type: 'text' },
  { name: 'allowed_occupations', type: 'text_arr' },
  { name: 'gender_restriction', type: 'text' },
  { name: 'eligibility_gender', type: 'text' },
  { name: 'eligibility_caste', type: 'text_arr' },
  { name: 'eligibility_residence', type: 'text' },
  { name: 'eligibility_states', type: 'text_arr' },
  { name: 'eligibility_disability', type: 'bool' },
  { name: 'eligibility_bpl', type: 'bool' },
  { name: 'requires_disability', type: 'bool' },
  { name: 'requires_ews', type: 'bool' },
  { name: 'allowed_social_categories', type: 'text_arr' },
  { name: 'income_filter', type: 'text' },
  { name: 'income_max', type: 'bigint' },
  { name: 'education_filter', type: 'text' },
  { name: 'education_requirement_text', type: 'text' },
  { name: 'has_structured_rules', type: 'bool' },
  { name: 'has_structured_age', type: 'bool' },
  { name: 'has_structured_income', type: 'bool' },
  { name: 'has_structured_state', type: 'bool' },
  { name: 'has_structured_gender', type: 'bool' },
  { name: 'has_structured_caste', type: 'bool' },
  { name: 'has_structured_residence', type: 'bool' },
  { name: 'has_structured_disability', type: 'bool' },
  { name: 'has_structured_bpl', type: 'bool' },
  { name: 'review_flags', type: 'text_arr' },
  { name: 'scraped_at', type: 'text' },
  { name: 'tags', type: 'text_arr' },
  { name: 'verified_date', type: 'text' },
  { name: 'verification_status', type: 'text' },
  { name: 'is_selected_200', type: 'bool' },
  { name: 'official_url_status', type: 'text' },
  { name: 'application_url_status', type: 'text' },
  { name: 'verification_note', type: 'text' },
  { name: 'active', type: 'bool' },
  { name: 'extra_rule_label', type: 'text' },
  { name: 'extra_rule_req', type: 'text' },
  { name: 'extra_rule_note', type: 'text' },
  { name: 'extra_rule_key', type: 'text' },
];

function escapeSqlText(val: string): string {
  // Replace NUL bytes and standard-escape single quotes (PostgreSQL standard_conforming_strings = on)
  return `'${val.replace(/\u0000/g, '').replace(/'/g, "''")}'`;
}

function formatSqlValue(value: unknown, type: 'text' | 'int' | 'bigint' | 'bool' | 'text_arr' | 'jsonb'): string {
  if (value === null || value === undefined) {
    if (type === 'text_arr') return `'{}'::text[]`;
    if (type === 'jsonb') return `'[]'::jsonb`;
    return 'NULL';
  }
  switch (type) {
    case 'text':
      return escapeSqlText(String(value));
    case 'int':
    case 'bigint': {
      const n = Number(value);
      return Number.isFinite(n) ? String(Math.trunc(n)) : 'NULL';
    }
    case 'bool':
      return value ? 'true' : 'false';
    case 'text_arr': {
      const arr = Array.isArray(value) ? value.map((item) => String(item)) : [];
      if (arr.length === 0) return `'{}'::text[]`;
      return `ARRAY[${arr.map((item) => escapeSqlText(item)).join(', ')}]::text[]`;
    }
    case 'jsonb': {
      const serialized = JSON.stringify(value ?? []);
      return `${escapeSqlText(serialized)}::jsonb`;
    }
  }
}

function main() {
  if (!fs.existsSync(SCHEMES_JSON_PATH)) {
    throw new Error(`Dataset file not found: ${SCHEMES_JSON_PATH}`);
  }
  const allSchemes = JSON.parse(fs.readFileSync(SCHEMES_JSON_PATH, 'utf-8')) as Scheme[];
  const selected = allSchemes.filter((s) => Boolean(s.isSelected200));

  const seen = new Set<string>();
  const rows: Record<string, unknown>[] = [];
  for (const s of selected) {
    const row = mapClientSchemeToDbRow(s as unknown as Record<string, unknown>);
    const id = String(row.id || '');
    if (!id || seen.has(id)) continue;
    seen.add(id);
    rows.push(row);
  }

  // Sort verified-URL schemes first so the highest-priority records lead
  rows.sort((a, b) => {
    const aScore = (a.official_url_status === 'VERIFIED' ? 2 : 0) + (a.application_url_status === 'VERIFIED' ? 2 : 0);
    const bScore = (b.official_url_status === 'VERIFIED' ? 2 : 0) + (b.application_url_status === 'VERIFIED' ? 2 : 0);
    if (bScore !== aScore) return bScore - aScore;
    return String(a.id).localeCompare(String(b.id));
  });

  const colNames = COLUMNS.map((c) => c.name);
  const updateAssignments = colNames
    .filter((name) => name !== 'id')
    .map((name) => `  ${name} = EXCLUDED.${name}`)
    .join(',\n');

  const lines: string[] = [
    '-- =============================================================================',
    '-- SchemeSaathi: Idempotent Upsert for 200 Selected Checkpoint Schemes',
    '-- Target Project ID: zqgkctvlwsuqjlesqwbm',
    '-- Prerequisites: Run supabase/migrations/001_schemesaathi_integration.sql first.',
    '-- Safe to re-run: Uses ON CONFLICT (id) DO UPDATE (zero duplicates, zero deletes).',
    `-- Records included: ${rows.length} selected schemes (21 official URLs verified, 16 apply portals verified, 7 manual review, 178 pending research).`,
    '-- =============================================================================',
    '',
    'begin;',
    '',
  ];

  const BATCH = 25;
  for (let i = 0; i < rows.length; i += BATCH) {
    const chunk = rows.slice(i, i + BATCH);
    lines.push(`-- Batch ${Math.floor(i / BATCH) + 1} (${chunk.length} schemes)`);
    lines.push(`insert into public.schemes (${colNames.join(', ')})`);
    lines.push('values');
    const tuples = chunk.map((row) => {
      const vals = COLUMNS.map((col) => formatSqlValue(row[col.name], col.type));
      return `  (${vals.join(', ')})`;
    });
    lines.push(tuples.join(',\n'));
    lines.push('on conflict (id) do update set');
    lines.push(updateAssignments + ';');
    lines.push('');
  }

  lines.push('commit;');
  lines.push('');

  fs.writeFileSync(OUT_SQL_PATH, lines.join('\n'), 'utf-8');
  const sizeKb = Math.round(fs.statSync(OUT_SQL_PATH).size / 1024);
  console.log(`Generated ${OUT_SQL_PATH} with ${rows.length} selected schemes (${sizeKb} KB).`);
}

main();
