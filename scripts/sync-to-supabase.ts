import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import type { Scheme } from '../src/types.ts';
import { mapClientSchemeToDbRow, isPdfOrDocumentUrl, isBlockedDirectoryUrl } from '../server/mappers.ts';

const SCHEMES_JSON_PATH = path.resolve(process.cwd(), 'data/schemes.json');
const BATCH_SIZE = 200;

function printUsage() {
  console.log(`
SchemeSaathi -> Supabase Dataset Sync

Usage:
  npx tsx scripts/sync-to-supabase.ts [--dry-run] [--selected-200] [--verified-only] [--limit=N]

Environment variables required for live sync (server-side only):
  SUPABASE_URL=https://zqgkctvlwsuqjlesqwbm.supabase.co
  SUPABASE_SERVICE_ROLE_KEY=<your-secret-service-role-key>

Safety guarantees:
  - Never deletes existing rows from public.schemes.
  - Upserts by primary key 'id' (no duplicate scheme records).
  - Never marks unverified URLs as 'Verified'.
  - Never stores myScheme directory URLs in official_url or application_url.
  - Never stores PDF/document links in application_url (moved to guideline_url).
`);
}

function parseLimit(args: string[]): number | null {
  const flag = args.find((a) => a.startsWith('--limit='));
  if (!flag) return null;
  const n = Number(flag.split('=')[1]);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : null;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    printUsage();
    return;
  }

  const dryRun = args.includes('--dry-run');
  const selected200Only = args.includes('--selected-200');
  const verifiedOnly = args.includes('--verified-only');
  const limit = parseLimit(args);

  if (!fs.existsSync(SCHEMES_JSON_PATH)) {
    throw new Error(`Dataset file not found: ${SCHEMES_JSON_PATH}`);
  }

  const rawSchemes = JSON.parse(fs.readFileSync(SCHEMES_JSON_PATH, 'utf-8')) as Scheme[];
  let filteredSchemes = rawSchemes;
  if (selected200Only) {
    filteredSchemes = filteredSchemes.filter((s) => Boolean(s.isSelected200));
  }
  if (verifiedOnly) {
    filteredSchemes = filteredSchemes.filter(
      (s) => s.officialUrlStatus === 'VERIFIED' || s.applicationUrlStatus === 'VERIFIED',
    );
  }
  const sourceList = limit ? filteredSchemes.slice(0, limit) : filteredSchemes;

  // Deduplicate conservatively by slug / id
  const deduped = new Map<string, Record<string, unknown>>();
  let duplicateCount = 0;
  let officialUrlCount = 0;
  let applicationUrlCount = 0;
  let guidelineUrlCount = 0;
  let verifiedCount = 0;
  let verifiedOfficialStatusCount = 0;
  let verifiedApplicationStatusCount = 0;
  let manualReviewCount = 0;
  let offlineOnlyCount = 0;
  let notFoundCount = 0;
  let blockedMySchemeOfficial = 0;
  let movedPdfCount = 0;

  for (const scheme of sourceList) {
    const key = String(scheme.slug || scheme.id || '').trim().toLowerCase();
    if (!key) continue;
    if (deduped.has(key)) {
      duplicateCount++;
      continue;
    }

    const row = mapClientSchemeToDbRow(scheme as unknown as Record<string, unknown>);

    if (scheme.officialPortalUrl && isBlockedDirectoryUrl(scheme.officialPortalUrl)) {
      blockedMySchemeOfficial++;
    }
    if (scheme.applyUrl && isPdfOrDocumentUrl(scheme.applyUrl)) {
      movedPdfCount++;
    }
    if (row.official_url) officialUrlCount++;
    if (row.application_url) applicationUrlCount++;
    if (row.guideline_url) guidelineUrlCount++;
    if (row.verification_status === 'Verified') verifiedCount++;
    if (row.official_url_status === 'VERIFIED') verifiedOfficialStatusCount++;
    if (row.application_url_status === 'VERIFIED') verifiedApplicationStatusCount++;
    if (
      row.official_url_status === 'NEEDS_MANUAL_REVIEW' ||
      row.application_url_status === 'NEEDS_MANUAL_REVIEW'
    ) {
      manualReviewCount++;
    }
    if (row.official_url_status === 'OFFLINE_ONLY' || row.application_url_status === 'OFFLINE_ONLY') {
      offlineOnlyCount++;
    }
    if (
      row.official_url_status === 'NOT_FOUND_AFTER_RESEARCH' ||
      row.application_url_status === 'NOT_FOUND_AFTER_RESEARCH'
    ) {
      notFoundCount++;
    }

    deduped.set(key, row);
  }

  const rows = Array.from(deduped.values());

  console.log('=== SchemeSaathi Dataset Sync Summary ===');
  console.log(`Mode                         : ${verifiedOnly ? 'verified-only' : selected200Only ? 'selected-200' : 'full-catalog'}`);
  console.log(`Source records read          : ${sourceList.length}`);
  console.log(`Unique records prepared      : ${rows.length}`);
  console.log(`Duplicates skipped           : ${duplicateCount}`);
  console.log(`Verified official_url count  : ${officialUrlCount} (status VERIFIED: ${verifiedOfficialStatusCount}, myScheme excluded: ${blockedMySchemeOfficial})`);
  console.log(`Direct application_url count : ${applicationUrlCount} (status VERIFIED: ${verifiedApplicationStatusCount}, PDF/docs moved: ${movedPdfCount})`);
  console.log(`Offline-only schemes         : ${offlineOnlyCount}`);
  console.log(`Not found after research     : ${notFoundCount}`);
  console.log(`Manual review required       : ${manualReviewCount}`);
  console.log(`Guideline PDF URLs preserved : ${guidelineUrlCount}`);
  console.log(`Verification status Verified : ${verifiedCount} (unverified rows kept 'Pending')`);

  if (dryRun) {
    console.log('\nDry run complete. No data was written to Supabase.');
    return;
  }

  const supabaseUrl = (process.env.SUPABASE_URL || '').trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  if (!supabaseUrl || !serviceKey) {
    console.error('\nERROR: Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.');
    console.error('Set both in your environment (never commit or expose the service-role key to the frontend).');
    console.error('Run with --dry-run to validate records offline.');
    process.exitCode = 1;
    return;
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Verify table exists before writing (avoid head: true which can succeed when table is missing)
  const { error: probeError } = await supabase.from('schemes').select('id', { count: 'exact' }).limit(1);
  if (probeError) {
    throw new Error(
      `Cannot access public.schemes (${probeError.code || 'ERR'}: ${probeError.message}). Run supabase/migrations/001_schemesaathi_integration.sql in Supabase SQL Editor first.`,
    );
  }

  let synced = 0;
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const chunk = rows.slice(i, i + BATCH_SIZE);
    const { error } = await supabase.from('schemes').upsert(chunk, {
      onConflict: 'id',
      ignoreDuplicates: false,
    });
    if (error) {
      throw new Error(`Batch ${Math.floor(i / BATCH_SIZE) + 1} failed: ${error.message}`);
    }
    synced += chunk.length;
    console.log(`Synced ${synced} / ${rows.length} schemes...`);
  }

  console.log(`\nSync complete: ${synced} unique scheme(s) safely upserted into public.schemes.`);
}

main().catch((err) => {
  console.error('Sync failed:', err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
