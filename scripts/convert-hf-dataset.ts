import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse } from 'csv-parse/sync';
import type {
  BeneficiaryGroup,
  DatasetMeta,
  DocumentRequirement,
  Scheme,
  SchemeCategory,
  SocialCategory,
} from '../src/types.ts';

const CSV_PATH = path.resolve(process.cwd(), 'data/Schemes.csv');
const OUT_SCHEMES = path.resolve(process.cwd(), 'data/schemes.json');
const OUT_META = path.resolve(process.cwd(), 'data/schemes-meta.json');

const ALL_CATEGORIES: SchemeCategory[] = [
  'Education & Scholarships',
  'Agriculture & Farmers',
  'Women & Child Welfare',
  'Employment & Skill Development',
  'Healthcare',
  'Housing & Infrastructure',
  'Senior Citizens',
  'Business & Entrepreneurship',
  'Disability & Social Security',
];

const ALL_OCCUPATIONS = [
  'Student',
  'Farmer',
  'Salaried Employee',
  'Self-employed',
  'Unemployed',
  'Business Owner',
  'Senior Citizen',
  'Other',
];

function cleanNullStr(val: unknown): string {
  if (val === null || val === undefined) return '';
  const s = String(val).trim();
  if (!s) return '';
  const lower = s.toLowerCase();
  if (lower === 'null' || lower === 'none' || lower === 'nan' || lower === 'n/a' || lower === 'undefined') {
    return '';
  }
  return s;
}

function cleanText(val: unknown): string {
  const s = cleanNullStr(val);
  if (!s) return '';
  return s
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?(?:p|div|li|ul|ol|strong|em|b|i|h[1-6]|span|a)[^>]*>/gi, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\*{2,}/g, '')
    .replace(/^>\s*/gm, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function validateHttpUrl(raw: unknown): { url: string; domain: string } | null {
  const s = cleanNullStr(raw);
  if (!s) return null;
  try {
    const parsed = new URL(s);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    if (!parsed.hostname || !parsed.hostname.includes('.')) return null;
    return {
      url: parsed.toString(),
      domain: parsed.hostname.replace(/^www\./, ''),
    };
  } catch {
    return null;
  }
}

function parseJsonStringArray(raw: unknown): string[] {
  const s = cleanNullStr(raw);
  if (!s || s === '[]') return [];
  if (s.startsWith('[')) {
    try {
      const parsed = JSON.parse(s) as unknown;
      if (Array.isArray(parsed)) {
        return parsed.map((x) => cleanNullStr(x)).filter(Boolean);
      }
    } catch {
      // fall through
    }
  }
  return s
    .split(',')
    .map((x) => x.replace(/["'[\]]/g, '').trim())
    .filter(Boolean);
}

function normalizeState(raw: string): string {
  const s = cleanNullStr(raw);
  if (!s || /^central$/i.test(s) || /^all$/i.test(s) || /^all\s*india$/i.test(s)) {
    return 'All India';
  }
  const map: Record<string, string> = {
    'dadra & nagar haveli and daman & diu': 'Dadra and Nagar Haveli and Daman and Diu',
    'jammu & kashmir': 'Jammu and Kashmir',
    'andaman & nicobar islands': 'Andaman and Nicobar Islands',
    'andaman and nicobar': 'Andaman and Nicobar Islands',
    'nct of delhi': 'Delhi',
    'orissa': 'Odisha',
    'pondicherry': 'Puducherry',
    'uttaranchal': 'Uttarakhand',
  };
  return map[s.toLowerCase()] || s;
}

function normalizeMinistry(raw: string): string {
  const s = cleanNullStr(raw);
  if (!s) return '';
  // Normalize inconsistent casing like "Ministry Of Finance" -> "Ministry of Finance"
  return s
    .replace(/\bOf\b/g, 'of')
    .replace(/\bAnd\b/g, 'and')
    .replace(/\bFor\b/g, 'for')
    .replace(/\bThe\b/g, 'the')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeCategory(rawCategory: string, name: string, description: string, eligibility: string): SchemeCategory {
  const catLower = rawCategory.toLowerCase();
  const hay = `${rawCategory} ${name} ${description}`.toLowerCase();

  if (catLower.includes('education') || catLower.includes('learning')) return 'Education & Scholarships';
  if (catLower.includes('agriculture') || catLower.includes('rural')) {
    if (/\b(old age|pension|senior citizen)\b/i.test(hay)) return 'Senior Citizens';
    return 'Agriculture & Farmers';
  }
  if (catLower.includes('women and child')) return 'Women & Child Welfare';
  if (catLower.includes('health')) return 'Healthcare';
  if (catLower.includes('housing') || catLower.includes('shelter') || catLower.includes('transport') || catLower.includes('utility')) {
    return 'Housing & Infrastructure';
  }
  if (catLower.includes('business') || catLower.includes('entrepreneur') || catLower.includes('banking')) {
    return 'Business & Entrepreneurship';
  }
  if (catLower.includes('skill') || catLower.includes('employment')) return 'Employment & Skill Development';
  if (catLower.includes('social welfare')) {
    if (/\b(disabil|divyang|pwd|handicap|udid|blind|deaf|orthopaed)/i.test(`${name} ${description} ${eligibility}`)) {
      return 'Disability & Social Security';
    }
    if (/\b(senior citizen|old age|elderly|widow pension|vriddha)\b/i.test(`${name} ${description} ${eligibility}`)) {
      return 'Senior Citizens';
    }
    if (/\b(women|woman|girl|mahila|widow|beti|matern)/i.test(`${name} ${description}`)) {
      return 'Women & Child Welfare';
    }
    return 'Disability & Social Security';
  }

  // Fallback keyword mapping for remaining categories (Sports, Science/IT, Travel, Public Safety)
  if (/scholar|student|school|college|tuition|fellowship|phd|university|academic/.test(hay)) return 'Education & Scholarships';
  if (/farm|kisan|crop|fisherm|dairy|livestock|irrigation/.test(hay)) return 'Agriculture & Farmers';
  if (/women|woman|girl|widow|matern|child|mahila/.test(hay)) return 'Women & Child Welfare';
  if (/disabil|divyang|pwd|handicap|udid/.test(hay)) return 'Disability & Social Security';
  if (/senior|old age|elder|pension/.test(hay)) return 'Senior Citizens';
  if (/health|medical|hospital|clinic|insurance/.test(hay)) return 'Healthcare';
  if (/housing|home|house|solar|electricity|water|sanitation/.test(hay)) return 'Housing & Infrastructure';
  if (/startup|loan|msme|enterprise|artisan|business|credit|subsidy/.test(hay)) return 'Business & Entrepreneurship';
  return 'Employment & Skill Development';
}

function deriveBeneficiaryGroups(
  btypeRaw: string,
  rawCategory: string,
  name: string,
  description: string,
  eligText: string,
  gender: 'all' | 'female' | 'male',
  hasDisability: boolean,
  hasBpl: boolean,
  ageMin: number | null,
): BeneficiaryGroup[] {
  const groups = new Set<BeneficiaryGroup>();
  const hay = `${btypeRaw} ${rawCategory} ${name} ${description} ${eligText}`.toLowerCase();

  if (/\b(student|scholar|school|college|undergraduate|postgraduate|phd|fellowship|tuition)\b/.test(hay)) {
    groups.add('Students');
  }
  if (/\b(farmer|kisan|agricultur|crop|fisherm|dairy|livestock|horticultur|kheti)\b/.test(hay)) {
    groups.add('Farmers');
  }
  if (gender === 'female' || /\b(women|woman|girl|widow|mahila|female|matern|pregnant|lactating)\b/.test(hay)) {
    groups.add('Women');
  }
  if ((ageMin !== null && ageMin >= 60) || /\b(senior citizen|old age|elderly|aged 60|vriddha)\b/.test(hay)) {
    groups.add('Senior Citizens');
  }
  if (/\b(unemploy|job seeker|rozgar|employment guarantee|apprentice)\b/.test(hay)) {
    groups.add('Unemployed Citizens');
  }
  if (/\b(business|entrepreneur|startup|msme|artisan|craftsperson|self-employ|industr|micro enterprise|shg)\b/.test(hay)) {
    groups.add('Entrepreneurs');
  }
  if (hasBpl || /\b(bpl|ews|below poverty line|economically weaker|low income|poor family|indigent|antyodaya)\b/.test(hay)) {
    groups.add('Economically Weaker Sections');
  }
  if (hasDisability || /\b(disabil|divyang|pwd|differently abled|handicap|udid|visually impaired|hearing impaired|benchmark disability)\b/.test(hay)) {
    groups.add('Persons with Disabilities');
  }

  return Array.from(groups);
}

function deriveAllowedOccupations(
  groups: BeneficiaryGroup[],
  name: string,
  description: string,
  eligText: string,
  category: SchemeCategory,
): string[] {
  const hay = `${name} ${description} ${eligText}`.toLowerCase();
  const occs = new Set<string>();

  // Only restrict narrowly when wording strongly targets a single occupation; otherwise keep broad!
  const isStrictStudent = category === 'Education & Scholarships' || (/\bstudent\b/.test(hay) && /\benrolled|studying|school|college\b/.test(hay));
  const isStrictFarmer = /\bfarmer|kisan|landholding|cultivat|fisherm\b/.test(hay) && !/\bany citizen|all citizens\b/.test(hay);
  const isStrictBusiness = /\bentrepreneur|industrial unit|enterprise|msme|startup|manufacturer\b/.test(hay);

  if (isStrictStudent) occs.add('Student');
  if (isStrictFarmer) occs.add('Farmer');
  if (isStrictBusiness) {
    occs.add('Business Owner');
    occs.add('Self-employed');
  }
  if (groups.includes('Senior Citizens')) occs.add('Senior Citizen');
  if (groups.includes('Unemployed Citizens')) occs.add('Unemployed');

  if (occs.size === 0 || /\b(any citizen|all citizens|individual|family|resident)\b/.test(hay)) {
    return ALL_OCCUPATIONS;
  }
  return Array.from(occs);
}

function splitBullets(raw: string, maxItems = 20): string[] {
  if (!raw) return [];
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.replace(/^(?:[-•*]|step\s*\d+[:.\-]?|\d+[.)])\s*/i, '').trim())
    .filter((l) => l.length >= 3);
  return lines.slice(0, maxItems);
}

function parseApplicationSteps(raw: string): { mode?: string; steps: string[] } {
  if (!raw) return { steps: [] };
  let mode: string | undefined;
  let body = raw;
  const modeMatch = raw.match(/^\s*\[(Online|Offline|Online\s*(?:&|and|\/)\s*Offline|Both)\]\s*/i);
  if (modeMatch) {
    const m = modeMatch[1].trim();
    mode = /both/i.test(m) ? 'Online & Offline' : m;
    body = raw.slice(modeMatch[0].length);
  }
  const steps = body
    .split(/\r?\n/)
    .map((l) => l.replace(/^(?:Step\s*0?\d+[:.\-]?|[-•*]|\d+[.)])\s*/i, '').trim())
    .filter((l) => l.length >= 4 && !/^(Online|Offline|Registration)\s*:?$/i.test(l))
    .slice(0, 20);
  return { mode, steps };
}

function parseDocuments(raw: string, schemeId: string): DocumentRequirement[] {
  if (!raw) return [];
  const lines = splitBullets(raw, 25);
  return lines.map((line, idx) => ({
    id: `${schemeId}-d${idx + 1}`,
    category: /aadhaar|pan|voter|id\b|identity|passport/i.test(line)
      ? 'Identity Proof'
      : /income|bpl|ration/i.test(line)
        ? 'Income / BPL Proof'
        : /caste|category|sc\/st|obc|ews/i.test(line)
          ? 'Category Certificate'
          : /domicile|resid|address/i.test(line)
            ? 'Address Proof'
            : /bank|passbook|ifsc|account/i.test(line)
              ? 'Bank Proof'
              : /disability|udid|medical/i.test(line)
                ? 'Medical / Disability Proof'
                : /marksheet|bonafide|degree|certificate|education|school|college/i.test(line)
                  ? 'Education Proof'
                  : /photo/i.test(line)
                    ? 'Photograph'
                    : 'Supporting Document',
    name: line.slice(0, 220),
    required: !/\b(optional|if applicable|where applicable)\b/i.test(line),
    defaultReady: false,
    howToObtain: 'Confirm exact issuance authority and format on the official government website.',
  }));
}

function makeShortName(name: string): string {
  const cleaned = name.replace(/^["'\s]+|["'\s]+$/g, '').replace(/\s+/g, ' ').trim();
  if (cleaned.length <= 76) return cleaned;
  return `${cleaned.slice(0, 73).trim()}…`;
}

function makeBenefitSummary(benefits: string): string {
  if (!benefits) return 'Refer to the official government notice for full benefit details.';
  const firstMeaningful = benefits
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-•*]\s*/, '').trim())
    .find((l) => l.length >= 8);
  const base = (firstMeaningful || benefits).replace(/\s+/g, ' ').trim();
  return base.length > 180 ? `${base.slice(0, 177).trim()}…` : base;
}

function normalizeCastes(raw: string): SocialCategory[] {
  const items = parseJsonStringArray(raw);
  const valid = new Set<SocialCategory>();
  for (const item of items) {
    const up = item.toUpperCase();
    if (up === 'SC') valid.add('SC');
    else if (up === 'ST') valid.add('ST');
    else if (up === 'OBC') valid.add('OBC');
    else if (up === 'GENERAL') valid.add('General');
  }
  return Array.from(valid);
}

function formatDateLabel(scrapedAt: string): string {
  const d = new Date(scrapedAt);
  if (Number.isNaN(d.getTime())) return 'Jul 2026';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function convertHfDataset(options?: { writeFiles?: boolean }): {
  schemes: Scheme[];
  meta: DatasetMeta;
} {
  const writeFiles = options?.writeFiles !== false;
  if (!fs.existsSync(CSV_PATH)) {
    throw new Error(`CSV file not found at ${CSV_PATH}`);
  }

  const rawCsv = fs.readFileSync(CSV_PATH, 'utf-8');
  const records = parse(rawCsv, {
    columns: true,
    skip_empty_lines: true,
    bom: true,
    relax_quotes: true,
    relax_column_count: true,
  }) as Record<string, string>[];

  const bySlug = new Map<string, { score: number; scheme: Scheme }>();
  const seenNames = new Map<string, string>();
  let duplicatesRemoved = 0;

  for (const r of records) {
    const rawSlug = cleanNullStr(r.slug).toLowerCase();
    const nameClean = cleanText(r.name).replace(/^["'\s]+|["'\s]+$/g, '').replace(/\s+/g, ' ').trim();
    if (!rawSlug || !nameClean) continue;

    const description = cleanText(r.description);
    const ministry = normalizeMinistry(r.ministry || '');
    const department = cleanNullStr(r.department) || ministry || 'Government Department';
    const rawState = cleanNullStr(r.state);
    const isCentral = /^central$/i.test(rawState) || /^all$/i.test(rawState) || /^all\s*india$/i.test(rawState);
    const state = normalizeState(rawState);

    const eligStatesRaw = parseJsonStringArray(r.eligibility_state).map(normalizeState);
    const eligibilityStates = eligStatesRaw.length > 0 ? Array.from(new Set(eligStatesRaw)) : [state];

    const rawCategory = cleanNullStr(r.category);
    const eligText = cleanText(r.eligibility_text);
    const category = normalizeCategory(rawCategory, nameClean, description, eligText);

    const beneficiaryTypeRaw = cleanNullStr(r.beneficiary_type);
    const benefitsClean = cleanText(r.benefits);
    const appProcRaw = cleanText(r.application_process);
    const docsRaw = cleanText(r.documents_required);
    const scrapedAt = cleanNullStr(r.scraped_at);

    // Structured eligibility parsing (never invent missing numbers!)
    const ageMinRaw = cleanNullStr(r.eligibility_age_min);
    const ageMaxRaw = cleanNullStr(r.eligibility_age_max);
    const parsedAgeMin = ageMinRaw !== '' && Number.isFinite(Number(ageMinRaw)) ? Math.max(0, Math.min(120, Math.round(Number(ageMinRaw)))) : null;
    const parsedAgeMax = ageMaxRaw !== '' && Number.isFinite(Number(ageMaxRaw)) ? Math.max(0, Math.min(120, Math.round(Number(ageMaxRaw)))) : null;
    const hasStructuredAge = parsedAgeMin !== null || parsedAgeMax !== null;
    const ageMin = parsedAgeMin ?? 0;
    const ageMax = parsedAgeMax !== null && parsedAgeMax >= ageMin ? parsedAgeMax : 120;

    const ageGroup: Scheme['ageGroup'] =
      ageMin >= 60 ? '60+' : ageMax <= 25 && ageMax > 0 ? '18-25' : ageMin >= 18 && ageMax < 60 ? '26-59' : 'All Ages';

    const incomeRaw = cleanNullStr(r.eligibility_income_max);
    const parsedIncome = incomeRaw !== '' && Number.isFinite(Number(incomeRaw)) && Number(incomeRaw) > 0
      ? Math.round(Number(incomeRaw))
      : null;
    const hasStructuredIncome = parsedIncome !== null;
    const incomeFilter: Scheme['incomeFilter'] =
      parsedIncome !== null ? (parsedIncome <= 250000 ? 'Up to 2.5L' : parsedIncome <= 800000 ? 'Up to 8L' : 'No Limit') : 'No Limit';

    const genderRaw = cleanNullStr(r.eligibility_gender).toLowerCase();
    const eligibilityGender: 'all' | 'female' | 'male' =
      genderRaw === 'female' ? 'female' : genderRaw === 'male' ? 'male' : 'all';
    const genderRestriction: 'Female' | 'Male' | undefined =
      eligibilityGender === 'female' ? 'Female' : eligibilityGender === 'male' ? 'Male' : undefined;

    const eligibilityCaste = normalizeCastes(r.eligibility_caste || '');
    const resRaw = cleanNullStr(r.eligibility_residence).toLowerCase();
    const eligibilityResidence: 'both' | 'rural' | 'urban' =
      resRaw === 'rural' ? 'rural' : resRaw === 'urban' ? 'urban' : 'both';

    const eligibilityDisability = cleanNullStr(r.eligibility_disability).toLowerCase() === 'true';
    const eligibilityBpl = cleanNullStr(r.eligibility_bpl).toLowerCase() === 'true';

    const beneficiaryGroups = deriveBeneficiaryGroups(
      beneficiaryTypeRaw,
      rawCategory,
      nameClean,
      description,
      eligText,
      eligibilityGender,
      eligibilityDisability,
      eligibilityBpl,
      parsedAgeMin,
    );

    const allowedOccupations = deriveAllowedOccupations(beneficiaryGroups, nameClean, description, eligText, category);

    // Preserve official_url and apply_url separately — validate both strictly
    const officialValid = validateHttpUrl(r.official_url);
    let applyValid = validateHttpUrl(r.apply_url);
    if (applyValid) {
      if (/^cms\.myscheme\.gov\.in$/i.test(applyValid.domain)) {
        // Broken private CMS admin link (HTTP 403)
        applyValid = null;
      } else if (/source=myscheme/i.test(applyValid.url)) {
        const cleanedUrl = applyValid.url.replace(/[&?]source=myscheme\b/i, '');
        applyValid = { ...applyValid, url: cleanedUrl };
      }
    }

    const { mode: applicationMode, steps: applicationSteps } = parseApplicationSteps(appProcRaw);
    const documents = parseDocuments(docsRaw, rawSlug);
    const eligibilityBullets = splitBullets(eligText, 20);
    const benefitSummary = makeBenefitSummary(benefitsClean);

    // Review flags: transparently mark incomplete / unverified snapshot records
    const reviewFlags: string[] = [];
    if (!description) reviewFlags.push('missing_description');
    if (!benefitsClean) reviewFlags.push('missing_benefits');
    if (!eligText) reviewFlags.push('missing_eligibility_text');
    if (documents.length === 0) reviewFlags.push('missing_documents');
    if (applicationSteps.length === 0) reviewFlags.push('missing_application_steps');
    if (!applyValid) reviewFlags.push('missing_or_invalid_apply_url');
    if (!officialValid) reviewFlags.push('missing_official_url');
    if (!hasStructuredAge && !hasStructuredIncome && !genderRestriction && eligibilityCaste.length === 0 && !eligibilityDisability && !eligibilityBpl && eligibilityResidence === 'both') {
      reviewFlags.push('unstructured_eligibility_only');
    }

    const officialPortalUrl = officialValid?.url || applyValid?.url || 'https://www.myscheme.gov.in/';
    const officialDomain = officialValid?.domain || applyValid?.domain || 'myscheme.gov.in';

    const tags = Array.from(
      new Set([
        ...rawCategory.split(',').map((x) => x.trim()).filter(Boolean),
        ...beneficiaryGroups,
        isCentral ? 'Central' : state,
      ]),
    ).slice(0, 12);

    const scheme: Scheme = {
      id: rawSlug,
      slug: rawSlug,
      name: nameClean,
      shortName: makeShortName(nameClean),
      ministry: ministry || undefined,
      department,
      category,
      rawCategory: rawCategory || undefined,
      beneficiaryGroups,
      beneficiaryTypeRaw: beneficiaryTypeRaw || undefined,
      state,
      level: isCentral ? 'Central' : 'State / UT',
      applicationMode,
      ageGroup,
      ageMin,
      ageMax,
      occupation: allowedOccupations[0] || 'Other',
      allowedOccupations,
      genderRestriction,
      eligibilityGender,
      eligibilityCaste,
      eligibilityResidence,
      eligibilityStates,
      eligibilityDisability,
      eligibilityBpl,
      requiresDisability: eligibilityDisability,
      requiresEws: eligibilityBpl,
      allowedSocialCategories: eligibilityCaste.length > 0 ? eligibilityCaste : undefined,
      incomeFilter,
      incomeMax: parsedIncome,
      educationFilter: 'Any',
      educationRequirementText: 'Refer to eligibility description below',
      benefitSummary,
      benefitFull: benefitsClean || undefined,
      benefitCards: benefitsClean
        ? [
            {
              label: 'Key Scheme Benefits',
              value: benefitSummary.length > 68 ? `${benefitSummary.slice(0, 65)}…` : benefitSummary,
              detail: benefitsClean.slice(0, 600),
            },
          ]
        : [],
      description: description || `${nameClean} — ${department}.`,
      overview: description || `${nameClean} — ${department}.`,
      objectives: [],
      schemeType: isCentral ? 'Central Government Scheme' : `${state} Government Scheme`,
      eligibilityBullets,
      criteriaHighlights: [
        ...(hasStructuredAge ? [`Age: ${ageMin}${parsedAgeMax !== null ? `–${ageMax}` : '+'} yrs`] : []),
        ...(parsedIncome !== null ? [`Income ≤ ₹${parsedIncome.toLocaleString('en-IN')}`] : []),
        ...(genderRestriction ? [`${genderRestriction} applicants`] : []),
        ...(eligibilityCaste.length > 0 ? [eligibilityCaste.join(' / ')] : []),
        ...(eligibilityResidence !== 'both' ? [`${eligibilityResidence === 'rural' ? 'Rural' : 'Urban'} residents`] : []),
        ...(eligibilityDisability ? ['PwD eligible'] : []),
        ...(eligibilityBpl ? ['BPL households'] : []),
      ],
      eligibilityText: eligText || undefined,
      documents,
      applicationSteps,
      deadline: 'Refer to official notification',
      importantConditions: 'Dataset snapshot (unverified). Confirm latest terms, dates, and final eligibility on the official government website before applying.',
      officialPortalUrl,
      officialDomain,
      applyUrl: applyValid?.url,
      mySchemeUrl: officialValid?.url.includes('myscheme.gov.in') ? officialValid.url : undefined,
      sourceUrl: officialValid?.url || 'https://huggingface.co/datasets/lakshya2476/indian-government-schemes-2025',
      sourceType: 'dataset',
      // Never claim complete automated conversion when descriptive eligibility text exists
      hasStructuredRules: !eligText && (hasStructuredAge || hasStructuredIncome || Boolean(genderRestriction) || eligibilityCaste.length > 0 || eligibilityDisability || eligibilityBpl || eligibilityResidence !== 'both'),
      hasStructuredAge,
      hasStructuredIncome,
      hasStructuredState: true,
      hasStructuredGender: Boolean(genderRestriction),
      hasStructuredCaste: eligibilityCaste.length > 0,
      hasStructuredResidence: eligibilityResidence !== 'both',
      hasStructuredDisability: eligibilityDisability,
      hasStructuredBpl: eligibilityBpl,
      reviewFlags,
      scrapedAt: scrapedAt || undefined,
      tags,
      verifiedDate: scrapedAt ? formatDateLabel(scrapedAt) : 'Jul 2026',
      // Honestly mark third-party dataset records as Pending (not live government-verified!)
      verificationStatus: 'Pending',
      active: true,
    };

    const score =
      description.length +
      benefitsClean.length +
      eligText.length +
      documents.length * 40 +
      applicationSteps.length * 40 +
      (applyValid ? 100 : 0);

    // Deduplicate by exact slug OR normalized name + state
    const nameKey = `${nameClean.toLowerCase()}::${state.toLowerCase()}`;
    if (bySlug.has(rawSlug)) {
      duplicatesRemoved++;
      if (score > bySlug.get(rawSlug)!.score) {
        bySlug.set(rawSlug, { score, scheme });
      }
      continue;
    }
    if (seenNames.has(nameKey)) {
      const existingSlug = seenNames.get(nameKey)!;
      duplicatesRemoved++;
      if (bySlug.has(existingSlug) && score > bySlug.get(existingSlug)!.score) {
        bySlug.delete(existingSlug);
        bySlug.set(rawSlug, { score, scheme });
        seenNames.set(nameKey, rawSlug);
      }
      continue;
    }

    seenNames.set(nameKey, rawSlug);
    bySlug.set(rawSlug, { score, scheme });
  }

  const schemes = Array.from(bySlug.values())
    .map((entry) => entry.scheme)
    .sort((a, b) => a.name.localeCompare(b.name));

  // Build facets & summary stats
  const statesSet = new Set<string>();
  const ministriesSet = new Set<string>();
  const categoryCounts: Record<string, number> = {};
  const groupCounts: Record<string, number> = {};
  for (const c of ALL_CATEGORIES) categoryCounts[c] = 0;

  let centralCount = 0;
  let stateCount = 0;
  let withApplyUrlCount = 0;
  let withOfficialUrlCount = 0;
  let structuredAgeCount = 0;
  let structuredIncomeCount = 0;
  let flaggedForReviewCount = 0;

  for (const s of schemes) {
    if (s.level === 'Central') centralCount++;
    else stateCount++;
    statesSet.add(s.state);
    if (s.ministry) ministriesSet.add(s.ministry);
    categoryCounts[s.category] = (categoryCounts[s.category] || 0) + 1;
    for (const g of s.beneficiaryGroups) {
      groupCounts[g] = (groupCounts[g] || 0) + 1;
    }
    if (s.applyUrl) withApplyUrlCount++;
    if (s.officialPortalUrl) withOfficialUrlCount++;
    if (s.hasStructuredAge) structuredAgeCount++;
    if (s.hasStructuredIncome) structuredIncomeCount++;
    if (s.reviewFlags && s.reviewFlags.length > 0) flaggedForReviewCount++;
  }

  const meta: DatasetMeta = {
    rawRowCount: records.length,
    importedCount: schemes.length,
    duplicatesRemoved,
    flaggedForReviewCount,
    centralCount,
    stateCount,
    withApplyUrlCount,
    withOfficialUrlCount,
    structuredAgeCount,
    structuredIncomeCount,
    attribution: {
      datasetName: 'Indian Government Schemes 2025',
      publisher: 'SmartDuke Technologies',
      license: 'CC BY 4.0',
      sourceUrl: 'https://huggingface.co/datasets/lakshya2476/indian-government-schemes-2025',
      snapshotDate: '05 Jul 2026',
      notice:
        'Scheme data sourced from SmartDuke Technologies via Hugging Face (CC BY 4.0). Always verify latest terms, deadlines, and final eligibility on official government portals.',
    },
    facets: {
      states: ['All India', ...Array.from(statesSet).filter((s) => s !== 'All India').sort()],
      ministries: Array.from(ministriesSet).sort(),
      categories: ALL_CATEGORIES,
      beneficiaryGroups: [
        'Senior Citizens',
        'Students',
        'Farmers',
        'Women',
        'Unemployed Citizens',
        'Entrepreneurs',
        'Economically Weaker Sections',
        'Persons with Disabilities',
      ],
      occupations: ALL_OCCUPATIONS,
      categoryCounts,
      groupCounts,
    },
  };

  if (writeFiles) {
    fs.writeFileSync(OUT_SCHEMES, JSON.stringify(schemes), 'utf-8');
    fs.writeFileSync(OUT_META, JSON.stringify(meta, null, 2), 'utf-8');
    const schemesSizeMb = (fs.statSync(OUT_SCHEMES).size / (1024 * 1024)).toFixed(2);
    console.log('=== Hugging Face Dataset Conversion Complete ===');
    console.log(`Raw CSV rows          : ${meta.rawRowCount}`);
    console.log(`Imported unique       : ${meta.importedCount}`);
    console.log(`Duplicates removed    : ${meta.duplicatesRemoved}`);
    console.log(`Flagged for review    : ${meta.flaggedForReviewCount}`);
    console.log(`Central schemes       : ${meta.centralCount}`);
    console.log(`State/UT schemes      : ${meta.stateCount}`);
    console.log(`With valid apply_url  : ${meta.withApplyUrlCount}`);
    console.log(`With structured age   : ${meta.structuredAgeCount}`);
    console.log(`With structured income: ${meta.structuredIncomeCount}`);
    console.log(`Output JSON size      : ${schemesSizeMb} MB (${OUT_SCHEMES})`);
    console.log(`Distinct states       : ${meta.facets.states.length}`);
    console.log(`Distinct ministries   : ${meta.facets.ministries.length}`);
  }

  return { schemes, meta };
}

const isDirectRun =
  typeof process.argv[1] === 'string' &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectRun) {
  convertHfDataset({ writeFiles: true });
}
