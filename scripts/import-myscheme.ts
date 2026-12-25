import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'csv-parse/sync';
import { createClient } from '@supabase/supabase-js';
import { buildSchemeInsertFromInput, deduplicateSchemeRows } from '../server/mappers.ts';

const BATCH_SIZE = 200;

function printUsage() {
  console.log(`
SchemeSaathi Scheme Dataset Importer

Usage:
  npm run import:schemes -- <path-to-csv-or-json> [--dry-run] [--source=dataset]

Environment variables (read from .env or shell):
  SUPABASE_URL
  SUPABASE_SERVICE_ROLE_KEY   (server-side only — never expose to frontend)

Options:
  --dry-run   Validate, normalize, and deduplicate records without writing to Supabase.
`);
}

function loadRecords(filePath: string): Record<string, unknown>[] {
  const absPath = path.resolve(filePath);
  if (!fs.existsSync(absPath)) {
    throw new Error(`File not found: ${absPath}`);
  }
  const raw = fs.readFileSync(absPath, 'utf-8');
  const ext = path.extname(absPath).toLowerCase();

  if (ext === '.json') {
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return parsed.filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'));
    }
    if (parsed && typeof parsed === 'object' && Array.isArray((parsed as Record<string, unknown>).schemes)) {
      return ((parsed as Record<string, unknown>).schemes as unknown[]).filter(
        (r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'),
      );
    }
    throw new Error('JSON file must be an array of scheme objects (or { "schemes": [...] }).');
  }

  if (ext === '.csv') {
    return parse(raw, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      bom: true,
      relax_quotes: true,
      relax_column_count: true,
    }) as Record<string, unknown>[];
  }

  throw new Error('Unsupported file type. Provide a .csv or .json file.');
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const forceDataset = args.includes('--source=dataset');
  const fileArg = args.find((a) => !a.startsWith('--'));

  if (!fileArg) {
    printUsage();
    process.exitCode = 1;
    return;
  }

  const records = loadRecords(fileArg);
  console.log(`Read ${records.length} raw record(s) from ${fileArg}`);

  const validRows: Record<string, unknown>[] = [];
  const errors: string[] = [];

  records.forEach((rec, idx) => {
    const result = buildSchemeInsertFromInput(rec, undefined, { forceDatasetSource: forceDataset });
    if (result.error || !result.row) {
      errors.push(`Row ${idx + 2}: ${result.error || 'Invalid record'}`);
    } else {
      validRows.push(result.row);
    }
  });

  const { uniqueRows, deduplicatedCount } = deduplicateSchemeRows(validRows);
  const centralCount = uniqueRows.filter((r) => String(r.state) === 'All India' || /central/i.test(String(r.level ?? ''))).length;
  const stateCount = uniqueRows.length - centralCount;
  const pendingCount = uniqueRows.filter((r) => r.verification_status === 'Pending').length;

  console.log('--- Validation & Deduplication Summary ---');
  console.log(`Valid unique records : ${uniqueRows.length}`);
  console.log(`Deduplicated         : ${deduplicatedCount}`);
  console.log(`Skipped (invalid)    : ${errors.length}`);
  console.log(`Central / All India  : ${centralCount}`);
  console.log(`State / UT specific  : ${stateCount}`);
  console.log(`Marked Pending       : ${pendingCount} (third-party records are never auto-verified)`);

  if (errors.length > 0) {
    console.log('\nFirst validation errors:');
    errors.slice(0, 10).forEach((e) => console.log(`  - ${e}`));
  }

  if (dryRun) {
    console.log('\nDry run complete. No data was written to Supabase.');
    return;
  }

  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!supabaseUrl || !serviceKey) {
    console.error('\nMissing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.');
    console.error('Set both variables (never commit secrets) or pass --dry-run to validate offline.');
    process.exitCode = 1;
    return;
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  let imported = 0;
  for (let i = 0; i < uniqueRows.length; i += BATCH_SIZE) {
    const chunk = uniqueRows.slice(i, i + BATCH_SIZE);
    const { error } = await supabase.from('schemes').upsert(chunk, { onConflict: 'id' });
    if (error) {
      throw new Error(`Batch ${Math.floor(i / BATCH_SIZE) + 1} failed: ${error.message}`);
    }
    imported += chunk.length;
    console.log(`Upserted ${imported} / ${uniqueRows.length} schemes...`);
  }

  console.log(`\nImport complete: ${imported} scheme(s) synced to public.schemes.`);
}

main().catch((err) => {
  console.error('Import error:', err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
