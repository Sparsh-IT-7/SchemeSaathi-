import fs from 'node:fs';
import path from 'node:path';
import { parse as parseCsv } from 'csv-parse/sync';
import type { DatasetMeta, Scheme, UrlVerificationStatus } from '../src/types.ts';
import { isBlockedDirectoryHost, isDocumentFileUrl, isSafeExternalUrl } from '../src/utils/schemeLinks.ts';

const CHECKPOINT_CSV_PATH = path.resolve(
  process.cwd(),
  'public/assets/aistudio/SchemeSaathi_Selected_200_Checkpoint_a3112eda.csv',
);
const SCHEMES_JSON_PATH = path.resolve(process.cwd(), 'data/schemes.json');
const META_JSON_PATH = path.resolve(process.cwd(), 'data/schemes-meta.json');

interface CheckpointRow {
  slug: string;
  name: string;
  state: string;
  official_url_status: string;
  official_url: string;
  application_url_status: string;
  application_url: string;
  verification_note: string;
}

const VALID_URL_STATUSES = new Set<UrlVerificationStatus>([
  'VERIFIED',
  'OFFLINE_ONLY',
  'NOT_FOUND_AFTER_RESEARCH',
  'NEEDS_MANUAL_REVIEW',
  'PENDING_RESEARCH',
]);

function normalizeUrlStatus(raw: string | undefined): UrlVerificationStatus {
  const upper = (raw || '').trim().toUpperCase() as UrlVerificationStatus;
  if (VALID_URL_STATUSES.has(upper)) return upper;
  return 'PENDING_RESEARCH';
}

function validateVerifiedUrl(raw: string, status: UrlVerificationStatus, options: { allowDocs: boolean }): string | null {
  if (status !== 'VERIFIED') return null;
  const trimmed = raw.trim();
  if (!trimmed || !isSafeExternalUrl(trimmed) || isBlockedDirectoryHost(trimmed)) {
    return null;
  }
  if (!options.allowDocs && isDocumentFileUrl(trimmed)) {
    return null;
  }
  return trimmed;
}

function extractDomain(url: string | null): string {
  if (!url) return '';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

export function integrateVerified200() {
  if (!fs.existsSync(CHECKPOINT_CSV_PATH)) {
    throw new Error(`Checkpoint CSV not found: ${CHECKPOINT_CSV_PATH}`);
  }
  if (!fs.existsSync(SCHEMES_JSON_PATH) || !fs.existsSync(META_JSON_PATH)) {
    throw new Error('Existing data/schemes.json or data/schemes-meta.json not found.');
  }

  const csvRaw = fs.readFileSync(CHECKPOINT_CSV_PATH, 'utf-8');
  const csvRows = parseCsv(csvRaw, {
    columns: true,
    skip_empty_lines: true,
    bom: true,
    trim: true,
  }) as CheckpointRow[];

  const checkpointBySlug = new Map<string, CheckpointRow>();
  for (const row of csvRows) {
    const key = (row.slug || '').trim().toLowerCase();
    if (!key) continue;
    if (checkpointBySlug.has(key)) {
      throw new Error(`Duplicate slug in checkpoint CSV: ${key}`);
    }
    checkpointBySlug.set(key, row);
  }

  const schemes = JSON.parse(fs.readFileSync(SCHEMES_JSON_PATH, 'utf-8')) as Scheme[];
  const meta = JSON.parse(fs.readFileSync(META_JSON_PATH, 'utf-8')) as DatasetMeta;

  let matched200 = 0;
  let verifiedOfficialCount = 0;
  let verifiedApplicationCount = 0;
  let verifiedBothCount = 0;
  let officialOnlyVerifiedCount = 0;
  let applicationOnlyVerifiedCount = 0;
  let offlineOnlyCount = 0;
  let notFoundCount = 0;
  let manualReviewSchemesCount = 0;
  let pendingResearchCount = 0;

  const matchedSlugs = new Set<string>();

  const updatedSchemes = schemes.map((scheme) => {
    const slugKey = String(scheme.slug || scheme.id || '').trim().toLowerCase();
    const idKey = String(scheme.id || '').trim().toLowerCase();
    const cp = checkpointBySlug.get(slugKey) || checkpointBySlug.get(idKey);

    // Preserve any existing PDF/guideline URL separately if legacy applyUrl was a document
    const existingGuideline =
      scheme.guidelineUrl && isSafeExternalUrl(scheme.guidelineUrl) && !isBlockedDirectoryHost(scheme.guidelineUrl)
        ? scheme.guidelineUrl.trim()
        : scheme.applyUrl && isSafeExternalUrl(scheme.applyUrl) && !isBlockedDirectoryHost(scheme.applyUrl) && isDocumentFileUrl(scheme.applyUrl)
          ? scheme.applyUrl.trim()
          : null;

    if (!cp) {
      return {
        ...scheme,
        officialUrl: null,
        applicationUrl: null,
        guidelineUrl: existingGuideline,
        officialPortalUrl:
          scheme.officialPortalUrl && !isBlockedDirectoryHost(scheme.officialPortalUrl)
            ? scheme.officialPortalUrl
            : '',
        officialDomain:
          scheme.officialDomain && !/myscheme\.gov\.in/i.test(scheme.officialDomain)
            ? scheme.officialDomain
            : '',
        applyUrl: undefined,
        verificationStatus: 'Pending' as const,
        isSelected200: false,
        officialUrlStatus: 'PENDING_RESEARCH' as const,
        applicationUrlStatus: 'PENDING_RESEARCH' as const,
        verificationNote: null,
      };
    }

    matched200++;
    matchedSlugs.add((cp.slug || '').trim().toLowerCase());

    const officialStatus = normalizeUrlStatus(cp.official_url_status);
    const appStatus = normalizeUrlStatus(cp.application_url_status);
    const note = (cp.verification_note || '').trim() || null;

    const officialUrl = validateVerifiedUrl(cp.official_url || '', officialStatus, { allowDocs: true });
    const applicationUrl = validateVerifiedUrl(cp.application_url || '', appStatus, { allowDocs: false });

    // Integrity guard: if status was marked VERIFIED in CSV but URL failed safety/PDF/myScheme checks, warn explicitly
    if (officialStatus === 'VERIFIED' && !officialUrl) {
      throw new Error(`CSV row "${cp.slug}" has official_url_status=VERIFIED but invalid/blocked URL "${cp.official_url}"`);
    }
    if (appStatus === 'VERIFIED' && !applicationUrl) {
      throw new Error(`CSV row "${cp.slug}" has application_url_status=VERIFIED but invalid/PDF/blocked URL "${cp.application_url}"`);
    }

    if (officialStatus === 'VERIFIED') verifiedOfficialCount++;
    if (appStatus === 'VERIFIED') verifiedApplicationCount++;
    if (officialStatus === 'VERIFIED' && appStatus === 'VERIFIED') verifiedBothCount++;
    if (officialStatus === 'VERIFIED' && appStatus !== 'VERIFIED') officialOnlyVerifiedCount++;
    if (officialStatus !== 'VERIFIED' && appStatus === 'VERIFIED') applicationOnlyVerifiedCount++;
    if (officialStatus === 'OFFLINE_ONLY' || appStatus === 'OFFLINE_ONLY') offlineOnlyCount++;
    if (officialStatus === 'NOT_FOUND_AFTER_RESEARCH' || appStatus === 'NOT_FOUND_AFTER_RESEARCH') notFoundCount++;
    if (officialStatus === 'NEEDS_MANUAL_REVIEW' || appStatus === 'NEEDS_MANUAL_REVIEW') manualReviewSchemesCount++;
    if (officialStatus === 'PENDING_RESEARCH' && appStatus === 'PENDING_RESEARCH') pendingResearchCount++;

    const officialDomain = extractDomain(officialUrl);
    const isResearched =
      officialStatus !== 'PENDING_RESEARCH' || appStatus !== 'PENDING_RESEARCH';

    return {
      ...scheme,
      officialUrl,
      applicationUrl,
      guidelineUrl: existingGuideline,
      officialPortalUrl: officialUrl ?? '',
      officialDomain,
      applyUrl: applicationUrl ?? undefined,
      verificationStatus: officialStatus === 'VERIFIED' ? ('Verified' as const) : ('Pending' as const),
      verifiedDate: isResearched ? '25 Dec 2026' : scheme.verifiedDate,
      isSelected200: true,
      officialUrlStatus: officialStatus,
      applicationUrlStatus: appStatus,
      verificationNote: note,
    };
  });

  const unmatchedCsvSlugs = [...checkpointBySlug.keys()].filter((slug) => !matchedSlugs.has(slug));
  if (unmatchedCsvSlugs.length > 0) {
    throw new Error(`Unmatched slugs from checkpoint CSV: ${unmatchedCsvSlugs.join(', ')}`);
  }

  const updatedMeta: DatasetMeta = {
    ...meta,
    withOfficialUrlCount: verifiedOfficialCount,
    withApplyUrlCount: verifiedApplicationCount,
    selected200Count: matched200,
    verifiedOfficialCount,
    verifiedApplicationCount,
    offlineOnlyCount,
    manualReviewCount: manualReviewSchemesCount,
    pendingResearchCount,
  };

  fs.writeFileSync(SCHEMES_JSON_PATH, `${JSON.stringify(updatedSchemes, null, 2)}\n`, 'utf-8');
  fs.writeFileSync(META_JSON_PATH, `${JSON.stringify(updatedMeta, null, 2)}\n`, 'utf-8');

  console.log('=== SchemeSaathi 200-Checkpoint Merge Summary ===');
  console.log(`Total dataset records preserved      : ${updatedSchemes.length}`);
  console.log(`Selected 200 checkpoint rows matched : ${matched200}`);
  console.log(`Verified Official Info URLs          : ${verifiedOfficialCount}`);
  console.log(`Verified Direct Application Portals  : ${verifiedApplicationCount}`);
  console.log(`  - Both Official + Apply verified   : ${verifiedBothCount}`);
  console.log(`  - Official verified only           : ${officialOnlyVerifiedCount}`);
  console.log(`  - Application portal verified only : ${applicationOnlyVerifiedCount}`);
  console.log(`Confirmed OFFLINE_ONLY               : ${offlineOnlyCount}`);
  console.log(`Confirmed NOT_FOUND_AFTER_RESEARCH   : ${notFoundCount}`);
  console.log(`Schemes requiring manual review      : ${manualReviewSchemesCount}`);
  console.log(`Pending research (of 200 selected)   : ${pendingResearchCount}`);

  return {
    updatedSchemes,
    updatedMeta,
    summary: {
      total: updatedSchemes.length,
      matched200,
      verifiedOfficialCount,
      verifiedApplicationCount,
      verifiedBothCount,
      officialOnlyVerifiedCount,
      applicationOnlyVerifiedCount,
      offlineOnlyCount,
      notFoundCount,
      manualReviewSchemesCount,
      pendingResearchCount,
    },
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  integrateVerified200();
}
