import fs from 'node:fs';
import path from 'node:path';
import type { CitizenProfile, DatasetMeta, EligibilityStatus, Scheme } from '../src/types.ts';
import { evaluateEligibility } from '../src/utils/eligibility.ts';
import { convertHfDataset } from '../scripts/convert-hf-dataset.ts';

const CSV_PATH = path.resolve(process.cwd(), 'data/Schemes.csv');
const SCHEMES_JSON_PATH = path.resolve(process.cwd(), 'data/schemes.json');
const META_JSON_PATH = path.resolve(process.cwd(), 'data/schemes-meta.json');

interface DatasetCache {
  schemes: Scheme[];
  byId: Map<string, Scheme>;
  meta: DatasetMeta;
  loadedAt: number;
}

let cache: DatasetCache | null = null;

function buildCache(schemes: Scheme[], meta: DatasetMeta): DatasetCache {
  const byId = new Map<string, Scheme>();
  for (const s of schemes) {
    byId.set(s.id.toLowerCase(), s);
    if (s.slug) byId.set(s.slug.toLowerCase(), s);
  }
  return { schemes, byId, meta, loadedAt: Date.now() };
}

function ensureLoaded(): DatasetCache {
  if (cache) return cache;
  if (fs.existsSync(SCHEMES_JSON_PATH) && fs.existsSync(META_JSON_PATH)) {
    const schemes = JSON.parse(fs.readFileSync(SCHEMES_JSON_PATH, 'utf-8')) as Scheme[];
    const meta = JSON.parse(fs.readFileSync(META_JSON_PATH, 'utf-8')) as DatasetMeta;
    cache = buildCache(schemes, meta);
    return cache;
  }
  if (fs.existsSync(CSV_PATH)) {
    console.log('[dataset] data/schemes.json missing — rebuilding automatically from data/Schemes.csv...');
    const { schemes, meta } = convertHfDataset({ writeFiles: true });
    cache = buildCache(schemes, meta);
    return cache;
  }
  throw new Error(
    'Local schemes dataset not found. Ensure data/Schemes.csv or data/schemes.json exists.',
  );
}

export function warmLocalDataset(): void {
  try {
    const loaded = ensureLoaded();
    console.log(`[dataset] Loaded ${loaded.schemes.length} schemes.`);
  } catch (err) {
    console.error('[dataset] Failed to warm local dataset:', err);
  }
}

export function isLocalDatasetAvailable(): boolean {
  return Boolean(cache) || (fs.existsSync(SCHEMES_JSON_PATH) && fs.existsSync(META_JSON_PATH)) || fs.existsSync(CSV_PATH);
}

export function getLocalDatasetMeta(): DatasetMeta {
  return ensureLoaded().meta;
}

export function getLocalSchemeById(id: string): Scheme | null {
  const { byId } = ensureLoaded();
  return byId.get(id.trim().toLowerCase()) || null;
}

export function getAllLocalSchemes(): Scheme[] {
  return ensureLoaded().schemes;
}

export interface LocalSchemeQueryParams {
  search?: string;
  category?: string;
  level?: string; // 'Central' | 'State / UT' | 'State'
  state?: string;
  ministry?: string;
  group?: string;
  occupation?: string;
  age?: number | null;
  ageGroup?: string; // '18-25' | '26-59' | '60+'
  income?: number | null;
  incomeFilter?: string; // 'Up to 2.5L' | 'Up to 8L' | 'No Limit'
  gender?: string;
  residence?: string;
  caste?: string;
  bpl?: boolean;
  disability?: boolean;
  verificationStatus?: string;
  sort?: 'verified' | 'name-asc' | 'name-desc';
  includeInactive?: boolean;
  limit?: number;
  offset?: number;
}

export function queryLocalSchemes(params: LocalSchemeQueryParams) {
  const { schemes, meta } = ensureLoaded();
  const search = (params.search || '').trim().toLowerCase();
  const searchTokens = search ? search.split(/\s+/).filter((tok) => tok.length >= 2) : [];
  const category = (params.category || '').trim();
  const levelRaw = (params.level || '').trim().toLowerCase();
  const state = (params.state || '').trim();
  const ministry = (params.ministry || '').trim().toLowerCase();
  const group = (params.group || '').trim();
  const occupation = (params.occupation || '').trim();
  const ageGroup = (params.ageGroup || '').trim();
  const incomeFilter = (params.incomeFilter || '').trim();
  const gender = (params.gender || '').trim().toLowerCase();
  const residence = (params.residence || '').trim().toLowerCase();
  const caste = (params.caste || '').trim().toUpperCase();
  const limit = Math.max(1, Math.min(200, Math.round(params.limit ?? 24)));
  const offset = Math.max(0, Math.round(params.offset ?? 0));

  const scored: Array<{ scheme: Scheme; score: number }> = [];

  for (const s of schemes) {
    if (!params.includeInactive && !s.active) continue;
    if (params.verificationStatus === 'Verified' || params.verificationStatus === 'Pending') {
      if (s.verificationStatus !== params.verificationStatus) continue;
    }
    if (category && s.category !== category) continue;

    if (levelRaw) {
      const isCentral = s.level === 'Central' || s.state === 'All India';
      if (levelRaw === 'central' && !isCentral) continue;
      if ((levelRaw === 'state' || levelRaw === 'state / ut') && isCentral) continue;
    }

    if (state && state !== 'All India') {
      const stateMatch =
        s.state === 'All India' ||
        s.state.toLowerCase() === state.toLowerCase() ||
        (Array.isArray(s.eligibilityStates) &&
          s.eligibilityStates.some((st) => st === 'All India' || st.toLowerCase() === state.toLowerCase()));
      if (!stateMatch) continue;
    }

    if (ministry && !(s.ministry || '').toLowerCase().includes(ministry)) continue;
    if (group && !s.beneficiaryGroups.includes(group as Scheme['beneficiaryGroups'][number])) continue;

    if (occupation) {
      const occMatch =
        s.allowedOccupations.includes(occupation) ||
        s.allowedOccupations.includes('Other');
      if (!occMatch) continue;
    }

    if (typeof params.age === 'number' && Number.isFinite(params.age)) {
      if (s.hasStructuredAge && (params.age < s.ageMin || params.age > s.ageMax)) continue;
    } else if (ageGroup === '18-25') {
      if (s.hasStructuredAge && (s.ageMax < 18 || s.ageMin > 25)) continue;
    } else if (ageGroup === '26-59') {
      if (s.hasStructuredAge && (s.ageMax < 26 || s.ageMin > 59)) continue;
    } else if (ageGroup === '60+') {
      if (s.hasStructuredAge && s.ageMax < 60) continue;
    }

    if (typeof params.income === 'number' && Number.isFinite(params.income)) {
      if (s.hasStructuredIncome && s.incomeMax !== null && params.income > s.incomeMax) continue;
    } else if (incomeFilter === 'Up to 2.5L') {
      if (s.incomeMax !== null && s.incomeMax > 250000) continue;
    } else if (incomeFilter === 'Up to 8L') {
      if (s.incomeMax !== null && s.incomeMax > 800000) continue;
    } else if (incomeFilter === 'No Limit') {
      if (s.incomeMax !== null) continue;
    }

    if (gender === 'female' || gender === 'male') {
      if (s.eligibilityGender && s.eligibilityGender !== 'all' && s.eligibilityGender !== gender) continue;
    }

    if (residence === 'rural' || residence === 'urban') {
      if (s.eligibilityResidence && s.eligibilityResidence !== 'both' && s.eligibilityResidence !== residence) continue;
    }

    if (caste && ['SC', 'ST', 'OBC', 'GENERAL'].includes(caste)) {
      if (
        Array.isArray(s.eligibilityCaste) &&
        s.eligibilityCaste.length > 0 &&
        !s.eligibilityCaste.some((c) => c.toUpperCase() === caste)
      ) {
        continue;
      }
    }

    if (params.bpl && !s.eligibilityBpl) continue;
    if (params.disability && !s.eligibilityDisability) continue;

    const hasOfficial = s.officialUrlStatus === 'VERIFIED' || (s.verificationStatus === 'Verified' && Boolean(s.officialUrl));
    const hasPortal = s.applicationUrlStatus === 'VERIFIED' && Boolean(s.applicationUrl);
    const verificationBoost =
      (hasOfficial && hasPortal ? 200 : hasOfficial || hasPortal ? 120 : 0) +
      (s.isSelected200 ? 30 : 0);

    let score = verificationBoost;
    if (searchTokens.length > 0) {
      const nameLower = s.name.toLowerCase();
      const hay = `${nameLower} ${s.shortName.toLowerCase()} ${(s.ministry || '').toLowerCase()} ${s.department.toLowerCase()} ${s.state.toLowerCase()} ${s.category.toLowerCase()} ${(s.rawCategory || '').toLowerCase()} ${s.description.toLowerCase()} ${s.tags.join(' ').toLowerCase()} ${(s.beneficiaryTypeRaw || '').toLowerCase()}`;
      let allMatch = true;
      for (const tok of searchTokens) {
        if (nameLower.includes(tok)) {
          score += 50;
        } else if (hay.includes(tok)) {
          score += 15;
        } else {
          allMatch = false;
          break;
        }
      }
      if (!allMatch) continue;
    } else {
      score += (s.criteriaHighlights.length > 0 ? 5 : 0);
    }

    scored.push({ scheme: s, score });
  }

  if (params.sort === 'name-asc') {
    scored.sort((a, b) => a.scheme.name.localeCompare(b.scheme.name));
  } else if (params.sort === 'name-desc') {
    scored.sort((a, b) => b.scheme.name.localeCompare(a.scheme.name));
  } else {
    scored.sort((a, b) => b.score - a.score || a.scheme.name.localeCompare(b.scheme.name));
  }

  const total = scored.length;
  const pageItems = scored.slice(offset, offset + limit).map((x) => x.scheme);

  return {
    schemes: pageItems,
    count: pageItems.length,
    total,
    limit,
    offset,
    meta,
  };
}

export function matchLocalSchemesForProfile(
  profile: CitizenProfile,
  options: {
    statusFilter?: EligibilityStatus | 'all';
    state?: string;
    category?: string;
    level?: string;
    search?: string;
    language?: 'en' | 'hi' | 'mr';
    limit?: number;
    offset?: number;
  },
) {
  const { schemes, meta } = ensureLoaded();
  const lang = options.language || 'en';
  const statusFilter = options.statusFilter || 'all';
  const search = (options.search || '').trim().toLowerCase();
  const limit = Math.max(1, Math.min(100, Math.round(options.limit ?? 20)));
  const offset = Math.max(0, Math.round(options.offset ?? 0));

  let eligibleCount = 0;
  let potentialCount = 0;
  let notEligibleCount = 0;

  const evaluated: Array<{
    scheme: Scheme;
    assessment: ReturnType<typeof evaluateEligibility>;
    rankScore: number;
  }> = [];

  const interestedGroups = new Set(profile.interestedGroups || []);
  const interestedCategories = new Set(profile.interestedCategories || []);

  for (const s of schemes) {
    if (!s.active) continue;
    if (options.category && s.category !== options.category) continue;
    if (options.level === 'Central' && s.level !== 'Central') continue;
    if (options.level === 'State' && s.level === 'Central') continue;
    if (options.state && options.state !== 'All India') {
      const eligStates = Array.isArray(s.eligibilityStates) ? s.eligibilityStates : [];
      const matchesState =
        s.state === 'All India' ||
        s.state === options.state ||
        eligStates.includes('All India') ||
        eligStates.includes(options.state);
      if (!matchesState) continue;
    }
    if (search) {
      const hay = `${s.name} ${s.department} ${s.ministry || ''} ${s.state} ${s.category} ${s.description}`.toLowerCase();
      if (!hay.includes(search)) continue;
    }

    const assessment = evaluateEligibility(s, profile, lang);
    if (assessment.status === 'eligible') eligibleCount++;
    else if (assessment.status === 'potential') potentialCount++;
    else notEligibleCount++;

    if (statusFilter !== 'all' && assessment.status !== statusFilter) continue;

    // Deterministic relevance ranking based on actual matching rules & profile alignment
    let rankScore = 0;
    if (assessment.status === 'eligible') rankScore += 1000;
    else if (assessment.status === 'potential') rankScore += 500;

    rankScore += assessment.matchedCount * 40;
    rankScore -= assessment.unmatchedCount * 80;
    if (s.state !== 'All India' && profile.state && s.state.toLowerCase() === profile.state.toLowerCase()) {
      rankScore += 60;
    }
    if (interestedCategories.has(s.category)) rankScore += 50;
    for (const g of s.beneficiaryGroups) {
      if (interestedGroups.has(g)) rankScore += 40;
    }
    if (s.officialUrlStatus === 'VERIFIED' || s.verificationStatus === 'Verified') rankScore += 20;
    if (s.applicationUrlStatus === 'VERIFIED' && s.applicationUrl) rankScore += 15;
    if (s.isSelected200) rankScore += 10;
    if (s.criteriaHighlights.length > 0) rankScore += 10;

    evaluated.push({ scheme: s, assessment, rankScore });
  }

  evaluated.sort((a, b) => b.rankScore - a.rankScore || a.scheme.name.localeCompare(b.scheme.name));

  const page = evaluated.slice(offset, offset + limit).map(({ scheme, assessment }) => ({
    scheme,
    assessment,
  }));

  return {
    items: page,
    totalFiltered: evaluated.length,
    counts: {
      total: eligibleCount + potentialCount + notEligibleCount,
      eligible: eligibleCount,
      potential: potentialCount,
      notEligible: notEligibleCount,
    },
    limit,
    offset,
    meta,
  };
}

const REGIONAL_SYNONYMS: Array<[RegExp, string[]]> = [
  [/महाराष्ट्र|महा/u, ['maharashtra']],
  [/गुजरात/u, ['gujarat']],
  [/उत्तर\s*प्रदेश|यूपी/u, ['uttar pradesh']],
  [/मध्य\s*प्रदेश|एमपी/u, ['madhya pradesh']],
  [/राजस्थान/u, ['rajasthan']],
  [/कर्नाटक/u, ['karnataka']],
  [/तमिलनाडु|तमिळनाडू/u, ['tamil nadu']],
  [/केरल|केरळ/u, ['kerala']],
  [/बिहार/u, ['bihar']],
  [/झारखंड/u, ['jharkhand']],
  [/ओडिशा|उड़ीसा/u, ['odisha']],
  [/असम/u, ['assam']],
  [/पंजाब/u, ['punjab']],
  [/हरियाणा/u, ['haryana']],
  [/दिल्ली/u, ['delhi']],
  [/तेलंगाना|तेलंगणा/u, ['telangana']],
  [/आंध्र\s*प्रदेश/u, ['andhra pradesh']],
  [/पश्चिम\s*बंगाल/u, ['west bengal']],
  [/उत्तराखंड/u, ['uttarakhand']],
  [/हिमाचल/u, ['himachal pradesh']],
  [/छत्तीसगढ़|छत्तीसगढ/u, ['chhattisgarh']],
  [/गोवा/u, ['goa']],
  [/सिक्किम/u, ['sikkim']],
  [/पुदुचेरी|पुद्दुचेरी/u, ['puducherry']],
  [/किसान|शेतकरी|कृषि|कृषी|शेती|पीक|खेत/u, ['farmer', 'agriculture', 'kisan', 'crop']],
  [/छात्रवृत्ति|शिष्यवृत्ती|स्कॉलरशिप|विद्यार्थी|छात्र|शिक्षा|शिक्षण/u, ['scholarship', 'student', 'education']],
  [/पेंशन|पेन्शन|वृद्ध|वरिष्ठ|ज्येष्ठ/u, ['pension', 'senior', 'old age']],
  [/महिला|स्त्री|लड़की|मुलगी|बाल|मातृ|बेटी/u, ['women', 'girl', 'child', 'mahila', 'maternity']],
  [/स्वास्थ्य|आरोग्य|बीमा|विमा|अस्पताल|चिकित्सा|उपचार/u, ['health', 'insurance', 'medical', 'ayushman']],
  [/आवास|घरकुल|मकान|घर/u, ['housing', 'awas', 'house']],
  [/दिव्यांग|विकलांग|अपंग/u, ['disability', 'disabled', 'divyang', 'pwd']],
  [/रोजगार|नौकरी|कौशल|प्रशिक्षण|बेरोजगार/u, ['employment', 'skill', 'training', 'unemployed']],
  [/व्यवसाय|कर्ज|ऋण|लोन|उद्यम|स्टार्टअप/u, ['loan', 'business', 'startup', 'msme', 'mudra']],
];

// Retrieve the top relevant real schemes for the Gemini AI Assistant knowledge base
export function searchRelevantSchemesForPrompt(
  query: string,
  profileSummary: string,
  maxSchemes = 15,
): Scheme[] {
  const { schemes } = ensureLoaded();
  const rawCombined = `${query} ${profileSummary}`.toLowerCase();
  const expandedTerms: string[] = [];
  for (const [pattern, mapped] of REGIONAL_SYNONYMS) {
    if (pattern.test(rawCombined)) {
      expandedTerms.push(...mapped);
    }
  }
  const qLower = `${rawCombined} ${expandedTerms.join(' ')}`;

  const stopWords = new Set([
    'the', 'and', 'for', 'what', 'which', 'how', 'can', 'are', 'scheme', 'schemes',
    'government', 'tell', 'about', 'with', 'that', 'this', 'from', 'कौन', 'क्या', 'लिए',
    'योजना', 'योजनाएं', 'योजनाएँ', 'सांगा', 'कोणती', 'आहेत', 'साठी', 'बद्दल', 'माहिती',
  ]);
  const tokens = Array.from(
    new Set(
      `${query} ${expandedTerms.join(' ')}`
        .toLowerCase()
        .replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 3 && !stopWords.has(w)),
    ),
  );

  const stateHint = ensureLoaded().meta.facets.states.find(
    (st) => st !== 'All India' && qLower.includes(st.toLowerCase()),
  );

  const scored: Array<{ scheme: Scheme; score: number }> = [];

  for (const s of schemes) {
    if (!s.active) continue;
    let score = 0;
    const nameLower = s.name.toLowerCase();
    const hay = `${nameLower} ${(s.ministry || '').toLowerCase()} ${s.department.toLowerCase()} ${s.category.toLowerCase()} ${s.state.toLowerCase()} ${s.beneficiaryGroups.join(' ').toLowerCase()} ${s.description.toLowerCase()} ${s.tags.join(' ').toLowerCase()}`;

    for (const tok of tokens) {
      if (nameLower.includes(tok)) score += 12;
      else if (hay.includes(tok)) score += 4;
    }

    if (stateHint) {
      const eligStates = Array.isArray(s.eligibilityStates) ? s.eligibilityStates : [];
      if (s.state === stateHint || eligStates.includes(stateHint)) score += 10;
      else if (s.state === 'All India') score += 3;
    }

    if (/pm[-\s]?kisan/.test(qLower) && nameLower.includes('kisan')) score += 10;
    if (/ayushman|pm-jay|health|insurance|medical/.test(qLower) && s.category === 'Healthcare') score += 4;
    if (/scholar|student|education/.test(qLower) && s.category === 'Education & Scholarships') score += 4;
    if (/pension|senior|old age/.test(qLower) && s.category === 'Senior Citizens') score += 4;
    if (/women|woman|girl|ladki|mahila/.test(qLower) && s.category === 'Women & Child Welfare') score += 4;
    if (/farmer|agri|crop|kisan/.test(qLower) && s.category === 'Agriculture & Farmers') score += 4;
    if (/disab|pwd|divyang/.test(qLower) && s.category === 'Disability & Social Security') score += 4;
    if (/loan|mudra|business|startup|msme/.test(qLower) && s.category === 'Business & Entrepreneurship') score += 4;
    if (/housing|awas|house/.test(qLower) && s.category === 'Housing & Infrastructure') score += 4;
    if (/employment|skill|training|unemployed/.test(qLower) && s.category === 'Employment & Skill Development') score += 4;

    if (score > 0) {
      scored.push({ scheme: s, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.scheme.name.localeCompare(b.scheme.name));
  return scored.slice(0, maxSchemes).map((x) => x.scheme);
}

export function addOrUpdateLocalScheme(scheme: Scheme): Scheme {
  const loaded = ensureLoaded();
  const key = scheme.id.toLowerCase();
  const idx = loaded.schemes.findIndex((s) => s.id.toLowerCase() === key);
  if (idx >= 0) {
    loaded.schemes[idx] = scheme;
  } else {
    loaded.schemes.unshift(scheme);
  }
  loaded.byId.set(key, scheme);
  return scheme;
}

export function deleteLocalScheme(id: string): boolean {
  const loaded = ensureLoaded();
  const key = id.trim().toLowerCase();
  const idx = loaded.schemes.findIndex((s) => s.id.toLowerCase() === key);
  if (idx < 0) return false;
  loaded.schemes.splice(idx, 1);
  loaded.byId.delete(key);
  return true;
}
