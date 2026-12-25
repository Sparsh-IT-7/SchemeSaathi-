import { isValidHttpUrl } from './supabase.ts';

const BLOCKED_DIRECTORY_HOSTS = new Set([
  'cms.myscheme.gov.in',
  'myscheme.gov.in',
  'www.myscheme.gov.in',
  'mygov.com',
  'www.mygov.com',
  'tally.so',
  'docs.google.com',
]);

const DOCUMENT_EXT_REGEX = /\.(pdf|doc|docx|rar|zip|7z|xls|xlsx)(\?|$|#)/i;

export const ALLOWED_URL_VERIFICATION_STATUSES = [
  'VERIFIED',
  'OFFLINE_ONLY',
  'NOT_FOUND_AFTER_RESEARCH',
  'NEEDS_MANUAL_REVIEW',
  'PENDING_RESEARCH',
] as const;

export type DbUrlVerificationStatus = (typeof ALLOWED_URL_VERIFICATION_STATUSES)[number];

export function normalizeUrlVerificationStatus(
  raw: unknown,
  fallback: DbUrlVerificationStatus = 'PENDING_RESEARCH',
): DbUrlVerificationStatus {
  const upper = String(raw ?? '').trim().toUpperCase();
  if ((ALLOWED_URL_VERIFICATION_STATUSES as readonly string[]).includes(upper)) {
    return upper as DbUrlVerificationStatus;
  }
  return fallback;
}

export function isBlockedDirectoryUrl(raw?: string | null): boolean {
  if (!raw || typeof raw !== 'string') return false;
  try {
    const host = new URL(raw.trim()).hostname.toLowerCase();
    return (
      BLOCKED_DIRECTORY_HOSTS.has(host) ||
      host.endsWith('.myscheme.gov.in') ||
      host.endsWith('.mygov.com')
    );
  } catch {
    return false;
  }
}

export function isPdfOrDocumentUrl(raw?: string | null): boolean {
  if (!raw || typeof raw !== 'string') return false;
  try {
    const parsed = new URL(raw.trim());
    return DOCUMENT_EXT_REGEX.test(parsed.pathname + parsed.search);
  } catch {
    return false;
  }
}

function sanitizeDistinctOfficialUrl(raw: unknown): string | null {
  const str = typeof raw === 'string' ? raw.trim() : '';
  if (!str) return null;
  const checked = isValidHttpUrl(str);
  if (!checked.valid) return null;
  if (isBlockedDirectoryUrl(checked.normalized)) return null;
  return checked.normalized;
}

function sanitizeDistinctApplicationUrl(raw: unknown): string | null {
  const str = typeof raw === 'string' ? raw.trim() : '';
  if (!str) return null;
  const checked = isValidHttpUrl(str);
  if (!checked.valid) return null;
  if (isBlockedDirectoryUrl(checked.normalized)) return null;
  if (isPdfOrDocumentUrl(checked.normalized)) return null;
  return checked.normalized;
}

export const ALLOWED_CATEGORIES = [
  'Education & Scholarships',
  'Agriculture & Farmers',
  'Women & Child Welfare',
  'Employment & Skill Development',
  'Healthcare',
  'Housing & Infrastructure',
  'Senior Citizens',
  'Business & Entrepreneurship',
  'Disability & Social Security',
] as const;

export const ALLOWED_BENEFICIARY_GROUPS = [
  'Senior Citizens',
  'Students',
  'Farmers',
  'Women',
  'Unemployed Citizens',
  'Entrepreneurs',
  'Economically Weaker Sections',
  'Persons with Disabilities',
] as const;

export const ALLOWED_SOCIAL_CATEGORIES = ['General', 'OBC', 'SC', 'ST', 'Prefer not to say'] as const;

export const ALLOWED_AGE_GROUPS = ['18-25', '26-59', '60+', 'All Ages'] as const;
export const ALLOWED_INCOME_FILTERS = ['Up to 2.5L', 'Up to 8L', 'No Limit'] as const;
export const ALLOWED_EDU_FILTERS = ['Class 10+', 'Graduate', 'Any'] as const;

export function mapProfileRowToClient(row: Record<string, unknown>) {
  return {
    name: String(row.name ?? ''),
    age: typeof row.age === 'number' ? row.age : null,
    gender: String(row.gender ?? 'Prefer not to say'),
    state: String(row.state ?? 'Maharashtra'),
    district: String(row.district ?? ''),
    areaType: row.area_type === 'Rural' ? 'Rural' : 'Urban',
    occupation: String(row.occupation ?? 'Student'),
    annualIncome: row.annual_income === null || row.annual_income === undefined ? null : Number(row.annual_income),
    incomeCategory: String(row.income_category ?? ''),
    socialCategory: (ALLOWED_SOCIAL_CATEGORIES as readonly string[]).includes(String(row.social_category))
      ? String(row.social_category)
      : 'Prefer not to say',
    ewsHolder: Boolean(row.ews_holder),
    hasDisability: Boolean(row.has_disability),
    disabilityPercentage:
      row.disability_percentage === null || row.disability_percentage === undefined
        ? null
        : Number(row.disability_percentage),
    highestEducation: String(row.highest_education ?? ''),
    currentEducation: String(row.current_education ?? ''),
    interestedCategories: Array.isArray(row.interested_categories) ? row.interested_categories.map(String) : [],
    interestedGroups: Array.isArray(row.interested_groups) ? row.interested_groups.map(String) : [],
    notes: String(row.notes ?? ''),
    savedOnDevice: Boolean(row.saved_on_device),
    hasCategoryCertificate: Boolean(row.has_category_certificate),
    hasLandholdingRecord: Boolean(row.has_landholding_record),
    hasBusinessPlan: Boolean(row.has_business_plan),
  };
}

export function sanitizeProfileUpdate(input: Record<string, unknown>): {
  error?: string;
  payload?: Record<string, unknown>;
} {
  const ageRaw = input.age;
  let age: number | null = null;
  if (ageRaw !== null && ageRaw !== undefined && ageRaw !== '') {
    const parsed = Number(ageRaw);
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 120) {
      return { error: 'Age must be between 1 and 120.' };
    }
    age = Math.round(parsed);
  }

  const incomeRaw = input.annualIncome;
  let annualIncome: number | null = null;
  if (incomeRaw !== null && incomeRaw !== undefined && incomeRaw !== '') {
    const parsed = Number(incomeRaw);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 1_000_000_000) {
      return { error: 'Annual family income must be a valid non-negative number.' };
    }
    annualIncome = Math.round(parsed);
  }

  const disabilityPctRaw = input.disabilityPercentage;
  let disabilityPercentage: number | null = null;
  if (Boolean(input.hasDisability) && disabilityPctRaw !== null && disabilityPctRaw !== undefined && disabilityPctRaw !== '') {
    const parsed = Number(disabilityPctRaw);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) {
      return { error: 'Disability percentage must be between 0 and 100.' };
    }
    disabilityPercentage = Math.round(parsed);
  }

  const interestedCategories = Array.isArray(input.interestedCategories)
    ? input.interestedCategories
        .map(String)
        .filter((c) => (ALLOWED_CATEGORIES as readonly string[]).includes(c))
    : [];

  const interestedGroups = Array.isArray(input.interestedGroups)
    ? input.interestedGroups
        .map(String)
        .filter((g) => (ALLOWED_BENEFICIARY_GROUPS as readonly string[]).includes(g))
    : [];

  const socialRaw = String(input.socialCategory ?? 'Prefer not to say');
  const socialCategory = (ALLOWED_SOCIAL_CATEGORIES as readonly string[]).includes(socialRaw)
    ? socialRaw
    : 'Prefer not to say';

  return {
    payload: {
      name: String(input.name ?? '').trim().slice(0, 120),
      age,
      gender: String(input.gender ?? 'Prefer not to say').trim().slice(0, 40),
      state: String(input.state ?? 'Maharashtra').trim().slice(0, 80),
      district: String(input.district ?? '').trim().slice(0, 80),
      area_type: input.areaType === 'Rural' ? 'Rural' : 'Urban',
      occupation: String(input.occupation ?? 'Student').trim().slice(0, 60),
      annual_income: annualIncome,
      income_category: String(input.incomeCategory ?? '').trim().slice(0, 80),
      social_category: socialCategory,
      ews_holder: Boolean(input.ewsHolder),
      has_disability: Boolean(input.hasDisability),
      disability_percentage: disabilityPercentage,
      highest_education: String(input.highestEducation ?? '').trim().slice(0, 60),
      current_education: String(input.currentEducation ?? '').trim().slice(0, 120),
      interested_categories: interestedCategories,
      interested_groups: interestedGroups,
      notes: String(input.notes ?? '').trim().slice(0, 500),
      saved_on_device: Boolean(input.savedOnDevice),
      has_category_certificate: Boolean(input.hasCategoryCertificate),
      has_landholding_record: Boolean(input.hasLandholdingRecord),
      has_business_plan: Boolean(input.hasBusinessPlan),
    },
  };
}

export function mapSchemeRowToClient(row: Record<string, unknown>) {
  const hasStructuredRules = row.has_structured_rules === undefined ? true : Boolean(row.has_structured_rules);
  const hasStructuredAge = row.has_structured_age === undefined ? hasStructuredRules : Boolean(row.has_structured_age);
  const hasStructuredIncome = row.has_structured_income === undefined ? hasStructuredRules : Boolean(row.has_structured_income);
  const hasStructuredState = row.has_structured_state === undefined ? true : Boolean(row.has_structured_state);

  const officialUrl = sanitizeDistinctOfficialUrl(row.official_url) ?? (
    row.official_portal_url && !isBlockedDirectoryUrl(String(row.official_portal_url))
      ? String(row.official_portal_url)
      : null
  );
  const applicationUrl = sanitizeDistinctApplicationUrl(row.application_url);
  const guidelineUrl =
    typeof row.guideline_url === 'string' && row.guideline_url.trim()
      ? row.guideline_url.trim()
      : null;

  const officialDomain = officialUrl
    ? isValidHttpUrl(officialUrl).domain
    : String(row.official_domain ?? '');

  return {
    id: String(row.id),
    slug: row.slug ? String(row.slug) : String(row.id),
    name: String(row.name),
    shortName: String(row.short_name ?? row.name),
    ministry: row.ministry ? String(row.ministry) : undefined,
    department: String(row.department ?? 'Department of Citizen Welfare'),
    category: String(row.category),
    rawCategory: row.raw_category ? String(row.raw_category) : undefined,
    beneficiaryGroups: Array.isArray(row.beneficiary_groups) ? row.beneficiary_groups.map(String) : [],
    beneficiaryTypeRaw: row.beneficiary_type ? String(row.beneficiary_type) : undefined,
    state: String(row.state ?? 'All India'),
    level: row.level ? String(row.level) : undefined,
    applicationMode: row.application_mode ? String(row.application_mode) : undefined,
    ageGroup: String(row.age_group ?? 'All Ages'),
    ageMin: Number(row.age_min ?? 0),
    ageMax: Number(row.age_max ?? 120),
    occupation: String(row.occupation ?? 'Other'),
    allowedOccupations: Array.isArray(row.allowed_occupations) ? row.allowed_occupations.map(String) : ['Other'],
    genderRestriction: row.gender_restriction === 'Female' || row.gender_restriction === 'Male' ? row.gender_restriction : undefined,
    eligibilityGender:
      row.eligibility_gender === 'female' || row.eligibility_gender === 'male' || row.eligibility_gender === 'all'
        ? row.eligibility_gender
        : undefined,
    eligibilityCaste: Array.isArray(row.eligibility_caste) ? row.eligibility_caste.map(String) : undefined,
    eligibilityResidence:
      row.eligibility_residence === 'rural' || row.eligibility_residence === 'urban' || row.eligibility_residence === 'both'
        ? row.eligibility_residence
        : undefined,
    eligibilityStates: Array.isArray(row.eligibility_states) ? row.eligibility_states.map(String) : undefined,
    eligibilityDisability: Boolean(row.eligibility_disability),
    eligibilityBpl: Boolean(row.eligibility_bpl),
    requiresDisability: Boolean(row.requires_disability),
    requiresEws: Boolean(row.requires_ews),
    allowedSocialCategories: Array.isArray(row.allowed_social_categories) && row.allowed_social_categories.length > 0
      ? row.allowed_social_categories.map(String)
      : undefined,
    incomeFilter: String(row.income_filter ?? 'No Limit'),
    incomeMax: row.income_max === null || row.income_max === undefined ? null : Number(row.income_max),
    educationFilter: String(row.education_filter ?? 'Any'),
    educationRequirementText: String(row.education_requirement_text ?? 'No minimum education required'),
    benefitSummary: String(row.benefit_summary ?? ''),
    benefitFull: row.benefits ? String(row.benefits) : undefined,
    benefits: row.benefits ? String(row.benefits) : undefined,
    benefitCards: Array.isArray(row.benefit_cards) ? row.benefit_cards : [],
    description: String(row.description ?? ''),
    overview: String(row.overview ?? ''),
    objectives: Array.isArray(row.objectives) ? row.objectives.map(String) : [],
    schemeType: String(row.scheme_type ?? 'Government Welfare Scheme'),
    eligibilityBullets: Array.isArray(row.eligibility_bullets) ? row.eligibility_bullets.map(String) : [],
    criteriaHighlights: Array.isArray(row.criteria_highlights) ? row.criteria_highlights.map(String) : [],
    eligibilityText: row.eligibility_text ? String(row.eligibility_text) : undefined,
    eligibilityGeneral: row.eligibility_general ? String(row.eligibility_general) : undefined,
    exclusions: row.exclusions ? String(row.exclusions) : undefined,
    faqs: Array.isArray(row.faqs) ? row.faqs : [],
    documentsRequired: row.documents_required ? String(row.documents_required) : undefined,
    documents: Array.isArray(row.documents) ? row.documents : [],
    applicationProcess: row.application_process ? String(row.application_process) : undefined,
    applicationSteps: Array.isArray(row.application_steps) ? row.application_steps.map(String) : [],
    deadline: String(row.deadline ?? 'Refer to official notification'),
    importantConditions: String(row.important_conditions ?? 'Verify final terms on the official government website.'),
    officialUrl,
    applicationUrl,
    guidelineUrl,
    officialPortalUrl: officialUrl ?? String(row.official_portal_url ?? ''),
    officialDomain,
    applyUrl: applicationUrl ?? undefined,
    mySchemeUrl: row.myscheme_url ? String(row.myscheme_url) : undefined,
    sourceUrl: row.source_url ? String(row.source_url) : undefined,
    sourceType: row.source_type === 'dataset' || row.source_type === 'api' ? row.source_type : 'manual',
    hasStructuredRules,
    hasStructuredAge,
    hasStructuredIncome,
    hasStructuredState,
    hasStructuredGender: row.has_structured_gender === undefined ? undefined : Boolean(row.has_structured_gender),
    hasStructuredCaste: row.has_structured_caste === undefined ? undefined : Boolean(row.has_structured_caste),
    hasStructuredResidence: row.has_structured_residence === undefined ? undefined : Boolean(row.has_structured_residence),
    hasStructuredDisability: row.has_structured_disability === undefined ? undefined : Boolean(row.has_structured_disability),
    hasStructuredBpl: row.has_structured_bpl === undefined ? undefined : Boolean(row.has_structured_bpl),
    reviewFlags: Array.isArray(row.review_flags) ? row.review_flags.map(String) : undefined,
    scrapedAt: row.scraped_at ? String(row.scraped_at) : undefined,
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    verifiedDate: String(row.verified_date ?? ''),
    verificationStatus: row.verification_status === 'Verified' ? 'Verified' : 'Pending',
    isSelected200: Boolean(row.is_selected_200),
    officialUrlStatus:
      row.official_url_status !== undefined && row.official_url_status !== null
        ? normalizeUrlVerificationStatus(row.official_url_status)
        : row.verification_status === 'Verified' && officialUrl
          ? 'VERIFIED'
          : 'PENDING_RESEARCH',
    applicationUrlStatus:
      row.application_url_status !== undefined && row.application_url_status !== null
        ? normalizeUrlVerificationStatus(row.application_url_status)
        : row.verification_status === 'Verified' && applicationUrl
          ? 'VERIFIED'
          : 'PENDING_RESEARCH',
    verificationNote:
      typeof row.verification_note === 'string' && row.verification_note.trim()
        ? row.verification_note.trim()
        : null,
    active: Boolean(row.active),
    extraRuleLabel: row.extra_rule_label ? String(row.extra_rule_label) : undefined,
    extraRuleReq: row.extra_rule_req ? String(row.extra_rule_req) : undefined,
    extraRuleNote: row.extra_rule_note ? String(row.extra_rule_note) : undefined,
    extraRuleKey: row.extra_rule_key ? String(row.extra_rule_key) : undefined,
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export function mapClientSchemeToDbRow(scheme: Record<string, unknown>): Record<string, unknown> {
  const id = String(scheme.id || scheme.slug || '').trim();
  const slug = String(scheme.slug || id).trim();

  // Strictly keep myScheme URLs OUT of official_url / application_url
  const explicitOfficial = sanitizeDistinctOfficialUrl(scheme.officialUrl);
  const legacyOfficial = sanitizeDistinctOfficialUrl(scheme.officialPortalUrl);
  const officialUrl = explicitOfficial ?? legacyOfficial;

  // Strictly keep PDFs and myScheme URLs OUT of application_url
  const explicitApp = sanitizeDistinctApplicationUrl(scheme.applicationUrl);
  const legacyAppRaw = typeof scheme.applyUrl === 'string' ? scheme.applyUrl.trim() : '';
  const legacyApp = sanitizeDistinctApplicationUrl(legacyAppRaw);
  const applicationUrl = explicitApp ?? legacyApp;

  // Preserve PDF/document links cleanly in guideline_url
  const explicitGuideline = typeof scheme.guidelineUrl === 'string' ? scheme.guidelineUrl.trim() : '';
  const guidelineUrl =
    explicitGuideline && isValidHttpUrl(explicitGuideline).valid && !isBlockedDirectoryUrl(explicitGuideline)
      ? isValidHttpUrl(explicitGuideline).normalized
      : legacyAppRaw && isValidHttpUrl(legacyAppRaw).valid && !isBlockedDirectoryUrl(legacyAppRaw) && isPdfOrDocumentUrl(legacyAppRaw)
        ? isValidHttpUrl(legacyAppRaw).normalized
        : null;

  const docs = Array.isArray(scheme.documents) ? scheme.documents : [];
  const documentsRequired =
    typeof scheme.documentsRequired === 'string' && scheme.documentsRequired.trim()
      ? scheme.documentsRequired.trim()
      : docs
          .map((d) => (d && typeof d === 'object' ? String((d as Record<string, unknown>).name || '') : ''))
          .filter(Boolean)
          .join('\n') || null;

  const appSteps = Array.isArray(scheme.applicationSteps) ? scheme.applicationSteps.map(String) : [];
  const applicationProcess =
    typeof scheme.applicationProcess === 'string' && scheme.applicationProcess.trim()
      ? scheme.applicationProcess.trim()
      : appSteps.join('\n') || null;

  const officialDomain = officialUrl
    ? isValidHttpUrl(officialUrl).domain
    : String(scheme.officialDomain || '');

  const requestedOfficialStatus = normalizeUrlVerificationStatus(
    scheme.officialUrlStatus,
    scheme.verificationStatus === 'Verified' && Boolean(officialUrl) ? 'VERIFIED' : 'PENDING_RESEARCH',
  );
  const effectiveOfficialStatus: DbUrlVerificationStatus =
    requestedOfficialStatus === 'VERIFIED' && !officialUrl
      ? 'NEEDS_MANUAL_REVIEW'
      : requestedOfficialStatus;

  const requestedAppStatus = normalizeUrlVerificationStatus(
    scheme.applicationUrlStatus,
    scheme.verificationStatus === 'Verified' && Boolean(applicationUrl) ? 'VERIFIED' : 'PENDING_RESEARCH',
  );
  const effectiveAppStatus: DbUrlVerificationStatus =
    requestedAppStatus === 'VERIFIED' && !applicationUrl
      ? 'NEEDS_MANUAL_REVIEW'
      : requestedAppStatus;

  // Never auto-verify records without an explicit 'Verified' status AND non-blocked official URL
  const canBeVerified =
    (scheme.verificationStatus === 'Verified' || effectiveOfficialStatus === 'VERIFIED') &&
    effectiveOfficialStatus === 'VERIFIED' &&
    Boolean(officialUrl);

  const verificationNote =
    typeof scheme.verificationNote === 'string' && scheme.verificationNote.trim()
      ? scheme.verificationNote.trim()
      : null;

  return {
    id,
    slug,
    name: String(scheme.name || id),
    short_name: String(scheme.shortName || scheme.name || id),
    description: String(scheme.description || ''),
    ministry: scheme.ministry ? String(scheme.ministry) : null,
    department: String(scheme.department || 'Department of Citizen Welfare'),
    state: String(scheme.state || 'All India'),
    category: String(scheme.category || 'Education & Scholarships'),
    raw_category: scheme.rawCategory ? String(scheme.rawCategory) : null,
    beneficiary_type: scheme.beneficiaryTypeRaw ? String(scheme.beneficiaryTypeRaw) : null,
    beneficiary_groups: Array.isArray(scheme.beneficiaryGroups) ? scheme.beneficiaryGroups.map(String) : [],
    level: scheme.level ? String(scheme.level) : null,
    application_mode: scheme.applicationMode ? String(scheme.applicationMode) : null,
    benefits: typeof scheme.benefitFull === 'string' && scheme.benefitFull.trim()
      ? scheme.benefitFull.trim()
      : typeof scheme.benefits === 'string' && scheme.benefits.trim()
        ? scheme.benefits.trim()
        : null,
    benefit_summary: String(scheme.benefitSummary || ''),
    benefit_cards: Array.isArray(scheme.benefitCards) ? scheme.benefitCards : [],
    overview: String(scheme.overview || scheme.description || ''),
    objectives: Array.isArray(scheme.objectives) ? scheme.objectives.map(String) : [],
    scheme_type: String(scheme.schemeType || 'Government Welfare Scheme'),
    eligibility_text: scheme.eligibilityText ? String(scheme.eligibilityText) : null,
    eligibility_general: scheme.eligibilityGeneral ? String(scheme.eligibilityGeneral) : null,
    eligibility_bullets: Array.isArray(scheme.eligibilityBullets) ? scheme.eligibilityBullets.map(String) : [],
    criteria_highlights: Array.isArray(scheme.criteriaHighlights) ? scheme.criteriaHighlights.map(String) : [],
    exclusions: scheme.exclusions ? String(scheme.exclusions) : null,
    faqs: Array.isArray(scheme.faqs) ? scheme.faqs : [],
    documents_required: documentsRequired,
    documents: docs,
    application_process: applicationProcess,
    application_steps: appSteps,
    deadline: String(scheme.deadline || 'Refer to official notification'),
    important_conditions: String(scheme.importantConditions || 'Verify final terms on the official government website.'),
    official_url: officialUrl,
    application_url: applicationUrl,
    guideline_url: guidelineUrl,
    official_portal_url: String(officialUrl || scheme.officialPortalUrl || ''),
    official_domain: officialDomain,
    myscheme_url: scheme.mySchemeUrl ? String(scheme.mySchemeUrl) : null,
    source_url: scheme.sourceUrl ? String(scheme.sourceUrl) : null,
    source_type: scheme.sourceType === 'manual' || scheme.sourceType === 'api' ? scheme.sourceType : 'dataset',
    age_group: ['18-25', '26-59', '60+', 'All Ages'].includes(String(scheme.ageGroup)) ? String(scheme.ageGroup) : 'All Ages',
    age_min: typeof scheme.ageMin === 'number' ? Math.max(0, Math.min(120, Math.round(scheme.ageMin))) : 0,
    age_max: typeof scheme.ageMax === 'number' ? Math.max(0, Math.min(120, Math.round(scheme.ageMax))) : 120,
    occupation: String(scheme.occupation || 'Other'),
    allowed_occupations: Array.isArray(scheme.allowedOccupations) ? scheme.allowedOccupations.map(String) : ['Other'],
    gender_restriction: scheme.genderRestriction === 'Female' || scheme.genderRestriction === 'Male' ? scheme.genderRestriction : null,
    eligibility_gender:
      scheme.eligibilityGender === 'female' || scheme.eligibilityGender === 'male' || scheme.eligibilityGender === 'all'
        ? scheme.eligibilityGender
        : null,
    eligibility_caste: Array.isArray(scheme.eligibilityCaste) ? scheme.eligibilityCaste.map(String) : [],
    eligibility_residence:
      scheme.eligibilityResidence === 'rural' || scheme.eligibilityResidence === 'urban' || scheme.eligibilityResidence === 'both'
        ? scheme.eligibilityResidence
        : null,
    eligibility_states: Array.isArray(scheme.eligibilityStates) ? scheme.eligibilityStates.map(String) : [],
    eligibility_disability: Boolean(scheme.eligibilityDisability),
    eligibility_bpl: Boolean(scheme.eligibilityBpl),
    requires_disability: Boolean(scheme.requiresDisability),
    requires_ews: Boolean(scheme.requiresEws),
    allowed_social_categories: Array.isArray(scheme.allowedSocialCategories) ? scheme.allowedSocialCategories.map(String) : [],
    income_filter: ['Up to 2.5L', 'Up to 8L', 'No Limit'].includes(String(scheme.incomeFilter)) ? String(scheme.incomeFilter) : 'No Limit',
    income_max: typeof scheme.incomeMax === 'number' && Number.isFinite(scheme.incomeMax) ? Math.max(0, Math.round(scheme.incomeMax)) : null,
    education_filter: ['Class 10+', 'Graduate', 'Any'].includes(String(scheme.educationFilter)) ? String(scheme.educationFilter) : 'Any',
    education_requirement_text: String(scheme.educationRequirementText || 'No minimum education required'),
    has_structured_rules: Boolean(scheme.hasStructuredRules),
    has_structured_age: Boolean(scheme.hasStructuredAge),
    has_structured_income: Boolean(scheme.hasStructuredIncome),
    has_structured_state: Boolean(scheme.hasStructuredState),
    has_structured_gender: Boolean(scheme.hasStructuredGender),
    has_structured_caste: Boolean(scheme.hasStructuredCaste),
    has_structured_residence: Boolean(scheme.hasStructuredResidence),
    has_structured_disability: Boolean(scheme.hasStructuredDisability),
    has_structured_bpl: Boolean(scheme.hasStructuredBpl),
    review_flags: Array.isArray(scheme.reviewFlags) ? scheme.reviewFlags.map(String) : [],
    scraped_at: scheme.scrapedAt ? String(scheme.scrapedAt) : null,
    tags: Array.isArray(scheme.tags) ? scheme.tags.map(String) : [],
    verified_date: String(scheme.verifiedDate || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })),
    verification_status: canBeVerified ? 'Verified' : 'Pending',
    is_selected_200: Boolean(scheme.isSelected200),
    official_url_status: effectiveOfficialStatus,
    application_url_status: effectiveAppStatus,
    verification_note: verificationNote,
    active: scheme.active !== false,
    extra_rule_label: scheme.extraRuleLabel ? String(scheme.extraRuleLabel) : null,
    extra_rule_req: scheme.extraRuleReq ? String(scheme.extraRuleReq) : null,
    extra_rule_note: scheme.extraRuleNote ? String(scheme.extraRuleNote) : null,
    extra_rule_key: scheme.extraRuleKey ? String(scheme.extraRuleKey) : null,
  };
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80);
}

function normalizeHeaderKey(key: string): string {
  return key.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function getNormalizedField(input: Record<string, unknown>, aliases: string[]): unknown {
  const byNorm = new Map<string, unknown>();
  for (const [k, v] of Object.entries(input)) {
    byNorm.set(normalizeHeaderKey(k), v);
  }
  for (const alias of aliases) {
    const val = byNorm.get(normalizeHeaderKey(alias));
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      return val;
    }
  }
  return undefined;
}

function splitPipeList(val: unknown, fallback: string[] = []): string[] {
  if (Array.isArray(val)) return val.map((x) => String(x).trim()).filter(Boolean);
  if (typeof val !== 'string' || !val.trim()) return fallback;
  return val
    .split(/[|,]/)
    .map((x) => x.trim())
    .filter(Boolean);
}

function splitProseLines(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val
      .map((x) => (typeof x === 'string' ? x.trim() : ''))
      .filter((x) => x.length > 0);
  }
  if (typeof val !== 'string' || !val.trim()) return [];
  return val
    .split(/\r?\n|(?:\s*\d+\.\s+)/)
    .map((x) => x.replace(/^[-•*]\s*/, '').trim())
    .filter((x) => x.length >= 4);
}

function parseBool(val: unknown, defaultVal = false): boolean {
  if (val === undefined || val === null || String(val).trim() === '') return defaultVal;
  return String(val).toLowerCase() === 'true' || val === true || String(val) === '1';
}

const KNOWN_INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh',
  'Lakshadweep', 'Puducherry',
];

function inferCategoryFromText(tags: string[], name: string, description: string): (typeof ALLOWED_CATEGORIES)[number] {
  const hay = `${tags.join(' ')} ${name} ${description}`.toLowerCase();
  if (/scholar|education|student|school|college|tuition|fellowship|phd|university/.test(hay)) {
    return 'Education & Scholarships';
  }
  if (/farm|agri|kisan|crop|irrigation|soil|dairy|fisheries|livestock|horticulture/.test(hay)) {
    return 'Agriculture & Farmers';
  }
  if (/women|woman|girl|widow|matern|pregnant|child|ladki|mahila|beti/.test(hay)) {
    return 'Women & Child Welfare';
  }
  if (/disabil|divyang|pwd|handicap|udid|blind|deaf|assistive/.test(hay)) {
    return 'Disability & Social Security';
  }
  if (/senior|old age|elder|pension|retired|60\+/.test(hay)) {
    return 'Senior Citizens';
  }
  if (/health|medical|hospital|ayushman|insurance|disease|clinic|sanitation/.test(hay)) {
    return 'Healthcare';
  }
  if (/housing|awas|home|house|solar|bijli|electricity|toilet|infrastructure|water/.test(hay)) {
    return 'Housing & Infrastructure';
  }
  if (/business|entrepreneur|startup|msme|loan|mudra|enterprise|artisan|vishwakarma|credit|udyog/.test(hay)) {
    return 'Business & Entrepreneurship';
  }
  if (/employ|skill|job|unemploy|training|apprentice|rozgar|kaushal|wage/.test(hay)) {
    return 'Employment & Skill Development';
  }
  return 'Education & Scholarships';
}

function inferBeneficiaryGroupsFromText(tags: string[], name: string, description: string, eligibility: string): string[] {
  const hay = `${tags.join(' ')} ${name} ${description} ${eligibility}`.toLowerCase();
  const groups = new Set<string>();
  if (/student|scholar|school|college/.test(hay)) groups.add('Students');
  if (/farm|kisan|agri|crop/.test(hay)) groups.add('Farmers');
  if (/women|woman|girl|widow|mahila|female|matern/.test(hay)) groups.add('Women');
  if (/senior|old age|elder|60\+/.test(hay)) groups.add('Senior Citizens');
  if (/unemploy|job seeker|rozgar/.test(hay)) groups.add('Unemployed Citizens');
  if (/entrepreneur|business|startup|msme|artisan|self-employ/.test(hay)) groups.add('Entrepreneurs');
  if (/bpl|ews|economically weaker|low income|poor|deprived/.test(hay)) groups.add('Economically Weaker Sections');
  if (/disabil|divyang|pwd|udid/.test(hay)) groups.add('Persons with Disabilities');
  return [...groups].filter((g) => (ALLOWED_BENEFICIARY_GROUPS as readonly string[]).includes(g));
}

function parseFaqsField(raw: unknown): Array<{ question: string; answer: string }> {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw
      .map((item) => {
        if (item && typeof item === 'object') {
          const obj = item as Record<string, unknown>;
          const q = String(obj.question ?? obj.q ?? obj.title ?? '').trim();
          const a = String(obj.answer ?? obj.a ?? obj.content ?? '').trim();
          if (q && a) return { question: q.slice(0, 500), answer: a.slice(0, 2000) };
        }
        return null;
      })
      .filter((x): x is { question: string; answer: string } => Boolean(x))
      .slice(0, 25);
  }
  if (typeof raw === 'string' && raw.trim()) {
    const trimmed = raw.trim();
    if (trimmed.startsWith('[')) {
      try {
        return parseFaqsField(JSON.parse(trimmed));
      } catch {
        // Fall through to plain-text parsing
      }
    }
    const items: Array<{ question: string; answer: string }> = [];
    const pairs = trimmed.split(/(?:\r?\n){2,}/);
    for (const block of pairs) {
      const m = block.match(/^\s*Q\s*[:.\-]\s*([\s\S]+?)\s*(?:\r?\n)+\s*A\s*[:.\-]\s*([\s\S]+)$/i);
      if (m) {
        items.push({ question: m[1].trim().slice(0, 500), answer: m[2].trim().slice(0, 2000) });
      }
    }
    return items.slice(0, 25);
  }
  return [];
}

function parseDocumentsFromProse(raw: unknown, schemeId: string): Array<{
  id: string;
  category: string;
  name: string;
  required: boolean;
  defaultReady: boolean;
  howToObtain: string;
}> {
  if (Array.isArray(raw)) {
    const mapped = raw
      .map((item, idx) => {
        if (item && typeof item === 'object') {
          const obj = item as Record<string, unknown>;
          const docName = String(obj.name ?? obj.title ?? '').trim();
          if (!docName) return null;
          return {
            id: String(obj.id ?? `${schemeId}-d${idx + 1}`),
            category: String(obj.category ?? 'Supporting Document'),
            name: docName.slice(0, 200),
            required: obj.required === undefined ? true : Boolean(obj.required),
            defaultReady: false,
            howToObtain: String(obj.howToObtain ?? 'Refer to the official government portal for issuance details.'),
          };
        }
        if (typeof item === 'string' && item.trim().length >= 3) {
          return {
            id: `${schemeId}-d${idx + 1}`,
            category: 'Supporting Document',
            name: item.trim().slice(0, 200),
            required: true,
            defaultReady: false,
            howToObtain: 'Refer to the official government portal for issuance details.',
          };
        }
        return null;
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
    return mapped.slice(0, 30);
  }
  if (typeof raw === 'string' && raw.trim()) {
    const lines = splitProseLines(raw).slice(0, 25);
    return lines.map((line, idx) => ({
      id: `${schemeId}-d${idx + 1}`,
      category: 'Supporting Document',
      name: line.slice(0, 200),
      required: !/\boptional\b/i.test(line),
      defaultReady: false,
      howToObtain: 'Refer to the official government portal for issuance details.',
    }));
  }
  return [];
}

function isMySchemeDatasetRecord(input: Record<string, unknown>): boolean {
  const markers = [
    'Scheme Name',
    'Scheme Slug',
    'scheme_slug',
    'MyScheme URL',
    'myscheme_url',
    'Official Link',
    'Eligibility Criteria',
    'Eligibility (General)',
    'Exclusions / Ineligibility',
    'Documents Required',
    'Application Process',
    'Tags / Categories',
    'State / UT / Ministry',
    'Frequently Asked Questions (FAQs)',
  ];
  const presentNorm = new Set(Object.keys(input).map(normalizeHeaderKey));
  let hits = 0;
  for (const m of markers) {
    if (presentNorm.has(normalizeHeaderKey(m))) hits++;
  }
  return hits >= 2;
}

export function buildSchemeInsertFromInput(
  input: Record<string, unknown>,
  createdBy?: string,
  options?: { forceDatasetSource?: boolean },
): { error?: string; row?: Record<string, unknown> } {
  const isDataset = Boolean(options?.forceDatasetSource) || isMySchemeDatasetRecord(input);

  const name = String(
    getNormalizedField(input, ['Scheme Name', 'scheme_name', 'name', 'title']) ?? '',
  ).trim();
  if (!name || name.length < 3) {
    return { error: 'Scheme name must be at least 3 characters.' };
  }

  const rawOfficialUrl = String(
    getNormalizedField(input, [
      'official_url',
      'officialUrl',
      'official_portal_url',
      'officialPortalUrl',
      'Official Link',
      'official_link',
    ]) ?? '',
  ).trim();

  const rawApplicationUrl = String(
    getNormalizedField(input, [
      'application_url',
      'applicationUrl',
      'apply_url',
      'applyUrl',
    ]) ?? '',
  ).trim();

  const rawGuidelineUrl = String(
    getNormalizedField(input, ['guideline_url', 'guidelineUrl']) ?? '',
  ).trim();

  const rawMySchemeUrl = String(
    getNormalizedField(input, ['MyScheme URL', 'myscheme_url', 'mySchemeUrl', 'source_url', 'sourceUrl']) ?? '',
  ).trim();

  // Validate URLs strictly (http/https only; never accept javascript:/data:)
  const officialCheck = rawOfficialUrl ? isValidHttpUrl(rawOfficialUrl) : { valid: false, normalized: '', domain: '' };
  const appCheck = rawApplicationUrl ? isValidHttpUrl(rawApplicationUrl) : { valid: false, normalized: '', domain: '' };
  const guidelineCheck = rawGuidelineUrl ? isValidHttpUrl(rawGuidelineUrl) : { valid: false, normalized: '', domain: '' };
  const mySchemeCheck = rawMySchemeUrl ? isValidHttpUrl(rawMySchemeUrl) : { valid: false, normalized: '', domain: '' };

  if (rawOfficialUrl && !officialCheck.valid && !mySchemeCheck.valid) {
    return { error: `Invalid URL for "${name}". Use an http:// or https:// URL.` };
  }
  if (!officialCheck.valid && !mySchemeCheck.valid && !appCheck.valid) {
    return { error: `Missing valid official website URL for "${name}".` };
  }

  const distinctOfficialUrl = officialCheck.valid && !isBlockedDirectoryUrl(officialCheck.normalized)
    ? officialCheck.normalized
    : null;
  const distinctApplicationUrl = appCheck.valid && !isBlockedDirectoryUrl(appCheck.normalized) && !isPdfOrDocumentUrl(appCheck.normalized)
    ? appCheck.normalized
    : null;
  const distinctGuidelineUrl = guidelineCheck.valid && !isBlockedDirectoryUrl(guidelineCheck.normalized)
    ? guidelineCheck.normalized
    : appCheck.valid && !isBlockedDirectoryUrl(appCheck.normalized) && isPdfOrDocumentUrl(appCheck.normalized)
      ? appCheck.normalized
      : null;

  const primaryUrl = officialCheck.valid ? officialCheck : appCheck.valid ? appCheck : mySchemeCheck;

  const rawSlug = String(getNormalizedField(input, ['Scheme Slug', 'scheme_slug', 'slug', 'id']) ?? '').trim();
  const canonicalSlug = rawSlug ? slugify(rawSlug) : slugify(name);
  const id = canonicalSlug || `${slugify(name)}-${Date.now().toString().slice(-4)}`;
  if (!id) return { error: 'Could not derive a valid scheme ID or slug.' };

  const todayStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  // Handle third-party myScheme 16-column dataset format strictly WITHOUT fabricating missing rules
  if (isDataset) {
    const levelRaw = String(getNormalizedField(input, ['Level', 'level']) ?? '').trim();
    const stateMinistryRaw = String(
      getNormalizedField(input, ['State / UT / Ministry', 'state_ut_ministry', 'ministry', 'state', 'department']) ?? '',
    ).trim();
    const appModeRaw = String(getNormalizedField(input, ['Application Mode', 'application_mode', 'applicationMode']) ?? '').trim();
    const tagsRaw = getNormalizedField(input, ['Tags / Categories', 'tags_categories', 'tags', 'categories']);
    const tags = splitPipeList(tagsRaw, []).slice(0, 20);
    const description = String(getNormalizedField(input, ['Description', 'description', 'details', 'overview']) ?? '').trim();
    const eligibilityText = String(
      getNormalizedField(input, ['Eligibility Criteria', 'eligibility_criteria', 'eligibility_text', 'eligibilityText']) ?? '',
    ).trim();
    const eligibilityGeneral = String(
      getNormalizedField(input, ['Eligibility (General)', 'eligibility_general', 'eligibilityGeneral']) ?? '',
    ).trim();
    const exclusions = String(
      getNormalizedField(input, ['Exclusions / Ineligibility', 'exclusions_ineligibility', 'exclusions']) ?? '',
    ).trim();
    const benefitsRaw = String(getNormalizedField(input, ['Benefits', 'benefits', 'benefit_summary', 'benefitSummary']) ?? '').trim();
    const appProcessRaw = getNormalizedField(input, ['Application Process', 'application_process', 'applicationSteps']);
    const docsRaw = getNormalizedField(input, ['Documents Required', 'documents_required', 'documents']);
    const faqsRaw = getNormalizedField(input, ['Frequently Asked Questions (FAQs)', 'faqs', 'faq']);

    const explicitCategory = String(getNormalizedField(input, ['category']) ?? '').trim();
    const category = (ALLOWED_CATEGORIES as readonly string[]).includes(explicitCategory)
      ? explicitCategory
      : inferCategoryFromText(tags, name, description);

    // Derive state conservatively: only mark structured state if Central/All India or an exact Indian state matches
    const isCentral = /central/i.test(levelRaw) || /all\s*india/i.test(stateMinistryRaw);
    const matchedState = KNOWN_INDIAN_STATES.find((st) =>
      stateMinistryRaw.toLowerCase().includes(st.toLowerCase()),
    );
    const hasStructuredState = isCentral || Boolean(matchedState);
    const state = isCentral ? 'All India' : matchedState || stateMinistryRaw.slice(0, 60) || 'All India';
    const department = stateMinistryRaw
      ? stateMinistryRaw.slice(0, 150)
      : isCentral
        ? 'Central Government Ministry'
        : 'State Government Department';

    const combinedElig = [eligibilityText, eligibilityGeneral].filter(Boolean).join('\n\n');
    const eligibilityBullets = splitProseLines(combinedElig).slice(0, 20);
    const applicationSteps = splitProseLines(appProcessRaw).slice(0, 20);
    const documents = parseDocumentsFromProse(docsRaw, id);
    const faqs = parseFaqsField(faqsRaw);
    const beneficiaryGroups = inferBeneficiaryGroupsFromText(tags, name, description, combinedElig);

    const benefitSummary = benefitsRaw
      ? benefitsRaw.replace(/\s+/g, ' ').trim().slice(0, 240)
      : 'See official scheme guidelines for full benefits.';

    // Extract structured numeric rules ONLY when explicitly supplied (never guess from prose!)
    const ageMinRaw = getNormalizedField(input, ['age_min', 'ageMin']);
    const ageMaxRaw = getNormalizedField(input, ['age_max', 'ageMax']);
    const hasStructuredAge = ageMinRaw !== undefined && ageMaxRaw !== undefined && Number.isFinite(Number(ageMinRaw)) && Number.isFinite(Number(ageMaxRaw));
    const ageMin = hasStructuredAge ? Math.max(0, Math.min(120, Math.round(Number(ageMinRaw)))) : 0;
    const ageMax = hasStructuredAge ? Math.max(ageMin, Math.min(120, Math.round(Number(ageMaxRaw)))) : 120;

    const incomeMaxRaw = getNormalizedField(input, ['income_max', 'incomeMax']);
    const hasStructuredIncome = incomeMaxRaw !== undefined && Number.isFinite(Number(incomeMaxRaw));
    const incomeMax = hasStructuredIncome ? Math.max(0, Math.round(Number(incomeMaxRaw))) : null;
    const incomeFilter =
      incomeMax !== null ? (incomeMax <= 250000 ? 'Up to 2.5L' : incomeMax <= 800000 ? 'Up to 8L' : 'No Limit') : 'No Limit';

    const hasStructuredRules = hasStructuredAge && hasStructuredIncome && hasStructuredState && !combinedElig;

    return {
      row: {
        id,
        slug: canonicalSlug || id,
        name: name.slice(0, 240),
        short_name: name.slice(0, 100),
        ministry: isCentral ? department : null,
        department,
        category,
        beneficiary_type: beneficiaryGroups.join(', ') || null,
        beneficiary_groups: beneficiaryGroups,
        state,
        level: levelRaw || (isCentral ? 'Central' : 'State / UT'),
        application_mode: appModeRaw || null,
        age_group: 'All Ages',
        age_min: ageMin,
        age_max: ageMax,
        occupation: 'Other',
        allowed_occupations: [
          'Student', 'Farmer', 'Salaried Employee', 'Self-employed',
          'Unemployed', 'Business Owner', 'Senior Citizen', 'Other',
        ],
        gender_restriction: null,
        requires_disability: false,
        requires_ews: false,
        allowed_social_categories: [],
        income_filter: incomeFilter,
        income_max: incomeMax,
        education_filter: 'Any',
        education_requirement_text: 'See official eligibility criteria',
        benefits: benefitsRaw || null,
        benefit_summary: benefitSummary,
        benefit_cards: benefitsRaw
          ? [
              {
                label: 'Scheme Benefits',
                value: benefitSummary.length > 64 ? `${benefitSummary.slice(0, 61)}…` : benefitSummary,
                detail: benefitsRaw.slice(0, 400),
              },
            ]
          : [],
        description: description || `${name} (${department}).`,
        overview: description || `${name} (${department}).`,
        objectives: [],
        scheme_type: levelRaw ? `${levelRaw} Government Scheme` : 'Government Welfare Scheme',
        eligibility_bullets: eligibilityBullets,
        criteria_highlights: [],
        eligibility_text: eligibilityText || eligibilityGeneral || null,
        eligibility_general: eligibilityGeneral || null,
        exclusions: exclusions || null,
        faqs,
        documents_required: typeof docsRaw === 'string' && docsRaw.trim() ? docsRaw.trim() : documents.map((d) => d.name).join('\n') || null,
        documents,
        application_process: typeof appProcessRaw === 'string' && appProcessRaw.trim() ? appProcessRaw.trim() : applicationSteps.join('\n') || null,
        application_steps: applicationSteps,
        deadline: 'Refer to official notification',
        important_conditions: exclusions || 'Verify complete terms and eligibility on the official government website.',
        official_url: distinctOfficialUrl,
        application_url: distinctApplicationUrl,
        guideline_url: distinctGuidelineUrl,
        official_portal_url: distinctOfficialUrl ?? '',
        official_domain: distinctOfficialUrl ? isValidHttpUrl(distinctOfficialUrl).domain : '',
        myscheme_url: mySchemeCheck.valid ? mySchemeCheck.normalized : null,
        source_url: mySchemeCheck.valid ? mySchemeCheck.normalized : primaryUrl.normalized,
        source_type: 'dataset',
        has_structured_rules: hasStructuredRules,
        has_structured_age: hasStructuredAge,
        has_structured_income: hasStructuredIncome,
        has_structured_state: hasStructuredState,
        tags,
        verified_date: todayStr,
        // Third-party imported records must NEVER be auto-marked as officially Verified
        verification_status: 'Pending',
        is_selected_200: false,
        official_url_status: 'PENDING_RESEARCH',
        application_url_status: 'PENDING_RESEARCH',
        verification_note: null,
        active: parseBool(input.active, true),
        created_by: createdBy || null,
      },
    };
  }

  // Native SchemeSaathi structured record path (preserves full backward compatibility)
  const category = String(input.category ?? 'Education & Scholarships').trim();
  if (!(ALLOWED_CATEGORIES as readonly string[]).includes(category)) {
    return { error: `Unsupported category "${category}" for "${name}".` };
  }

  const shortName = String(input.short_name ?? input.shortName ?? name).trim().slice(0, 100);
  const department = String(input.department ?? 'Department of Citizen Welfare').trim().slice(0, 150);
  const state = String(input.state ?? 'All India').trim().slice(0, 60);

  const rawAgeGroup = String(input.age_group ?? input.ageGroup ?? 'All Ages').trim();
  const ageGroup = (ALLOWED_AGE_GROUPS as readonly string[]).includes(rawAgeGroup) ? rawAgeGroup : 'All Ages';

  const ageMinRaw = input.age_min ?? input.ageMin;
  const ageMaxRaw = input.age_max ?? input.ageMax;
  const ageMin = Math.max(0, Math.min(120, Number(ageMinRaw ?? 18) || 0));
  const ageMax = Math.max(ageMin, Math.min(120, Number(ageMaxRaw ?? 65) || 120));

  const rawIncomeFilter = String(input.income_filter ?? input.incomeFilter ?? 'No Limit').trim();
  const incomeFilter = (ALLOWED_INCOME_FILTERS as readonly string[]).includes(rawIncomeFilter)
    ? rawIncomeFilter
    : 'No Limit';

  const incomeMaxRaw = input.income_max ?? input.incomeMax;
  const incomeMax =
    incomeMaxRaw === null || incomeMaxRaw === undefined || String(incomeMaxRaw).trim() === ''
      ? null
      : Math.max(0, Math.round(Number(incomeMaxRaw) || 0));

  const rawEduFilter = String(input.education_filter ?? input.educationFilter ?? 'Any').trim();
  const educationFilter = (ALLOWED_EDU_FILTERS as readonly string[]).includes(rawEduFilter)
    ? rawEduFilter
    : 'Any';

  const allowedOccupations = Array.isArray(input.allowedOccupations)
    ? input.allowedOccupations.map(String)
    : splitPipeList(input.allowed_occupations, [
        'Student',
        'Farmer',
        'Salaried Employee',
        'Self-employed',
        'Unemployed',
        'Business Owner',
        'Senior Citizen',
        'Other',
      ]);

  const beneficiaryGroups = Array.isArray(input.beneficiaryGroups)
    ? input.beneficiaryGroups
        .map(String)
        .filter((g) => (ALLOWED_BENEFICIARY_GROUPS as readonly string[]).includes(g))
    : splitPipeList(input.beneficiary_groups).filter((g) =>
        (ALLOWED_BENEFICIARY_GROUPS as readonly string[]).includes(g),
      );

  const allowedSocialCategories = Array.isArray(input.allowedSocialCategories)
    ? input.allowedSocialCategories
        .map(String)
        .filter((c) => (ALLOWED_SOCIAL_CATEGORIES as readonly string[]).includes(c))
    : splitPipeList(input.allowed_social_categories).filter((c) =>
        (ALLOWED_SOCIAL_CATEGORIES as readonly string[]).includes(c),
      );

  const genderRaw = String(input.gender_restriction ?? input.genderRestriction ?? '').trim();
  const genderRestriction = genderRaw === 'Female' || genderRaw === 'Male' ? genderRaw : null;

  const tags = Array.isArray(input.tags)
    ? input.tags.map(String)
    : splitPipeList(input.tags, [category.split(' ')[0]]);

  const benefitSummary = String(
    input.benefit_summary ?? input.benefitSummary ?? 'Verify official notification details on website',
  ).trim();

  const description = String(
    input.description ?? `Government welfare scheme registered from ${primaryUrl.domain}.`,
  ).trim();

  const overview = String(input.overview ?? description).trim();
  const verificationRaw = String(input.verification_status ?? input.verificationStatus ?? 'Pending').trim();
  const verificationStatus = verificationRaw.toLowerCase() === 'verified' ? 'Verified' : 'Pending';
  const active = parseBool(input.active, true);

  const defaultDocs = [
    {
      id: `${id}-d1`,
      category: 'Identity Proof',
      name: 'Aadhaar Card / Government Photo ID',
      required: true,
      defaultReady: false,
      howToObtain: 'Available via DigiLocker or nearest Aadhaar Seva Kendra.',
    },
    {
      id: `${id}-d2`,
      category: 'Address Proof',
      name: 'Domicile / Residence Certificate',
      required: true,
      defaultReady: false,
      howToObtain: 'Obtain through your state e-District portal.',
    },
  ];

  return {
    row: {
      id,
      slug: canonicalSlug || id,
      name: name.slice(0, 200),
      short_name: shortName,
      ministry: input.ministry ? String(input.ministry).trim().slice(0, 150) : null,
      department,
      category,
      beneficiary_type: beneficiaryGroups.join(', ') || null,
      beneficiary_groups: beneficiaryGroups,
      state,
      level: state === 'All India' ? 'Central' : 'State / UT',
      application_mode: input.application_mode ? String(input.application_mode).trim() : null,
      age_group: ageGroup,
      age_min: ageMin,
      age_max: ageMax,
      occupation: String(input.occupation ?? allowedOccupations[0] ?? 'Other').trim().slice(0, 60),
      allowed_occupations: allowedOccupations,
      gender_restriction: genderRestriction,
      requires_disability: parseBool(input.requires_disability ?? input.requiresDisability, false),
      requires_ews: parseBool(input.requires_ews ?? input.requiresEws, false),
      allowed_social_categories: allowedSocialCategories,
      income_filter: incomeFilter,
      income_max: incomeMax,
      education_filter: educationFilter,
      education_requirement_text: String(
        input.education_requirement_text ?? input.educationRequirementText ?? 'As specified on official website',
      ).trim(),
      benefits: typeof input.benefits === 'string' && input.benefits.trim() ? input.benefits.trim() : benefitSummary,
      benefit_summary: benefitSummary,
      benefit_cards: Array.isArray(input.benefitCards)
        ? input.benefitCards
        : [
            {
              label: 'Primary Benefit',
              value: benefitSummary.slice(0, 48),
              detail: `Confirm benefit details directly at ${primaryUrl.domain}.`,
            },
          ],
      description,
      overview,
      objectives: Array.isArray(input.objectives)
        ? input.objectives.map(String)
        : ['Provide plain-language scheme guidance linked to official government websites.'],
      scheme_type: String(input.scheme_type ?? input.schemeType ?? 'Government Welfare Scheme').trim(),
      eligibility_bullets: Array.isArray(input.eligibilityBullets)
        ? input.eligibilityBullets.map(String)
        : [`Check detailed official rules at ${primaryUrl.domain}.`],
      criteria_highlights: Array.isArray(input.criteriaHighlights)
        ? input.criteriaHighlights.map(String)
        : [`Age ${ageMin}–${ageMax} years`, `${state} residents`],
      eligibility_text: input.eligibility_text ? String(input.eligibility_text).trim() : null,
      eligibility_general: input.eligibility_general ? String(input.eligibility_general).trim() : null,
      exclusions: input.exclusions ? String(input.exclusions).trim() : null,
      faqs: parseFaqsField(input.faqs),
      documents_required: defaultDocs.map((d) => d.name).join('\n'),
      documents: Array.isArray(input.documents) && input.documents.length > 0 ? input.documents : defaultDocs,
      application_process: Array.isArray(input.applicationSteps)
        ? input.applicationSteps.map(String).join('\n')
        : null,
      application_steps: Array.isArray(input.applicationSteps)
        ? input.applicationSteps.map(String)
        : [
            `Visit ${primaryUrl.domain} and review the official scheme notification.`,
            'Prepare identity, address, and supporting documents.',
            'Submit your official application on the government website and save the acknowledgement receipt.',
          ],
      deadline: String(input.deadline ?? 'Refer to official notification').trim(),
      important_conditions: String(
        input.important_conditions ?? input.importantConditions ?? 'Always verify terms on the official government website.',
      ).trim(),
      official_url: distinctOfficialUrl,
      application_url: distinctApplicationUrl,
      guideline_url: distinctGuidelineUrl,
      official_portal_url: distinctOfficialUrl ?? '',
      official_domain: distinctOfficialUrl ? isValidHttpUrl(distinctOfficialUrl).domain : '',
      myscheme_url: mySchemeCheck.valid ? mySchemeCheck.normalized : null,
      source_url: mySchemeCheck.valid ? mySchemeCheck.normalized : primaryUrl.normalized,
      source_type: 'manual',
      has_structured_rules: true,
      has_structured_age: true,
      has_structured_income: true,
      has_structured_state: true,
      tags,
      verified_date: todayStr,
      verification_status: verificationStatus === 'Verified' && Boolean(distinctOfficialUrl) ? 'Verified' : 'Pending',
      is_selected_200: Boolean(input.is_selected_200 ?? input.isSelected200),
      official_url_status:
        verificationStatus === 'Verified' && Boolean(distinctOfficialUrl) ? 'VERIFIED' : 'PENDING_RESEARCH',
      application_url_status:
        verificationStatus === 'Verified' && Boolean(distinctApplicationUrl) ? 'VERIFIED' : 'PENDING_RESEARCH',
      verification_note: input.verification_note ? String(input.verification_note).trim() : null,
      active,
      created_by: createdBy || null,
    },
  };
}

export function deduplicateSchemeRows(rows: Record<string, unknown>[]): {
  uniqueRows: Record<string, unknown>[];
  deduplicatedCount: number;
} {
  const seen = new Map<string, Record<string, unknown>>();
  let deduplicatedCount = 0;

  for (const row of rows) {
    const key = String(row.slug ?? row.id ?? '').toLowerCase();
    if (!key) continue;
    if (seen.has(key)) {
      deduplicatedCount++;
      // Keep the record with richer content (longer description/eligibility text)
      const prev = seen.get(key)!;
      const prevScore =
        String(prev.eligibility_text ?? '').length +
        String(prev.description ?? '').length +
        (Array.isArray(prev.documents) ? prev.documents.length * 40 : 0);
      const nextScore =
        String(row.eligibility_text ?? '').length +
        String(row.description ?? '').length +
        (Array.isArray(row.documents) ? row.documents.length * 40 : 0);
      if (nextScore >= prevScore) {
        seen.set(key, row);
      }
    } else {
      seen.set(key, row);
    }
  }

  return { uniqueRows: Array.from(seen.values()), deduplicatedCount };
}
