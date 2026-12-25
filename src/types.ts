export type Language = 'en' | 'hi' | 'mr';

export type ThemeMode = 'light' | 'dark';

export type SchemeCategory =
  | 'Education & Scholarships'
  | 'Agriculture & Farmers'
  | 'Women & Child Welfare'
  | 'Employment & Skill Development'
  | 'Healthcare'
  | 'Housing & Infrastructure'
  | 'Senior Citizens'
  | 'Business & Entrepreneurship'
  | 'Disability & Social Security';

export type BeneficiaryGroup =
  | 'Senior Citizens'
  | 'Students'
  | 'Farmers'
  | 'Women'
  | 'Unemployed Citizens'
  | 'Entrepreneurs'
  | 'Economically Weaker Sections'
  | 'Persons with Disabilities';

export type SocialCategory =
  | 'General'
  | 'OBC'
  | 'SC'
  | 'ST'
  | 'Prefer not to say';

export type EligibilityStatus = 'eligible' | 'potential' | 'not-eligible';

export type RuleStatus = 'matched' | 'unmatched' | 'missing';

export interface DocumentRequirement {
  id: string;
  category: string;
  name: string;
  required: boolean;
  defaultReady?: boolean;
  howToObtain: string;
}

export interface SchemeBenefitCard {
  label: string;
  value: string;
  detail: string;
}

export interface SchemeFaqItem {
  question: string;
  answer: string;
}

export type UrlVerificationStatus =
  | 'VERIFIED'
  | 'OFFLINE_ONLY'
  | 'NOT_FOUND_AFTER_RESEARCH'
  | 'NEEDS_MANUAL_REVIEW'
  | 'PENDING_RESEARCH';

export interface Scheme {
  id: string;
  slug?: string;
  name: string;
  shortName: string;
  ministry?: string;
  department: string;
  category: SchemeCategory;
  rawCategory?: string;
  beneficiaryGroups: BeneficiaryGroup[];
  beneficiaryTypeRaw?: string;
  state: string; // 'All India' or specific state
  level?: string;
  applicationMode?: string;
  ageGroup: '18-25' | '26-59' | '60+' | 'All Ages';
  ageMin: number;
  ageMax: number;
  occupation: string; // primary occupation filter value
  allowedOccupations: string[];
  genderRestriction?: 'Female' | 'Male';
  eligibilityGender?: 'all' | 'female' | 'male';
  eligibilityCaste?: SocialCategory[];
  eligibilityResidence?: 'both' | 'rural' | 'urban';
  eligibilityStates?: string[];
  eligibilityDisability?: boolean;
  eligibilityBpl?: boolean;
  requiresDisability?: boolean;
  requiresEws?: boolean;
  allowedSocialCategories?: SocialCategory[];
  incomeFilter: 'Up to 2.5L' | 'Up to 8L' | 'No Limit';
  incomeMax: number | null; // null means no strict ceiling
  educationFilter: 'Class 10+' | 'Graduate' | 'Any';
  educationRequirementText: string;
  benefitSummary: string;
  benefitFull?: string;
  benefitCards: SchemeBenefitCard[];
  description: string;
  overview: string;
  objectives: string[];
  schemeType: string;
  eligibilityBullets: string[];
  criteriaHighlights: string[];
  eligibilityText?: string;
  eligibilityGeneral?: string;
  exclusions?: string;
  faqs?: SchemeFaqItem[];
  documents: DocumentRequirement[];
  applicationSteps: string[];
  deadline: string;
  importantConditions: string;
  officialPortalUrl: string;
  officialDomain: string;
  officialUrl?: string | null;
  applicationUrl?: string | null;
  guidelineUrl?: string | null;
  applyUrl?: string;
  mySchemeUrl?: string;
  sourceUrl?: string;
  benefits?: string;
  documentsRequired?: string;
  applicationProcess?: string;
  sourceType?: 'manual' | 'dataset' | 'api';
  hasStructuredRules?: boolean;
  hasStructuredAge?: boolean;
  hasStructuredIncome?: boolean;
  hasStructuredState?: boolean;
  hasStructuredGender?: boolean;
  hasStructuredCaste?: boolean;
  hasStructuredResidence?: boolean;
  hasStructuredDisability?: boolean;
  hasStructuredBpl?: boolean;
  reviewFlags?: string[];
  scrapedAt?: string;
  tags: string[];
  verifiedDate: string;
  verificationStatus: 'Verified' | 'Pending';
  isSelected200?: boolean;
  officialUrlStatus?: UrlVerificationStatus;
  applicationUrlStatus?: UrlVerificationStatus;
  verificationNote?: string | null;
  active: boolean;
  extraRuleLabel?: string;
  extraRuleReq?: string;
  extraRuleNote?: string;
  extraRuleKey?: 'hasCategoryCertificate' | 'hasLandholdingRecord' | 'hasBusinessPlan';
  englishName?: string;
  englishShortName?: string;
  translatedLang?: Language;
  translationSource?: 'cache' | 'gemini' | 'none';
  createdAt?: string;
  updatedAt?: string;
}

export interface DatasetAttribution {
  datasetName: string;
  publisher: string;
  license: string;
  sourceUrl: string;
  snapshotDate: string;
  notice: string;
}

export interface DatasetFacets {
  states: string[];
  ministries: string[];
  categories: SchemeCategory[];
  beneficiaryGroups: BeneficiaryGroup[];
  occupations: string[];
  categoryCounts: Record<string, number>;
  groupCounts: Record<string, number>;
}

export interface DatasetMeta {
  rawRowCount: number;
  importedCount: number;
  duplicatesRemoved: number;
  flaggedForReviewCount: number;
  centralCount: number;
  stateCount: number;
  withApplyUrlCount: number;
  withOfficialUrlCount: number;
  selected200Count?: number;
  verifiedOfficialCount?: number;
  verifiedApplicationCount?: number;
  offlineOnlyCount?: number;
  manualReviewCount?: number;
  pendingResearchCount?: number;
  structuredAgeCount: number;
  structuredIncomeCount: number;
  attribution: DatasetAttribution;
  facets: DatasetFacets;
}

export interface CitizenProfile {
  name: string;
  age: number | null;
  gender: string;
  state: string;
  district: string;
  areaType: 'Rural' | 'Urban';
  occupation: string;
  annualIncome: number | null;
  incomeCategory: string;
  socialCategory: SocialCategory;
  ewsHolder: boolean;
  hasDisability: boolean;
  disabilityPercentage: number | null;
  highestEducation: string;
  currentEducation: string;
  interestedCategories: SchemeCategory[];
  interestedGroups: BeneficiaryGroup[];
  notes: string;
  savedOnDevice: boolean;
  hasCategoryCertificate?: boolean;
  hasLandholdingRecord?: boolean;
  hasBusinessPlan?: boolean;
}

export interface EligibilityRuleResult {
  label: string;
  profileValue: string;
  requirement: string;
  status: RuleStatus;
  note: string;
}

export interface EligibilityAssessment {
  schemeId: string;
  status: EligibilityStatus;
  statusLabel: string;
  rows: EligibilityRuleResult[];
  matchedCount: number;
  unmatchedCount: number;
  missingCount: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  targetRoute: string;
  read: boolean;
}

export interface ActivityItem {
  id: string;
  type: 'eligibility' | 'save' | 'document' | 'profile' | 'scheme';
  description: string;
  highlight: string;
  timestamp: string;
}

export interface EligibilityHistoryItem {
  id: string;
  schemeId: string;
  schemeName: string;
  status: EligibilityStatus;
  matchedCount: number;
  totalRules: number;
  checkedAt: string;
}

export interface AuthSession {
  role: 'guest' | 'citizen' | 'admin';
  name: string;
  email: string;
  location: string;
  initials: string;
}

export type AssistantRole = 'guide' | 'eligibility' | 'documents';

export type AssistantMode = 'fast' | 'balanced' | 'detailed';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
  timestamp: string;
  model?: string;
  assistantRole?: AssistantRole;
  assistantMode?: AssistantMode;
}

export interface AllSchemesQuery {
  q?: string;
  category?: string;
  state?: string;
  level?: string;
  group?: string;
  occupation?: string;
  ageGroup?: string;
  incomeFilter?: string;
  verified?: 'Verified' | 'Pending' | '';
  sort?: 'verified' | 'name-asc' | 'name-desc';
}

export type RoutePage =
  | 'home'
  | 'all-schemes'
  | 'finder'
  | 'recommendations'
  | 'scheme-details'
  | 'eligibility'
  | 'documents'
  | 'guidance'
  | 'dashboard'
  | 'admin'
  | 'auth';

export interface RouteState {
  page: RoutePage;
  schemeId?: string;
  tab?: string;
  section?: string;
  query?: AllSchemesQuery;
}
