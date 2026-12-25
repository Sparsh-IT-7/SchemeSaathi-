import { Router } from 'express';
import multer from 'multer';
import { parse as parseCsv } from 'csv-parse/sync';
import {
  getLocalDatasetMeta,
  getLocalSchemeById,
  isLocalDatasetAvailable,
  matchLocalSchemesForProfile,
  queryLocalSchemes,
} from '../localDataset.ts';
import {
  buildSchemeInsertFromInput,
  deduplicateSchemeRows,
  isBlockedDirectoryUrl,
  isPdfOrDocumentUrl,
  mapSchemeRowToClient,
} from '../mappers.ts';
import {
  createAdminClient,
  createAnonClient,
  createUserClient,
  getSupabaseEnvStatus,
  isValidHttpUrl,
} from '../supabase.ts';
import { optionalAuth, requireAdmin, requireAuth } from '../middleware/auth.ts';
import { evaluateEligibility } from '../../src/utils/eligibility.ts';
import { schemeTranslator, type TranslationTier } from '../services/schemeTranslator.ts';
import type { CitizenProfile, EligibilityStatus, Language, Scheme } from '../../src/types.ts';

const router = Router();

function parseLanguageParam(raw: unknown): Language {
  return raw === 'hi' || raw === 'mr' ? raw : 'en';
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

function sanitizeOrSearchTerm(raw: string): string {
  // Strip PostgREST `.or()` filter syntax delimiters to keep filter expressions parameterized and safe
  return raw.replace(/[,()*%"'\\]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === 'PGRST205' || /could not find the table/i.test(error.message || '');
}

function buildMissingTableNotice(error: { code?: string; message?: string } | null): string {
  if (isMissingTableError(error)) {
    return 'Supabase is connected, but public.schemes has not been created yet. Run supabase/migrations/001_schemesaathi_integration.sql in your Supabase SQL Editor and sync the dataset.';
  }
  return error?.message
    ? `Supabase query error (${error.code || 'ERROR'}): ${error.message}`
    : 'Supabase is currently unavailable; showing local dataset snapshot.';
}

function buildCitizenProfileFromBody(rawProfile: Partial<CitizenProfile>): CitizenProfile {
  return {
    name: String(rawProfile.name ?? ''),
    age: typeof rawProfile.age === 'number' && Number.isFinite(rawProfile.age) ? rawProfile.age : null,
    gender: String(rawProfile.gender ?? 'Prefer not to say'),
    state: String(rawProfile.state ?? ''),
    district: String(rawProfile.district ?? ''),
    areaType: rawProfile.areaType === 'Rural' ? 'Rural' : 'Urban',
    occupation: String(rawProfile.occupation ?? ''),
    annualIncome:
      typeof rawProfile.annualIncome === 'number' && Number.isFinite(rawProfile.annualIncome)
        ? rawProfile.annualIncome
        : null,
    incomeCategory: String(rawProfile.incomeCategory ?? ''),
    socialCategory:
      rawProfile.socialCategory === 'General' ||
      rawProfile.socialCategory === 'OBC' ||
      rawProfile.socialCategory === 'SC' ||
      rawProfile.socialCategory === 'ST'
        ? rawProfile.socialCategory
        : 'Prefer not to say',
    ewsHolder: Boolean(rawProfile.ewsHolder),
    hasDisability: Boolean(rawProfile.hasDisability),
    disabilityPercentage:
      typeof rawProfile.disabilityPercentage === 'number' && Number.isFinite(rawProfile.disabilityPercentage)
        ? rawProfile.disabilityPercentage
        : null,
    highestEducation: String(rawProfile.highestEducation ?? ''),
    currentEducation: String(rawProfile.currentEducation ?? ''),
    interestedCategories: Array.isArray(rawProfile.interestedCategories) ? rawProfile.interestedCategories : [],
    interestedGroups: Array.isArray(rawProfile.interestedGroups) ? rawProfile.interestedGroups : [],
    notes: String(rawProfile.notes ?? ''),
    savedOnDevice: false,
    hasCategoryCertificate: Boolean(rawProfile.hasCategoryCertificate),
    hasLandholdingRecord: Boolean(rawProfile.hasLandholdingRecord),
    hasBusinessPlan: Boolean(rawProfile.hasBusinessPlan),
  };
}

async function fetchAllActiveSchemesFromSupabase(): Promise<{
  schemes: Scheme[] | null;
  error: { code?: string; message?: string } | null;
}> {
  if (!getSupabaseEnvStatus().configured) {
    return { schemes: null, error: { code: 'MISSING_ENV', message: 'Supabase credentials are not configured.' } };
  }
  const anon = createAnonClient();
  const pageSize = 1000;
  const maxRows = 6000;
  const collected: Scheme[] = [];

  for (let offset = 0; offset < maxRows; offset += pageSize) {
    const { data, error } = await anon
      .from('schemes')
      .select('*')
      .eq('active', true)
      .order('id', { ascending: true })
      .range(offset, offset + pageSize - 1);

    if (error) {
      return { schemes: null, error };
    }
    if (!data || data.length === 0) break;
    for (const row of data) {
      collected.push(mapSchemeRowToClient(row as Record<string, unknown>) as unknown as Scheme);
    }
    if (data.length < pageSize) break;
  }

  return { schemes: collected, error: null };
}

function getWriteDbClient(accessToken: string) {
  return createAdminClient() ?? createUserClient(accessToken);
}

// -----------------------------------------------------------------------------
// Dataset summary, facet counts & live Supabase status
// -----------------------------------------------------------------------------
router.get('/schemes/meta', async (_req, res) => {
  const env = getSupabaseEnvStatus();

  if (env.configured) {
    try {
      const anon = createAnonClient();
      const { count, error } = await anon.from('schemes').select('id', { count: 'exact' }).limit(1);
      if (!error && typeof count === 'number' && count > 0) {
        const [
          { count: verifiedCount },
          { count: officialCount },
          { count: appUrlCount },
          { count: selected200Count },
          { count: verifiedOfficialCount },
          { count: verifiedApplicationCount },
          { count: offlineOnlyCount },
          { count: manualReviewCount },
          { count: pendingResearchCount },
          facetSample,
        ] = await Promise.all([
          anon.from('schemes').select('id', { count: 'exact' }).eq('verification_status', 'Verified').limit(1),
          anon.from('schemes').select('id', { count: 'exact' }).not('official_url', 'is', null).limit(1),
          anon.from('schemes').select('id', { count: 'exact' }).not('application_url', 'is', null).limit(1),
          anon.from('schemes').select('id', { count: 'exact' }).eq('is_selected_200', true).limit(1),
          anon.from('schemes').select('id', { count: 'exact' }).eq('official_url_status', 'VERIFIED').limit(1),
          anon.from('schemes').select('id', { count: 'exact' }).eq('application_url_status', 'VERIFIED').limit(1),
          anon
            .from('schemes')
            .select('id', { count: 'exact' })
            .or('official_url_status.eq.OFFLINE_ONLY,application_url_status.eq.OFFLINE_ONLY')
            .limit(1),
          anon
            .from('schemes')
            .select('id', { count: 'exact' })
            .or('official_url_status.eq.NEEDS_MANUAL_REVIEW,application_url_status.eq.NEEDS_MANUAL_REVIEW')
            .limit(1),
          anon
            .from('schemes')
            .select('id', { count: 'exact' })
            .eq('is_selected_200', true)
            .eq('official_url_status', 'PENDING_RESEARCH')
            .eq('application_url_status', 'PENDING_RESEARCH')
            .limit(1),
          anon.from('schemes').select('category, state, level, ministry, department').eq('active', true).limit(5000),
        ]);

        const categoriesMap = new Map<string, number>();
        const statesMap = new Map<string, number>();
        const levelsMap = new Map<string, number>();
        const ministriesMap = new Map<string, number>();

        for (const r of facetSample.data || []) {
          const cat = String(r.category || 'Other');
          const st = String(r.state || 'All India');
          const lvl = String(r.level || (st === 'All India' ? 'Central' : 'State / UT'));
          const min = String(r.ministry || r.department || '').trim();
          categoriesMap.set(cat, (categoriesMap.get(cat) || 0) + 1);
          statesMap.set(st, (statesMap.get(st) || 0) + 1);
          levelsMap.set(lvl, (levelsMap.get(lvl) || 0) + 1);
          if (min) ministriesMap.set(min, (ministriesMap.get(min) || 0) + 1);
        }

        const localMeta = isLocalDatasetAvailable() ? getLocalDatasetMeta() : null;
        res.json({
          ...(localMeta || {}),
          importedCount: count,
          activeCount: count,
          verifiedCount: verifiedCount ?? 0,
          withOfficialUrlCount: officialCount ?? 0,
          withApplicationUrlCount: appUrlCount ?? 0,
          selected200Count: selected200Count ?? 0,
          verifiedOfficialCount: verifiedOfficialCount ?? officialCount ?? 0,
          verifiedApplicationCount: verifiedApplicationCount ?? appUrlCount ?? 0,
          offlineOnlyCount: offlineOnlyCount ?? 0,
          manualReviewCount: manualReviewCount ?? 0,
          pendingResearchCount: pendingResearchCount ?? 0,
          dataSource: 'supabase',
          supabaseConnected: true,
          supabaseNotice: null,
          categories: Array.from(categoriesMap.entries()).sort((a, b) => b[1] - a[1]).map(([name, c]) => ({ name, count: c })),
          states: Array.from(statesMap.entries()).sort((a, b) => b[1] - a[1]).map(([name, c]) => ({ name, count: c })),
          levels: Array.from(levelsMap.entries()).sort((a, b) => b[1] - a[1]).map(([name, c]) => ({ name, count: c })),
          ministries: Array.from(ministriesMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 60).map(([name, c]) => ({ name, count: c })),
        });
        return;
      }

      if (isLocalDatasetAvailable()) {
        const localMeta = getLocalDatasetMeta();
        const notice = error
          ? buildMissingTableNotice(error)
          : `Supabase table public.schemes exists but has 0 rows yet. Import or sync the scheme records to enable live Supabase queries.`;
        res.json({
          ...localMeta,
          verifiedCount: localMeta.verifiedOfficialCount ?? localMeta.withOfficialUrlCount ?? 0,
          withOfficialUrlCount: localMeta.withOfficialUrlCount ?? 0,
          withApplicationUrlCount: localMeta.withApplyUrlCount ?? 0,
          dataSource: 'local-fallback',
          supabaseConnected: false,
          supabaseErrorCode: error?.code || (count === 0 ? 'EMPTY_TABLE' : null),
          supabaseNotice: notice,
        });
        return;
      }
    } catch {
      // Fall through to local fallback if available
    }
  }

  if (!isLocalDatasetAvailable()) {
    res.status(503).json({
      error: 'Neither Supabase public.schemes nor the local schemes dataset is currently available.',
      dataSource: 'none',
    });
    return;
  }

  const localMeta = getLocalDatasetMeta();
  res.json({
    ...localMeta,
    verifiedCount: localMeta.verifiedOfficialCount ?? localMeta.withOfficialUrlCount ?? 0,
    withOfficialUrlCount: localMeta.withOfficialUrlCount ?? 0,
    withApplicationUrlCount: localMeta.withApplyUrlCount ?? 0,
    dataSource: 'local-fallback',
    supabaseConnected: false,
    supabaseErrorCode: env.configured ? 'NETWORK_ERROR' : 'MISSING_ENV',
    supabaseNotice: env.configured
      ? 'Unable to reach Supabase public.schemes; serving local dataset snapshot.'
      : `Supabase environment variables missing (${env.missingVars.join(', ')}). Serving local dataset snapshot.`,
  });
});

// -----------------------------------------------------------------------------
// On-demand batch / single scheme translation (English -> Hindi / Marathi)
// -----------------------------------------------------------------------------
router.post('/schemes/translate', async (req, res) => {
  try {
    const body = (req.body || {}) as {
      ids?: unknown;
      language?: unknown;
      tier?: unknown;
    };
    const language = parseLanguageParam(body.language);
    const tier: TranslationTier = body.tier === 'full' ? 'full' : 'summary';
    const rawIds = Array.isArray(body.ids)
      ? body.ids
          .filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
          .map((id) => id.trim())
          .slice(0, 24)
      : [];

    if (rawIds.length === 0) {
      res.status(400).json({ error: 'Provide at least one scheme ID to translate.' });
      return;
    }

    const foundSchemes: Scheme[] = [];
    const env = getSupabaseEnvStatus();
    if (env.configured) {
      try {
        const anon = createAnonClient();
        const { data, error } = await anon.from('schemes').select('*').in('id', rawIds);
        if (!error && Array.isArray(data) && data.length > 0) {
          for (const row of data) {
            foundSchemes.push(mapSchemeRowToClient(row as Record<string, unknown>) as unknown as Scheme);
          }
        }
      } catch {
        // Fallback to local snapshot below
      }
    }

    if (foundSchemes.length < rawIds.length && isLocalDatasetAvailable()) {
      const seen = new Set(foundSchemes.map((s) => s.id));
      for (const id of rawIds) {
        if (seen.has(id)) continue;
        const local = getLocalSchemeById(id);
        if (local) {
          foundSchemes.push(local);
          seen.add(local.id);
        }
      }
    }

    if (language === 'en') {
      res.json({
        schemes: foundSchemes,
        language,
        translationStatus: 'ok',
        cacheHits: foundSchemes.length,
        generatedCount: 0,
      });
      return;
    }

    const trResult = await schemeTranslator.translateSchemes(foundSchemes, language, {
      tier,
      maxGenerate: foundSchemes.length,
    });

    res.json({
      schemes: trResult.schemes,
      language,
      translationStatus: trResult.status,
      cacheHits: trResult.cacheHits,
      generatedCount: trResult.generatedCount,
    });
  } catch {
    res.status(500).json({ error: 'Unable to translate schemes right now.' });
  }
});

// -----------------------------------------------------------------------------
// Deterministic full-catalog eligibility matching & ranking
// -----------------------------------------------------------------------------
router.post('/schemes/match', async (req, res) => {
  try {
    const body = (req.body || {}) as {
      profile?: Partial<CitizenProfile>;
      statusFilter?: EligibilityStatus | 'all';
      state?: string;
      category?: string;
      level?: string;
      search?: string;
      language?: 'en' | 'hi' | 'mr';
      limit?: number;
      offset?: number;
    };

    const profile = buildCitizenProfileFromBody(body.profile || {});
    const statusFilter: EligibilityStatus | 'all' =
      body.statusFilter === 'eligible' ||
      body.statusFilter === 'potential' ||
      body.statusFilter === 'not-eligible'
        ? body.statusFilter
        : 'all';
    const language: 'en' | 'hi' | 'mr' =
      body.language === 'hi' || body.language === 'mr' ? body.language : 'en';
    const limit = Math.max(1, Math.min(100, Number(body.limit) || 20));
    const offset = Math.max(0, Number(body.offset) || 0);

    // Attempt Supabase first
    const supa = await fetchAllActiveSchemesFromSupabase();
    if (supa.schemes && supa.schemes.length > 0) {
      const searchQ = (typeof body.search === 'string' ? body.search : '').trim().toLowerCase();
      const stateFilter = typeof body.state === 'string' ? body.state.trim() : '';
      const categoryFilter = typeof body.category === 'string' ? body.category.trim() : '';
      const levelFilter = typeof body.level === 'string' ? body.level.trim() : '';

      const filtered = supa.schemes.filter((s) => {
        if (stateFilter && stateFilter !== 'All States') {
          const ok =
            s.state === stateFilter ||
            s.state === 'All India' ||
            (Array.isArray(s.eligibilityStates) && s.eligibilityStates.includes(stateFilter));
          if (!ok) return false;
        }
        if (categoryFilter && categoryFilter !== 'All Categories' && s.category !== categoryFilter) {
          return false;
        }
        if (levelFilter && levelFilter !== 'All' && (s.level || '').toLowerCase() !== levelFilter.toLowerCase()) {
          return false;
        }
        if (searchQ) {
          const hay = `${s.name} ${s.category} ${s.description} ${s.department} ${s.state}`.toLowerCase();
          if (!hay.includes(searchQ)) return false;
        }
        return true;
      });

      let eligibleCount = 0;
      let potentialCount = 0;
      let notEligibleCount = 0;

      const ranked = filtered
        .map((scheme) => {
          const assessment = evaluateEligibility(scheme, profile, language);
          if (assessment.status === 'eligible') eligibleCount++;
          else if (assessment.status === 'potential') potentialCount++;
          else notEligibleCount++;
          const totalRules = Math.max(1, assessment.matchedCount + assessment.unmatchedCount + assessment.missingCount);
          const matchRatio = Math.round((assessment.matchedCount / totalRules) * 100);
          const stateBonus = profile.state && scheme.state === profile.state ? 25 : 0;
          const verifiedBonus =
            (scheme.officialUrlStatus === 'VERIFIED' || scheme.verificationStatus === 'Verified' ? 20 : 0) +
            (scheme.applicationUrlStatus === 'VERIFIED' ? 15 : 0) +
            (scheme.isSelected200 ? 10 : 0);
          const baseScore =
            assessment.status === 'eligible' ? 1000 : assessment.status === 'potential' ? 500 : 0;
          return { scheme, assessment, score: baseScore + matchRatio + stateBonus + verifiedBonus };
        })
        .filter((item) => statusFilter === 'all' || item.assessment.status === statusFilter)
        .sort((a, b) => b.score - a.score);

      const sliced = ranked.slice(offset, offset + limit);
      let translationStatus: string = 'ok';
      let pageItems = sliced.map(({ scheme, assessment }) => ({ scheme, assessment }));

      if (language !== 'en' && pageItems.length > 0) {
        const trRes = await schemeTranslator.translateSchemes(
          pageItems.map((p) => p.scheme),
          language,
          { tier: 'summary', maxGenerate: pageItems.length },
        );
        translationStatus = trRes.status;
        pageItems = trRes.schemes.map((trScheme) => ({
          scheme: trScheme,
          assessment: evaluateEligibility(trScheme, profile, language),
        }));
      }

      res.json({
        items: pageItems,
        totalFiltered: ranked.length,
        counts: {
          total: eligibleCount + potentialCount + notEligibleCount,
          eligible: eligibleCount,
          potential: potentialCount,
          notEligible: notEligibleCount,
        },
        limit,
        offset,
        translationStatus,
        dataSource: 'supabase',
        supabaseNotice: null,
      });
      return;
    }

    // Honest local fallback when Supabase table is missing/empty
    if (!isLocalDatasetAvailable()) {
      res.status(503).json({
        error: buildMissingTableNotice(supa.error),
        supabaseErrorCode: supa.error?.code || 'EMPTY_TABLE',
      });
      return;
    }

    const result = matchLocalSchemesForProfile(profile, {
      statusFilter,
      state: typeof body.state === 'string' ? body.state.trim() : undefined,
      category: typeof body.category === 'string' ? body.category.trim() : undefined,
      level: typeof body.level === 'string' ? body.level.trim() : undefined,
      search: typeof body.search === 'string' ? body.search.trim() : undefined,
      language,
      limit,
      offset,
    });

    let translationStatus: string = 'ok';
    let finalItems = result.items;
    if (language !== 'en' && Array.isArray(finalItems) && finalItems.length > 0) {
      const trRes = await schemeTranslator.translateSchemes(
        finalItems.map((p) => p.scheme),
        language,
        { tier: 'summary', maxGenerate: finalItems.length },
      );
      translationStatus = trRes.status;
      finalItems = trRes.schemes.map((trScheme) => ({
        scheme: trScheme,
        assessment: evaluateEligibility(trScheme, profile, language),
      }));
    }

    res.json({
      ...result,
      items: finalItems,
      translationStatus,
      dataSource: 'local-fallback',
      supabaseErrorCode: supa.error?.code || 'EMPTY_TABLE',
      supabaseNotice: supa.error
        ? buildMissingTableNotice(supa.error)
        : 'Supabase public.schemes has 0 rows yet; showing local dataset eligibility matches.',
    });
  } catch {
    res.status(500).json({ error: 'Unable to evaluate scheme matches right now.' });
  }
});

// -----------------------------------------------------------------------------
// Paginated search & multi-facet filter (Supabase first, honest local fallback)
// -----------------------------------------------------------------------------
router.get('/schemes', optionalAuth, async (req, res) => {
  const parseNum = (v: unknown): number | null => {
    if (typeof v !== 'string' || !v.trim()) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };

  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const level = typeof req.query.level === 'string' ? req.query.level.trim() : '';
  const state = typeof req.query.state === 'string' ? req.query.state.trim() : '';
  const ministry = typeof req.query.ministry === 'string' ? req.query.ministry.trim() : '';
  const group = typeof req.query.group === 'string' ? req.query.group.trim() : '';
  const verificationStatus = typeof req.query.verificationStatus === 'string' ? req.query.verificationStatus.trim() : '';
  const sortRaw = typeof req.query.sort === 'string' ? req.query.sort.trim() : '';
  const sort: 'verified' | 'name-asc' | 'name-desc' =
    sortRaw === 'name-asc' || sortRaw === 'name-desc' ? sortRaw : 'verified';
  const isAdminCaller = req.authUser?.role === 'admin';
  const includeInactive = req.query.includeInactive === 'true' && isAdminCaller;
  const limit = Math.max(1, Math.min(100, parseNum(req.query.limit) ?? 24));
  const offset = Math.max(0, parseNum(req.query.offset) ?? 0);
  const language = parseLanguageParam(req.query.lang);

  const env = getSupabaseEnvStatus();
  let supabaseError: { code?: string; message?: string } | null = null;
  let supabaseEmpty = false;

  if (env.configured) {
    try {
      const db = includeInactive && req.accessToken ? createUserClient(req.accessToken) : createAnonClient();
      let q = db.from('schemes').select('*', { count: 'exact' });

      if (!includeInactive) {
        q = q.eq('active', true);
      }
      if (category && category !== 'All Categories') {
        q = q.eq('category', category);
      }
      if (level && level !== 'All') {
        q = q.ilike('level', level);
      }
      if (state && state !== 'All States') {
        const cleanState = sanitizeOrSearchTerm(state);
        if (cleanState) {
          q = q.or(`state.eq.${cleanState},state.eq.All India`);
        }
      }
      if (ministry && ministry !== 'All Ministries') {
        const cleanMinistry = sanitizeOrSearchTerm(ministry);
        if (cleanMinistry) {
          q = q.or(`ministry.ilike.%${cleanMinistry}%,department.ilike.%${cleanMinistry}%`);
        }
      }
      if (group && group !== 'All') {
        q = q.contains('beneficiary_groups', [group]);
      }
      if (verificationStatus === 'Verified' || verificationStatus === 'Pending') {
        q = q.eq('verification_status', verificationStatus);
      }
      if (req.query.bpl === 'true') {
        q = q.eq('eligibility_bpl', true);
      }
      if (req.query.disability === 'true') {
        q = q.eq('eligibility_disability', true);
      }
      if (search) {
        const cleanSearch = sanitizeOrSearchTerm(search);
        if (cleanSearch) {
          q = q.or(
            `name.ilike.%${cleanSearch}%,description.ilike.%${cleanSearch}%,department.ilike.%${cleanSearch}%,category.ilike.%${cleanSearch}%`,
          );
        }
      }

      if (sort === 'name-asc') {
        q = q.order('name', { ascending: true }).range(offset, offset + limit - 1);
      } else if (sort === 'name-desc') {
        q = q.order('name', { ascending: false }).range(offset, offset + limit - 1);
      } else {
        // Order verified official/application schemes first, then selected 200, then alphabetically by name
        q = q
          .order('verification_status', { ascending: false })
          .order('application_url_status', { ascending: false })
          .order('is_selected_200', { ascending: false })
          .order('name', { ascending: true })
          .range(offset, offset + limit - 1);
      }

      const { data, count, error } = await q;

      if (error) {
        supabaseError = error;
      } else {
        if ((count ?? 0) === 0) {
          if (!search && !category && !state && !level && !ministry && !group && !verificationStatus) {
            supabaseEmpty = true;
          } else {
            const { count: tableCount, error: probeErr } = await db
              .from('schemes')
              .select('id', { count: 'exact' })
              .limit(1);
            if (probeErr) {
              supabaseError = probeErr;
            } else if ((tableCount ?? 0) === 0) {
              supabaseEmpty = true;
            }
          }
        }

        if (!supabaseError && !supabaseEmpty) {
          const rawSchemes = (data || []).map((row) =>
            mapSchemeRowToClient(row as Record<string, unknown>),
          ) as unknown as Scheme[];
          let schemes = rawSchemes;
          let translationStatus: string = 'ok';
          if (language !== 'en' && rawSchemes.length > 0) {
            const trRes = await schemeTranslator.translateSchemes(rawSchemes, language, {
              tier: 'summary',
              maxGenerate: Math.min(rawSchemes.length, 24),
            });
            schemes = trRes.schemes;
            translationStatus = trRes.status;
          }
          res.json({
            schemes,
            total: count ?? schemes.length,
            limit,
            offset,
            language,
            translationStatus,
            dataSource: 'supabase',
            supabaseErrorCode: null,
            supabaseNotice: null,
          });
          return;
        }
      }
    } catch {
      supabaseError = { code: 'NETWORK_ERROR', message: 'Unable to reach Supabase.' };
    }
  } else {
    supabaseError = { code: 'MISSING_ENV', message: `Missing env vars: ${env.missingVars.join(', ')}` };
  }

  // Honest fallback to the existing local dataset snapshot (never pretend it came from Supabase)
  if (!isLocalDatasetAvailable()) {
    res.status(503).json({
      error: supabaseEmpty
        ? 'Supabase public.schemes has 0 rows yet and no local snapshot is available.'
        : buildMissingTableNotice(supabaseError),
      dataSource: 'none',
    });
    return;
  }

  try {
    const result = queryLocalSchemes({
      search,
      category,
      level,
      state,
      ministry,
      group,
      occupation: typeof req.query.occupation === 'string' ? req.query.occupation : '',
      age: parseNum(req.query.age),
      ageGroup: typeof req.query.ageGroup === 'string' ? req.query.ageGroup : '',
      income: parseNum(req.query.income),
      incomeFilter: typeof req.query.incomeFilter === 'string' ? req.query.incomeFilter : '',
      gender: typeof req.query.gender === 'string' ? req.query.gender : '',
      residence: typeof req.query.residence === 'string' ? req.query.residence : '',
      caste: typeof req.query.caste === 'string' ? req.query.caste : '',
      bpl: req.query.bpl === 'true',
      disability: req.query.disability === 'true',
      verificationStatus,
      sort,
      includeInactive,
      limit,
      offset,
    });

    let schemes = result.schemes;
    let translationStatus: string = 'ok';
    if (language !== 'en' && schemes.length > 0) {
      const trRes = await schemeTranslator.translateSchemes(schemes, language, {
        tier: 'summary',
        maxGenerate: Math.min(schemes.length, 24),
      });
      schemes = trRes.schemes;
      translationStatus = trRes.status;
    }

    res.json({
      ...result,
      schemes,
      language,
      translationStatus,
      dataSource: 'local-fallback',
      supabaseErrorCode: supabaseEmpty ? 'EMPTY_TABLE' : supabaseError?.code || 'UNKNOWN',
      supabaseNotice: supabaseEmpty
        ? 'Supabase public.schemes has 0 rows yet. Run npm run sync:supabase after creating the table.'
        : buildMissingTableNotice(supabaseError),
    });
  } catch {
    res.status(500).json({ error: 'Unable to load government schemes right now.' });
  }
});

// -----------------------------------------------------------------------------
// Single scheme lookup by id or slug
// -----------------------------------------------------------------------------
router.get('/schemes/:id', optionalAuth, async (req, res) => {
  const id = String(req.params.id || '').trim();
  if (!id) {
    res.status(400).json({ error: 'Scheme ID is required.' });
    return;
  }
  const language = parseLanguageParam(req.query.lang);

  const env = getSupabaseEnvStatus();
  let supabaseError: { code?: string; message?: string } | null = null;

  if (env.configured) {
    try {
      const db = req.authUser?.role === 'admin' && req.accessToken ? createUserClient(req.accessToken) : createAnonClient();
      const { data: byId, error: idErr } = await db.from('schemes').select('*').eq('id', id).maybeSingle();
      if (idErr) {
        supabaseError = idErr;
      } else if (byId) {
        const rawScheme = mapSchemeRowToClient(byId as Record<string, unknown>) as unknown as Scheme;
        const trRes = await schemeTranslator.translateSchemes([rawScheme], language, {
          tier: 'full',
          maxGenerate: 1,
        });
        res.json({
          scheme: trRes.schemes[0],
          language,
          translationStatus: trRes.status,
          dataSource: 'supabase',
          supabaseNotice: null,
        });
        return;
      } else {
        const { data: bySlug, error: slugErr } = await db.from('schemes').select('*').eq('slug', id).maybeSingle();
        if (slugErr) {
          supabaseError = slugErr;
        } else if (bySlug) {
          const rawScheme = mapSchemeRowToClient(bySlug as Record<string, unknown>) as unknown as Scheme;
          const trRes = await schemeTranslator.translateSchemes([rawScheme], language, {
            tier: 'full',
            maxGenerate: 1,
          });
          res.json({
            scheme: trRes.schemes[0],
            language,
            translationStatus: trRes.status,
            dataSource: 'supabase',
            supabaseNotice: null,
          });
          return;
        }
      }
    } catch {
      supabaseError = { code: 'NETWORK_ERROR', message: 'Unable to reach Supabase.' };
    }
  }

  if (isLocalDatasetAvailable()) {
    const scheme = getLocalSchemeById(id);
    if (scheme) {
      const trRes = await schemeTranslator.translateSchemes([scheme], language, {
        tier: 'full',
        maxGenerate: 1,
      });
      res.json({
        scheme: trRes.schemes[0],
        language,
        translationStatus: trRes.status,
        dataSource: 'local-fallback',
        supabaseErrorCode: supabaseError?.code || (env.configured ? 'NOT_IN_SUPABASE' : 'MISSING_ENV'),
        supabaseNotice: supabaseError
          ? buildMissingTableNotice(supabaseError)
          : env.configured
            ? 'Scheme loaded from local dataset snapshot (not yet synced to Supabase).'
            : 'Supabase not configured; loaded from local dataset snapshot.',
      });
      return;
    }
  }

  res.status(404).json({ error: 'Scheme not found.' });
});

// -----------------------------------------------------------------------------
// Admin-only CSV template download (authenticated admin)
// -----------------------------------------------------------------------------
router.get('/admin/schemes/csv-template', (_req, res) => {
  const header = [
    'name',
    'slug',
    'category',
    'ministry',
    'department',
    'state',
    'beneficiary_type',
    'description',
    'benefits',
    'eligibility_text',
    'documents_required',
    'application_process',
    'official_url',
    'application_url',
    'guideline_url',
    'verification_status',
  ].join(',');
  const sample = [
    '"Example Verified Scheme"',
    '"example-verified-scheme"',
    '"Agriculture & Farmers"',
    '"Ministry of Agriculture"',
    '"Department of Agriculture"',
    '"All India"',
    '"Farmers"',
    '"Replace this sample row with real official government scheme details."',
    '"Refer to official notification."',
    '"Refer to official website criteria."',
    '"Aadhaar Card|Bank Passbook"',
    '"Visit the official website and follow departmental instructions."',
    '"https://example.gov.in/"',
    '""',
    '""',
    '"Pending"',
  ].join(',');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="schemesaathi-import-template.csv"');
  res.send(`${header}\n${sample}\n`);
});

// -----------------------------------------------------------------------------
// Admin-only scheme creation (strictly requires auth + admin + Supabase write)
// -----------------------------------------------------------------------------
router.post('/admin/schemes', requireAuth, requireAdmin, async (req, res) => {
  const body = (req.body || {}) as Record<string, unknown>;
  const name = String(body.name ?? '').trim();
  if (name.length < 3) {
    res.status(400).json({ error: 'Scheme name must be at least 3 characters.' });
    return;
  }

  const rawOfficial = String(body.officialUrl ?? body.officialPortalUrl ?? '').trim();
  const rawApp = String(body.applicationUrl ?? body.applyUrl ?? '').trim();
  const rawGuideline = String(body.guidelineUrl ?? '').trim();

  const officialCheck = isValidHttpUrl(rawOfficial);
  if (!officialCheck.valid) {
    res.status(400).json({ error: 'Provide a valid http(s) Official Website URL.' });
    return;
  }
  if (isBlockedDirectoryUrl(officialCheck.normalized)) {
    res.status(400).json({ error: 'Directory links such as myscheme.gov.in cannot be saved as Official Website URLs.' });
    return;
  }

  let normalizedAppUrl: string | null = null;
  if (rawApp) {
    const appCheck = isValidHttpUrl(rawApp);
    if (!appCheck.valid) {
      res.status(400).json({ error: 'Application URL must be a valid http(s) link.' });
      return;
    }
    if (isBlockedDirectoryUrl(appCheck.normalized)) {
      res.status(400).json({ error: 'Directory links such as myscheme.gov.in cannot be saved as Application URLs.' });
      return;
    }
    if (isPdfOrDocumentUrl(appCheck.normalized)) {
      res.status(400).json({ error: 'PDF/document links cannot be used as a direct Application URL. Put them in Guideline URL instead.' });
      return;
    }
    normalizedAppUrl = appCheck.normalized;
  }

  let normalizedGuidelineUrl: string | null = null;
  if (rawGuideline) {
    const gCheck = isValidHttpUrl(rawGuideline);
    if (!gCheck.valid || isBlockedDirectoryUrl(gCheck.normalized)) {
      res.status(400).json({ error: 'Guideline URL must be a valid non-directory http(s) link.' });
      return;
    }
    normalizedGuidelineUrl = gCheck.normalized;
  }

  const built = buildSchemeInsertFromInput(
    {
      ...body,
      official_url: officialCheck.normalized,
      official_portal_url: officialCheck.normalized,
      application_url: normalizedAppUrl || '',
      guideline_url: normalizedGuidelineUrl || '',
      verification_status: body.verificationStatus === 'Verified' ? 'Verified' : 'Pending',
    },
    req.authUser!.id,
    { forceDatasetSource: false },
  );

  if (built.error || !built.row) {
    res.status(400).json({ error: built.error || 'Invalid scheme record.' });
    return;
  }

  try {
    const db = getWriteDbClient(req.accessToken!);
    const { data, error } = await db
      .from('schemes')
      .insert(built.row)
      .select('*')
      .single();

    if (error || !data) {
      const status = isMissingTableError(error) ? 503 : error?.code === '23505' ? 409 : 400;
      res.status(status).json({
        error: isMissingTableError(error)
          ? buildMissingTableNotice(error)
          : error?.code === '23505'
            ? 'A scheme with this ID or slug already exists.'
            : error?.message || 'Could not insert scheme into Supabase.',
      });
      return;
    }

    res.status(201).json({ scheme: mapSchemeRowToClient(data as Record<string, unknown>), dataSource: 'supabase' });
  } catch {
    res.status(502).json({ error: 'Unable to save scheme to Supabase right now.' });
  }
});

// -----------------------------------------------------------------------------
// Admin-only scheme update (official_url, application_url, guideline_url, status, active)
// -----------------------------------------------------------------------------
router.patch('/admin/schemes/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = String(req.params.id || '').trim();
  if (!id) {
    res.status(400).json({ error: 'Scheme ID is required.' });
    return;
  }

  const body = (req.body || {}) as Record<string, unknown>;
  const updates: Record<string, unknown> = {};

  try {
    const db = getWriteDbClient(req.accessToken!);
    const { data: existing, error: fetchErr } = await db
      .from('schemes')
      .select('id, official_url, application_url, guideline_url, verification_status, active')
      .eq('id', id)
      .maybeSingle();

    if (fetchErr) {
      res.status(isMissingTableError(fetchErr) ? 503 : 502).json({
        error: buildMissingTableNotice(fetchErr),
      });
      return;
    }
    if (!existing) {
      res.status(404).json({ error: 'Scheme not found in Supabase.' });
      return;
    }

    if (typeof body.active === 'boolean') {
      updates.active = body.active;
    }

    let nextOfficialUrl: string | null = (existing.official_url as string | null) ?? null;
    if ('officialUrl' in body || 'official_url' in body) {
      const raw = String(body.officialUrl ?? body.official_url ?? '').trim();
      if (!raw) {
        updates.official_url = null;
        updates.official_portal_url = '';
        updates.official_domain = '';
        nextOfficialUrl = null;
      } else {
        const checked = isValidHttpUrl(raw);
        if (!checked.valid) {
          res.status(400).json({ error: 'Official Website URL must be a valid http:// or https:// URL.' });
          return;
        }
        if (isBlockedDirectoryUrl(checked.normalized)) {
          res.status(400).json({ error: 'myscheme.gov.in and directory links cannot be saved as Official Website URLs.' });
          return;
        }
        updates.official_url = checked.normalized;
        updates.official_portal_url = checked.normalized;
        updates.official_domain = checked.domain;
        nextOfficialUrl = checked.normalized;
      }
    }

    let nextApplicationUrl: string | null = (existing.application_url as string | null) ?? null;
    if ('applicationUrl' in body || 'application_url' in body) {
      const raw = String(body.applicationUrl ?? body.application_url ?? '').trim();
      if (!raw) {
        updates.application_url = null;
        nextApplicationUrl = null;
      } else {
        const checked = isValidHttpUrl(raw);
        if (!checked.valid) {
          res.status(400).json({ error: 'Application URL must be a valid http:// or https:// URL.' });
          return;
        }
        if (isBlockedDirectoryUrl(checked.normalized)) {
          res.status(400).json({ error: 'myscheme.gov.in and directory links cannot be saved as Application URLs.' });
          return;
        }
        if (isPdfOrDocumentUrl(checked.normalized)) {
          res.status(400).json({ error: 'PDF/document links cannot be saved as direct Application URLs. Use Guideline URL instead.' });
          return;
        }
        updates.application_url = checked.normalized;
        nextApplicationUrl = checked.normalized;
      }
    }

    if ('guidelineUrl' in body || 'guideline_url' in body) {
      const raw = String(body.guidelineUrl ?? body.guideline_url ?? '').trim();
      if (!raw) {
        updates.guideline_url = null;
      } else {
        const checked = isValidHttpUrl(raw);
        if (!checked.valid || isBlockedDirectoryUrl(checked.normalized)) {
          res.status(400).json({ error: 'Guideline URL must be a valid non-directory http:// or https:// URL.' });
          return;
        }
        updates.guideline_url = checked.normalized;
      }
    }

    const allowedUrlStatuses = ['VERIFIED', 'OFFLINE_ONLY', 'NOT_FOUND_AFTER_RESEARCH', 'NEEDS_MANUAL_REVIEW', 'PENDING_RESEARCH'];
    if ('officialUrlStatus' in body || 'official_url_status' in body) {
      const st = String(body.officialUrlStatus ?? body.official_url_status ?? '').trim().toUpperCase();
      if (!allowedUrlStatuses.includes(st)) {
        res.status(400).json({ error: 'Invalid officialUrlStatus value.' });
        return;
      }
      if (st === 'VERIFIED' && !nextOfficialUrl) {
        res.status(400).json({ error: 'Cannot set officialUrlStatus=VERIFIED without a verified Official Website URL.' });
        return;
      }
      updates.official_url_status = st;
      updates.verification_status = st === 'VERIFIED' ? 'Verified' : 'Pending';
    }

    if ('applicationUrlStatus' in body || 'application_url_status' in body) {
      const st = String(body.applicationUrlStatus ?? body.application_url_status ?? '').trim().toUpperCase();
      if (!allowedUrlStatuses.includes(st)) {
        res.status(400).json({ error: 'Invalid applicationUrlStatus value.' });
        return;
      }
      if (st === 'VERIFIED' && !nextApplicationUrl) {
        res.status(400).json({ error: 'Cannot set applicationUrlStatus=VERIFIED without a verified Application Portal URL.' });
        return;
      }
      updates.application_url_status = st;
    }

    if ('verificationNote' in body || 'verification_note' in body) {
      const note = String(body.verificationNote ?? body.verification_note ?? '').trim();
      updates.verification_note = note || null;
    }

    if (body.verificationStatus === 'Verified' || body.verificationStatus === 'Pending') {
      if (body.verificationStatus === 'Verified' && !nextOfficialUrl) {
        res.status(400).json({
          error: 'Cannot mark a scheme as Verified without a verified non-myScheme Official Website URL.',
        });
        return;
      }
      updates.verification_status = body.verificationStatus;
      if (!('officialUrlStatus' in body) && !('official_url_status' in body)) {
        updates.official_url_status = body.verificationStatus === 'Verified' ? 'VERIFIED' : 'NEEDS_MANUAL_REVIEW';
      }
      if (body.verificationStatus === 'Verified') {
        updates.verified_date = new Date().toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        });
      }
    }

    if (Object.keys(updates).length === 0) {
      res.status(400).json({ error: 'No valid update fields provided.' });
      return;
    }

    const { data: updated, error: updateErr } = await db
      .from('schemes')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (updateErr || !updated) {
      res.status(400).json({ error: updateErr?.message || 'Could not update scheme in Supabase.' });
      return;
    }

    res.json({ scheme: mapSchemeRowToClient(updated as Record<string, unknown>), dataSource: 'supabase' });
  } catch {
    res.status(502).json({ error: 'Unable to update scheme in Supabase right now.' });
  }
});

// -----------------------------------------------------------------------------
// Admin-only scheme deletion (strictly Supabase)
// -----------------------------------------------------------------------------
router.delete('/admin/schemes/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = String(req.params.id || '').trim();
  if (!id) {
    res.status(400).json({ error: 'Scheme ID is required.' });
    return;
  }
  try {
    const db = getWriteDbClient(req.accessToken!);
    const { data, error } = await db.from('schemes').delete().eq('id', id).select('id').maybeSingle();
    if (error) {
      res.status(isMissingTableError(error) ? 503 : 400).json({
        error: isMissingTableError(error) ? buildMissingTableNotice(error) : error.message,
      });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Scheme not found in Supabase.' });
      return;
    }
    res.json({ ok: true, id });
  } catch {
    res.status(502).json({ error: 'Unable to delete scheme from Supabase right now.' });
  }
});

// -----------------------------------------------------------------------------
// Admin-only bulk CSV / JSON import into Supabase (upsert without duplicates)
// -----------------------------------------------------------------------------
router.post('/admin/schemes/import-csv', requireAuth, requireAdmin, upload.single('file'), async (req, res) => {
  const file = req.file;
  if (!file) {
    res.status(400).json({ error: 'Please attach a CSV or JSON file.' });
    return;
  }

  let rawRecords: Record<string, unknown>[] = [];
  const lowerName = (file.originalname || '').toLowerCase();
  const text = file.buffer.toString('utf8');

  try {
    if (lowerName.endsWith('.json')) {
      const parsed = JSON.parse(text);
      rawRecords = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.schemes) ? parsed.schemes : [];
    } else {
      rawRecords = parseCsv(text, {
        columns: true,
        skip_empty_lines: true,
        bom: true,
        trim: true,
        relax_column_count: true,
      }) as Record<string, unknown>[];
    }
  } catch {
    res.status(400).json({ error: 'Could not parse uploaded file. Check CSV/JSON formatting.' });
    return;
  }

  if (rawRecords.length === 0) {
    res.status(400).json({ error: 'Uploaded file contains no scheme rows.' });
    return;
  }

  const rows: Record<string, unknown>[] = [];
  const rejected: string[] = [];

  for (let i = 0; i < rawRecords.length; i++) {
    const built = buildSchemeInsertFromInput(rawRecords[i], req.authUser!.id);
    if (built.error || !built.row) {
      if (rejected.length < 15) rejected.push(`Row ${i + 1}: ${built.error || 'Invalid row'}`);
      continue;
    }
    rows.push(built.row);
  }

  const { uniqueRows, deduplicatedCount } = deduplicateSchemeRows(rows);
  if (uniqueRows.length === 0) {
    res.status(400).json({
      error: 'No valid schemes found to import.',
      rejected,
    });
    return;
  }

  try {
    const db = getWriteDbClient(req.accessToken!);
    const batchSize = 200;
    let importedCount = 0;

    for (let i = 0; i < uniqueRows.length; i += batchSize) {
      const batch = uniqueRows.slice(i, i + batchSize);
      const { error } = await db.from('schemes').upsert(batch, { onConflict: 'id' });
      if (error) {
        res.status(isMissingTableError(error) ? 503 : 400).json({
          error: isMissingTableError(error)
            ? buildMissingTableNotice(error)
            : `Import stopped at batch ${Math.floor(i / batchSize) + 1}: ${error.message}`,
          importedCount,
          rejected,
        });
        return;
      }
      importedCount += batch.length;
    }

    res.json({
      importedCount,
      deduplicatedCount,
      rejectedCount: rejected.length,
      rejected,
      dataSource: 'supabase',
    });
  } catch {
    res.status(502).json({ error: 'Unable to complete Supabase bulk import right now.' });
  }
});

export default router;
