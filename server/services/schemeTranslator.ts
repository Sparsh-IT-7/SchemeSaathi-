import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import type { Language, Scheme } from '../../src/types.ts';
import { createAdminClient, createAnonClient, getSupabaseEnvStatus } from '../supabase.ts';

export type TranslatableLanguage = 'hi' | 'mr';
export type TranslationTier = 'summary' | 'full';
export type TranslationStatus = 'ok' | 'partial' | 'missing-api-key' | 'error';

export interface TranslatedBenefitCard {
  label: string;
  value: string;
  detail: string;
}

export interface TranslatedDocumentItem {
  id: string;
  name: string;
  category: string;
  howToObtain: string;
}

export interface TranslatedFaqItem {
  question: string;
  answer: string;
}

export interface TranslatedSchemeFields {
  name?: string;
  shortName?: string;
  description?: string;
  ministry?: string | null;
  department?: string;
  rawCategory?: string | null;
  schemeType?: string;
  applicationMode?: string | null;
  beneficiaryTypeRaw?: string | null;
  benefitSummary?: string;
  verificationNote?: string | null;
  tags?: string[];
  overview?: string;
  objectives?: string[];
  benefits?: string | null;
  benefitCards?: TranslatedBenefitCard[];
  eligibilityText?: string | null;
  eligibilityGeneral?: string | null;
  eligibilityBullets?: string[];
  criteriaHighlights?: string[];
  exclusions?: string | null;
  educationRequirementText?: string;
  importantConditions?: string;
  deadline?: string;
  documents?: TranslatedDocumentItem[];
  documentsRequired?: string | null;
  applicationSteps?: string[];
  applicationProcess?: string | null;
  faqs?: TranslatedFaqItem[];
  extraRuleLabel?: string | null;
  extraRuleReq?: string | null;
  extraRuleNote?: string | null;
}

export interface CachedTranslationRecord {
  schemeId: string;
  language: TranslatableLanguage;
  tier: TranslationTier;
  sourceHash: string;
  fields: TranslatedSchemeFields;
  model: string;
  updatedAt: string;
}

export interface TranslationGeneratorResult {
  fieldsBySchemeId: Map<string, TranslatedSchemeFields>;
  model: string;
}

export interface TranslateSchemesResult {
  schemes: Scheme[];
  status: TranslationStatus;
  cacheHits: number;
  generatedCount: number;
  missingKeyCount: number;
  errorCount: number;
}

const CACHE_SCHEMA_VERSION = 'v1';
const CACHE_FILE_PATH = path.resolve(process.cwd(), 'data/scheme-translations-cache.json');
const MAX_MEMORY_CACHE_SIZE = 6000;
const SUMMARY_BATCH_SIZE = 6;
const SUMMARY_MAX_CONCURRENT_BATCHES = 3;

function normalizeText(value: unknown, maxLen = 4000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function normalizeStringList(arr: unknown, maxItems = 25, maxItemLen = 600): string[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((item) => normalizeText(item, maxItemLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function extractTranslatableInput(scheme: Scheme, tier: TranslationTier): Record<string, unknown> {
  const summaryInput: Record<string, unknown> = {
    id: scheme.id,
    name: normalizeText(scheme.englishName || scheme.name, 400),
    shortName: normalizeText(scheme.englishShortName || scheme.shortName, 160),
    description: normalizeText(scheme.description, 1500),
    ministry: normalizeText(scheme.ministry, 300) || null,
    department: normalizeText(scheme.department, 300),
    rawCategory: normalizeText(scheme.rawCategory, 200) || null,
    schemeType: normalizeText(scheme.schemeType, 180),
    applicationMode: normalizeText(scheme.applicationMode, 120) || null,
    beneficiaryTypeRaw: normalizeText(scheme.beneficiaryTypeRaw, 300) || null,
    benefitSummary: normalizeText(scheme.benefitSummary, 600),
    verificationNote: normalizeText(scheme.verificationNote, 500) || null,
    tags: normalizeStringList(scheme.tags, 6, 80),
  };

  if (tier === 'summary') {
    return summaryInput;
  }

  return {
    ...summaryInput,
    overview: normalizeText(scheme.overview, 4000),
    objectives: normalizeStringList(scheme.objectives, 12, 400),
    benefits: normalizeText(scheme.benefits, 5000) || null,
    benefitCards: Array.isArray(scheme.benefitCards)
      ? scheme.benefitCards.slice(0, 8).map((c) => ({
          label: normalizeText(c.label, 120),
          value: normalizeText(c.value, 240),
          detail: normalizeText(c.detail, 400),
        }))
      : [],
    eligibilityText: normalizeText(scheme.eligibilityText, 5000) || null,
    eligibilityGeneral: normalizeText(scheme.eligibilityGeneral, 2500) || null,
    eligibilityBullets: normalizeStringList(scheme.eligibilityBullets, 20, 500),
    criteriaHighlights: normalizeStringList(scheme.criteriaHighlights, 12, 240),
    exclusions: normalizeText(scheme.exclusions, 3000) || null,
    educationRequirementText: normalizeText(scheme.educationRequirementText, 300),
    importantConditions: normalizeText(scheme.importantConditions, 1200),
    deadline: normalizeText(scheme.deadline, 300),
    documents: Array.isArray(scheme.documents)
      ? scheme.documents.slice(0, 25).map((d) => ({
          id: d.id,
          name: normalizeText(d.name, 250),
          category: normalizeText(d.category, 120),
          howToObtain: normalizeText(d.howToObtain, 400),
        }))
      : [],
    documentsRequired: normalizeText(scheme.documentsRequired, 4000) || null,
    applicationSteps: normalizeStringList(scheme.applicationSteps, 20, 700),
    applicationProcess: normalizeText(scheme.applicationProcess, 5000) || null,
    faqs: Array.isArray(scheme.faqs)
      ? scheme.faqs.slice(0, 12).map((f) => ({
          question: normalizeText(f.question, 500),
          answer: normalizeText(f.answer, 1200),
        }))
      : [],
    extraRuleLabel: normalizeText(scheme.extraRuleLabel, 200) || null,
    extraRuleReq: normalizeText(scheme.extraRuleReq, 300) || null,
    extraRuleNote: normalizeText(scheme.extraRuleNote, 500) || null,
  };
}

export function computeSchemeSourceHash(scheme: Scheme, tier: TranslationTier): string {
  const payload = {
    v: CACHE_SCHEMA_VERSION,
    tier,
    data: extractTranslatableInput(scheme, tier),
  };
  return crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex').slice(0, 24);
}

export function applyTranslationToScheme(
  scheme: Scheme,
  fields: TranslatedSchemeFields,
  language: Language,
  source: 'cache' | 'gemini' = 'cache',
): Scheme {
  if (language === 'en') {
    return scheme;
  }

  const next: Scheme = {
    ...scheme,
    englishName: scheme.englishName || scheme.name,
    englishShortName: scheme.englishShortName || scheme.shortName,
    translatedLang: language,
    translationSource: source,
  };

  if (fields.name?.trim()) next.name = fields.name.trim();
  if (fields.shortName?.trim()) next.shortName = fields.shortName.trim();
  if (fields.description?.trim()) next.description = fields.description.trim();
  if (fields.ministry && fields.ministry.trim()) next.ministry = fields.ministry.trim();
  if (fields.department?.trim()) next.department = fields.department.trim();
  if (fields.rawCategory && fields.rawCategory.trim()) next.rawCategory = fields.rawCategory.trim();
  if (fields.schemeType?.trim()) next.schemeType = fields.schemeType.trim();
  if (fields.applicationMode && fields.applicationMode.trim()) next.applicationMode = fields.applicationMode.trim();
  if (fields.beneficiaryTypeRaw && fields.beneficiaryTypeRaw.trim()) {
    next.beneficiaryTypeRaw = fields.beneficiaryTypeRaw.trim();
  }
  if (fields.benefitSummary?.trim()) next.benefitSummary = fields.benefitSummary.trim();
  if (fields.verificationNote && fields.verificationNote.trim()) {
    next.verificationNote = fields.verificationNote.trim();
  }
  if (Array.isArray(fields.tags) && fields.tags.length > 0) {
    next.tags = fields.tags.filter((t) => typeof t === 'string' && t.trim()).map((t) => t.trim());
  }

  if (fields.overview?.trim()) next.overview = fields.overview.trim();
  if (Array.isArray(fields.objectives) && fields.objectives.length > 0) {
    next.objectives = fields.objectives.filter((o) => typeof o === 'string' && o.trim());
  }
  if (fields.benefits && fields.benefits.trim()) next.benefits = fields.benefits.trim();

  if (Array.isArray(fields.benefitCards) && fields.benefitCards.length > 0) {
    next.benefitCards = scheme.benefitCards.map((orig, idx) => {
      const tr = fields.benefitCards?.[idx];
      if (!tr) return orig;
      return {
        label: tr.label?.trim() || orig.label,
        value: tr.value?.trim() || orig.value,
        detail: tr.detail?.trim() || orig.detail,
      };
    });
  }

  if (fields.eligibilityText && fields.eligibilityText.trim()) next.eligibilityText = fields.eligibilityText.trim();
  if (fields.eligibilityGeneral && fields.eligibilityGeneral.trim()) {
    next.eligibilityGeneral = fields.eligibilityGeneral.trim();
  }
  if (Array.isArray(fields.eligibilityBullets) && fields.eligibilityBullets.length > 0) {
    next.eligibilityBullets = fields.eligibilityBullets.filter((b) => typeof b === 'string' && b.trim());
  }
  if (Array.isArray(fields.criteriaHighlights) && fields.criteriaHighlights.length > 0) {
    next.criteriaHighlights = fields.criteriaHighlights.filter((c) => typeof c === 'string' && c.trim());
  }
  if (fields.exclusions && fields.exclusions.trim()) next.exclusions = fields.exclusions.trim();
  if (fields.educationRequirementText?.trim()) {
    next.educationRequirementText = fields.educationRequirementText.trim();
  }
  if (fields.importantConditions?.trim()) next.importantConditions = fields.importantConditions.trim();
  if (fields.deadline?.trim()) next.deadline = fields.deadline.trim();

  if (Array.isArray(fields.documents) && fields.documents.length > 0 && Array.isArray(scheme.documents)) {
    const byId = new Map(fields.documents.map((d) => [d.id, d]));
    next.documents = scheme.documents.map((orig, idx) => {
      const tr = byId.get(orig.id) ?? fields.documents?.[idx];
      if (!tr) return orig;
      return {
        ...orig,
        id: orig.id,
        required: orig.required,
        name: tr.name?.trim() || orig.name,
        category: tr.category?.trim() || orig.category,
        howToObtain: tr.howToObtain?.trim() || orig.howToObtain,
      };
    });
  }

  if (fields.documentsRequired && fields.documentsRequired.trim()) {
    next.documentsRequired = fields.documentsRequired.trim();
  }
  if (Array.isArray(fields.applicationSteps) && fields.applicationSteps.length > 0) {
    next.applicationSteps = fields.applicationSteps.filter((s) => typeof s === 'string' && s.trim());
  }
  if (fields.applicationProcess && fields.applicationProcess.trim()) {
    next.applicationProcess = fields.applicationProcess.trim();
  }
  if (Array.isArray(fields.faqs) && fields.faqs.length > 0 && Array.isArray(scheme.faqs)) {
    next.faqs = scheme.faqs.map((orig, idx) => {
      const tr = fields.faqs?.[idx];
      if (!tr) return orig;
      return {
        question: tr.question?.trim() || orig.question,
        answer: tr.answer?.trim() || orig.answer,
      };
    });
  }
  if (fields.extraRuleLabel && fields.extraRuleLabel.trim()) next.extraRuleLabel = fields.extraRuleLabel.trim();
  if (fields.extraRuleReq && fields.extraRuleReq.trim()) next.extraRuleReq = fields.extraRuleReq.trim();
  if (fields.extraRuleNote && fields.extraRuleNote.trim()) next.extraRuleNote = fields.extraRuleNote.trim();

  // Safety guard: URLs, IDs, verification statuses, and numeric eligibility rules never mutate
  next.id = scheme.id;
  next.slug = scheme.slug;
  next.officialUrl = scheme.officialUrl;
  next.applicationUrl = scheme.applicationUrl;
  next.guidelineUrl = scheme.guidelineUrl;
  next.officialPortalUrl = scheme.officialPortalUrl;
  next.officialDomain = scheme.officialDomain;
  next.applyUrl = scheme.applyUrl;
  next.mySchemeUrl = scheme.mySchemeUrl;
  next.sourceUrl = scheme.sourceUrl;
  next.verificationStatus = scheme.verificationStatus;
  next.officialUrlStatus = scheme.officialUrlStatus;
  next.applicationUrlStatus = scheme.applicationUrlStatus;
  next.state = scheme.state;
  next.category = scheme.category;
  next.level = scheme.level;
  next.beneficiaryGroups = scheme.beneficiaryGroups;

  return next;
}

const SUMMARY_ITEM_SCHEMA = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    shortName: { type: 'string' },
    description: { type: 'string' },
    ministry: { type: 'string' },
    department: { type: 'string' },
    rawCategory: { type: 'string' },
    schemeType: { type: 'string' },
    applicationMode: { type: 'string' },
    beneficiaryTypeRaw: { type: 'string' },
    benefitSummary: { type: 'string' },
    verificationNote: { type: 'string' },
    tags: { type: 'array', items: { type: 'string' } },
  },
  required: ['id', 'name', 'shortName', 'description', 'department', 'schemeType', 'benefitSummary'],
};

const SUMMARY_BATCH_SCHEMA = {
  type: 'object',
  properties: {
    items: {
      type: 'array',
      items: SUMMARY_ITEM_SCHEMA,
    },
  },
  required: ['items'],
};

const FULL_SCHEME_SCHEMA = {
  type: 'object',
  properties: {
    name: { type: 'string' },
    shortName: { type: 'string' },
    description: { type: 'string' },
    ministry: { type: 'string' },
    department: { type: 'string' },
    rawCategory: { type: 'string' },
    schemeType: { type: 'string' },
    applicationMode: { type: 'string' },
    beneficiaryTypeRaw: { type: 'string' },
    benefitSummary: { type: 'string' },
    verificationNote: { type: 'string' },
    tags: { type: 'array', items: { type: 'string' } },
    overview: { type: 'string' },
    objectives: { type: 'array', items: { type: 'string' } },
    benefits: { type: 'string' },
    benefitCards: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          label: { type: 'string' },
          value: { type: 'string' },
          detail: { type: 'string' },
        },
        required: ['label', 'value', 'detail'],
      },
    },
    eligibilityText: { type: 'string' },
    eligibilityGeneral: { type: 'string' },
    eligibilityBullets: { type: 'array', items: { type: 'string' } },
    criteriaHighlights: { type: 'array', items: { type: 'string' } },
    exclusions: { type: 'string' },
    educationRequirementText: { type: 'string' },
    importantConditions: { type: 'string' },
    deadline: { type: 'string' },
    documents: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          category: { type: 'string' },
          howToObtain: { type: 'string' },
        },
        required: ['id', 'name', 'category', 'howToObtain'],
      },
    },
    documentsRequired: { type: 'string' },
    applicationSteps: { type: 'array', items: { type: 'string' } },
    applicationProcess: { type: 'string' },
    faqs: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          question: { type: 'string' },
          answer: { type: 'string' },
        },
        required: ['question', 'answer'],
      },
    },
    extraRuleLabel: { type: 'string' },
    extraRuleReq: { type: 'string' },
    extraRuleNote: { type: 'string' },
  },
  required: [
    'name',
    'shortName',
    'description',
    'department',
    'schemeType',
    'benefitSummary',
    'overview',
    'importantConditions',
    'deadline',
  ],
};

function buildTranslationSystemInstruction(lang: TranslatableLanguage, tier: TranslationTier): string {
  const targetLangRule =
    lang === 'hi'
      ? [
          'TARGET LANGUAGE: Natural, clear, respectful citizen Hindi in Devanagari script ONLY (हिंदी).',
          'Do NOT mix Marathi words/grammar (such as आहे, नाही, साठी, द्वारे) and do NOT leave English sentences untranslated.',
        ].join('\n')
      : [
          'TARGET LANGUAGE: Natural, clear Maharashtra Marathi in Devanagari script ONLY (मराठी).',
          'Use genuine Marathi phrasing and grammar (e.g., आहे, नाहीत, साठी, अर्ज करा, पात्रता, कागदपत्रे, शासकीय योजना).',
          'NEVER use Hindi words/grammar (such as है, हैं, नहीं, के लिए, आवेदन करें, दस्तावेज़ की आवश्यकता है).',
        ].join('\n');

  return [
    'You are an expert Indian government civic translator for SchemeSaathi.',
    targetLangRule,
    tier === 'full'
      ? 'TASK: Translate EVERY complete scheme detail field faithfully and completely. NEVER summarize, truncate, skip, or paraphrase away eligibility conditions, exclusions, benefit amounts, documents, FAQs, or steps.'
      : 'TASK: Translate every summary catalog field faithfully and completely.',
    'STRICT INVARIANTS:',
    '1. Keep scheme "id" and document "id" values 100% identical to input.',
    '2. Preserve all exact numbers, currency amounts (₹, Lakh, Crore), percentages, ages, dates, and statutory abbreviations (PM, DBT, UDID, e-KYC, Aadhaar, PAN, IFSC, CSC, BPL, SC, ST, OBC, EWS).',
    '3. Keep URLs, portal domains (.gov.in / .nic.in), and email addresses verbatim if they appear in text.',
    '4. For shortName, provide a concise translated short title while keeping recognizable official acronyms if present.',
    '5. If an optional input field is null or empty string, return empty string "" (or omit/keep empty) — NEVER invent criteria, URLs, or facts not present in the source.',
    '6. Return strictly valid JSON matching the requested schema with no markdown code fences.',
  ].join('\n\n');
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function extractJsonObject(rawText: string): unknown {
  const trimmed = rawText.trim();
  const withoutFence = trimmed.startsWith('```')
    ? trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()
    : trimmed;
  return JSON.parse(withoutFence);
}

function isRetryableStatus(err: unknown): boolean {
  const obj = err as { status?: number; statusCode?: number; code?: number; message?: string };
  const status = obj?.status ?? obj?.statusCode ?? obj?.code;
  if (status === 429 || status === 503 || status === 500 || status === 502 || status === 504) return true;
  const msg = String(obj?.message || '').toLowerCase();
  return msg.includes('resource_exhausted') || msg.includes('rate limit') || msg.includes('unavailable');
}

async function generateSummaryBatchWithGemini(
  schemes: Scheme[],
  lang: TranslatableLanguage,
): Promise<TranslationGeneratorResult> {
  const ai = getGeminiClient();
  if (!ai) {
    const err = new Error('GEMINI_API_KEY is not configured.');
    (err as Error & { code?: string }).code = 'MISSING_API_KEY';
    throw err;
  }

  const inputs = schemes.map((s) => extractTranslatableInput(s, 'summary'));
  const model = 'gemini-3.5-flash-lite';
  const prompt = `Translate the following ${inputs.length} Indian government scheme catalog entries into ${
    lang === 'hi' ? 'Hindi (Devanagari)' : 'Marathi (Devanagari)'
  }. Preserve each "id" identically.\n\nINPUT_JSON:\n${JSON.stringify({ items: inputs })}`;

  let lastErr: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model,
        input: prompt,
        system_instruction: buildTranslationSystemInstruction(lang, 'summary'),
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: SUMMARY_BATCH_SCHEMA,
        },
      });
      const parsed = extractJsonObject(interaction.output_text || '') as {
        items?: Array<TranslatedSchemeFields & { id?: string }>;
      };
      const map = new Map<string, TranslatedSchemeFields>();
      for (const item of parsed.items || []) {
        if (item && typeof item.id === 'string' && item.id.trim()) {
          const { id, ...rest } = item;
          map.set(id.trim(), rest);
        }
      }
      return { fieldsBySchemeId: map, model };
    } catch (err) {
      lastErr = err;
      if (isRetryableStatus(err) && attempt === 0) {
        await new Promise((r) => setTimeout(r, 450));
        continue;
      }
      break;
    }
  }
  throw lastErr;
}

async function generateFullSchemeWithGemini(
  scheme: Scheme,
  lang: TranslatableLanguage,
): Promise<TranslationGeneratorResult> {
  const ai = getGeminiClient();
  if (!ai) {
    const err = new Error('GEMINI_API_KEY is not configured.');
    (err as Error & { code?: string }).code = 'MISSING_API_KEY';
    throw err;
  }

  const inputObj = extractTranslatableInput(scheme, 'full');
  const prompt = `Translate this complete Indian government scheme record into ${
    lang === 'hi' ? 'natural Hindi (Devanagari)' : 'natural Marathi (Devanagari)'
  }. Keep all document IDs unchanged.\n\nINPUT_JSON:\n${JSON.stringify(inputObj)}`;

  const candidates: Array<{ model: 'gemini-helium' | 'gemini-3.5-flash-lite'; thinkingLevel?: 'low' }> = [
    { model: 'gemini-helium', thinkingLevel: 'low' },
    { model: 'gemini-3.5-flash-lite' },
  ];

  let lastErr: unknown;
  for (const cfg of candidates) {
    try {
      const interaction = await ai.interactions.create({
        model: cfg.model,
        input: prompt,
        system_instruction: buildTranslationSystemInstruction(lang, 'full'),
        store: false,
        ...(cfg.thinkingLevel ? { generation_config: { thinking_level: cfg.thinkingLevel } } : {}),
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: FULL_SCHEME_SCHEMA,
        },
      });
      const parsed = extractJsonObject(interaction.output_text || '') as TranslatedSchemeFields;
      const map = new Map<string, TranslatedSchemeFields>();
      map.set(scheme.id, parsed);
      return { fieldsBySchemeId: map, model: cfg.model };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

export interface TranslationGeneratorDeps {
  hasApiKey: () => boolean;
  translateSummaryBatch: (schemes: Scheme[], lang: TranslatableLanguage) => Promise<TranslationGeneratorResult>;
  translateFullSingle: (scheme: Scheme, lang: TranslatableLanguage) => Promise<TranslationGeneratorResult>;
}

export interface TranslationPersistenceStore {
  loadAllIntoMemory?: () => Map<string, CachedTranslationRecord>;
  persistRecord?: (record: CachedTranslationRecord) => void;
  fetchSupabaseBatch?: (
    schemeIds: string[],
    lang: TranslatableLanguage,
  ) => Promise<CachedTranslationRecord[]>;
  saveSupabaseRecords?: (records: CachedTranslationRecord[]) => Promise<void>;
}

function makeCacheKey(schemeId: string, lang: TranslatableLanguage, tier: TranslationTier): string {
  return `${schemeId}::${lang}::${tier}`;
}

export function createDiskAndSupabaseStore(cacheFilePath = CACHE_FILE_PATH): TranslationPersistenceStore {
  let saveTimer: ReturnType<typeof setTimeout> | null = null;
  let pendingRecords: Map<string, CachedTranslationRecord> | null = null;
  let supabaseTableMissing = false;

  const flushToDisk = () => {
    saveTimer = null;
    if (!pendingRecords) return;
    try {
      const dir = path.dirname(cacheFilePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const snapshot = Array.from(pendingRecords.values());
      const tmpPath = `${cacheFilePath}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(snapshot), 'utf-8');
      fs.renameSync(tmpPath, cacheFilePath);
    } catch {
      // Non-fatal disk persistence warning
    }
  };

  return {
    loadAllIntoMemory() {
      const map = new Map<string, CachedTranslationRecord>();
      try {
        if (!fs.existsSync(cacheFilePath)) return map;
        const parsed = JSON.parse(fs.readFileSync(cacheFilePath, 'utf-8')) as CachedTranslationRecord[];
        if (Array.isArray(parsed)) {
          for (const rec of parsed) {
            if (
              rec &&
              typeof rec.schemeId === 'string' &&
              (rec.language === 'hi' || rec.language === 'mr') &&
              (rec.tier === 'summary' || rec.tier === 'full') &&
              typeof rec.sourceHash === 'string' &&
              rec.fields
            ) {
              map.set(makeCacheKey(rec.schemeId, rec.language, rec.tier), rec);
            }
          }
        }
      } catch {
        // Corrupted cache file falls back cleanly to empty
      }
      pendingRecords = map;
      return map;
    },

    persistRecord(record) {
      if (!pendingRecords) pendingRecords = new Map();
      pendingRecords.set(makeCacheKey(record.schemeId, record.language, record.tier), record);
      if (!saveTimer) {
        saveTimer = setTimeout(flushToDisk, 400);
      }
    },

    async fetchSupabaseBatch(schemeIds, lang) {
      if (supabaseTableMissing || schemeIds.length === 0 || !getSupabaseEnvStatus().configured) {
        return [];
      }
      try {
        const anon = createAnonClient();
        const { data, error } = await anon
          .from('scheme_translations')
          .select('scheme_id, language, tier, source_hash, translated_fields, model, updated_at')
          .in('scheme_id', schemeIds)
          .eq('language', lang);

        if (error) {
          if (error.code === 'PGRST205' || /could not find the table/i.test(error.message || '')) {
            supabaseTableMissing = true;
          }
          return [];
        }
        return (data || []).map((row) => ({
          schemeId: String(row.scheme_id),
          language: row.language === 'mr' ? 'mr' : 'hi',
          tier: row.tier === 'summary' ? 'summary' : 'full',
          sourceHash: String(row.source_hash),
          fields: (row.translated_fields || {}) as TranslatedSchemeFields,
          model: String(row.model || 'supabase-cache'),
          updatedAt: String(row.updated_at || new Date().toISOString()),
        }));
      } catch {
        return [];
      }
    },

    async saveSupabaseRecords(records) {
      if (supabaseTableMissing || records.length === 0 || !getSupabaseEnvStatus().configured) {
        return;
      }
      const admin = createAdminClient();
      if (!admin) return;
      try {
        const rows = records.map((r) => ({
          scheme_id: r.schemeId,
          language: r.language,
          tier: r.tier,
          source_hash: r.sourceHash,
          translated_fields: r.fields,
          model: r.model,
        }));
        const { error } = await admin
          .from('scheme_translations')
          .upsert(rows, { onConflict: 'scheme_id,language,tier' });
        if (error && (error.code === 'PGRST205' || /could not find the table/i.test(error.message || ''))) {
          supabaseTableMissing = true;
        }
      } catch {
        // Non-blocking Supabase translation cache write
      }
    },
  };
}

export function createSchemeTranslator(
  customDeps?: Partial<TranslationGeneratorDeps>,
  store: TranslationPersistenceStore = createDiskAndSupabaseStore(),
) {
  const deps: TranslationGeneratorDeps = {
    hasApiKey: customDeps?.hasApiKey ?? (() => Boolean((process.env.GEMINI_API_KEY || '').trim())),
    translateSummaryBatch: customDeps?.translateSummaryBatch ?? generateSummaryBatchWithGemini,
    translateFullSingle: customDeps?.translateFullSingle ?? generateFullSchemeWithGemini,
  };

  const memoryCache: Map<string, CachedTranslationRecord> = store.loadAllIntoMemory
    ? store.loadAllIntoMemory()
    : new Map();
  const inFlight = new Map<string, Promise<CachedTranslationRecord | null>>();

  function putMemory(record: CachedTranslationRecord) {
    const key = makeCacheKey(record.schemeId, record.language, record.tier);
    memoryCache.delete(key);
    memoryCache.set(key, record);
    while (memoryCache.size > MAX_MEMORY_CACHE_SIZE) {
      const oldest = memoryCache.keys().next().value;
      if (!oldest) break;
      memoryCache.delete(oldest);
    }
    store.persistRecord?.(record);
  }

  function getCached(
    scheme: Scheme,
    lang: TranslatableLanguage,
    tier: TranslationTier,
  ): CachedTranslationRecord | null {
    // A fresh 'full' record satisfies both 'full' and 'summary' tiers
    const fullRec = memoryCache.get(makeCacheKey(scheme.id, lang, 'full'));
    if (fullRec && fullRec.sourceHash === computeSchemeSourceHash(scheme, 'full')) {
      return fullRec;
    }
    if (tier === 'summary') {
      const sumRec = memoryCache.get(makeCacheKey(scheme.id, lang, 'summary'));
      if (sumRec && sumRec.sourceHash === computeSchemeSourceHash(scheme, 'summary')) {
        return sumRec;
      }
    }
    return null;
  }

  async function translateSchemes(
    schemes: Scheme[],
    language: Language,
    options?: {
      tier?: TranslationTier;
      maxGenerate?: number;
      cacheOnly?: boolean;
    },
  ): Promise<TranslateSchemesResult> {
    if (language === 'en' || schemes.length === 0) {
      return {
        schemes,
        status: 'ok',
        cacheHits: schemes.length,
        generatedCount: 0,
        missingKeyCount: 0,
        errorCount: 0,
      };
    }

    const tier: TranslationTier = options?.tier ?? 'summary';
    const lang: TranslatableLanguage = language;
    const maxGenerate = options?.maxGenerate ?? schemes.length;
    const cacheOnly = Boolean(options?.cacheOnly);

    const resolvedMap = new Map<string, { fields: TranslatedSchemeFields; source: 'cache' | 'gemini' }>();
    const uncached: Scheme[] = [];

    for (const s of schemes) {
      const cached = getCached(s, lang, tier);
      if (cached) {
        resolvedMap.set(s.id, { fields: cached.fields, source: 'cache' });
      } else {
        uncached.push(s);
      }
    }

    // Hydrate from Supabase scheme_translations if memory missed
    if (uncached.length > 0 && store.fetchSupabaseBatch) {
      const supaRecords = await store.fetchSupabaseBatch(
        uncached.map((s) => s.id),
        lang,
      );
      for (const rec of supaRecords) {
        const matchedScheme = uncached.find((s) => s.id === rec.schemeId);
        if (!matchedScheme) continue;
        const expectedHash = computeSchemeSourceHash(matchedScheme, rec.tier);
        if (rec.sourceHash === expectedHash) {
          putMemory(rec);
        }
      }
      // Re-partition uncached after Supabase hydration
      const stillMissing: Scheme[] = [];
      for (const s of uncached) {
        const cached = getCached(s, lang, tier);
        if (cached) {
          resolvedMap.set(s.id, { fields: cached.fields, source: 'cache' });
        } else {
          stillMissing.push(s);
        }
      }
      uncached.length = 0;
      uncached.push(...stillMissing);
    }

    let generatedCount = 0;
    let missingKeyCount = 0;
    let errorCount = 0;

    if (!cacheOnly && uncached.length > 0 && maxGenerate > 0) {
      if (!deps.hasApiKey()) {
        missingKeyCount = uncached.length;
      } else {
        const toGenerate = uncached.slice(0, maxGenerate);
        const generatedRecords: CachedTranslationRecord[] = [];

        if (tier === 'full') {
          for (const scheme of toGenerate) {
            const hash = computeSchemeSourceHash(scheme, 'full');
            const flightKey = `${scheme.id}::${lang}::full::${hash}`;
            let promise = inFlight.get(flightKey);
            if (!promise) {
              promise = (async () => {
                try {
                  const res = await deps.translateFullSingle(scheme, lang);
                  const fields = res.fieldsBySchemeId.get(scheme.id);
                  if (!fields) return null;
                  const record: CachedTranslationRecord = {
                    schemeId: scheme.id,
                    language: lang,
                    tier: 'full',
                    sourceHash: hash,
                    fields,
                    model: res.model,
                    updatedAt: new Date().toISOString(),
                  };
                  putMemory(record);
                  return record;
                } finally {
                  inFlight.delete(flightKey);
                }
              })();
              inFlight.set(flightKey, promise);
            }

            try {
              const rec = await promise;
              if (rec) {
                resolvedMap.set(scheme.id, { fields: rec.fields, source: 'gemini' });
                generatedRecords.push(rec);
                generatedCount++;
              } else {
                errorCount++;
              }
            } catch (err) {
              if ((err as { code?: string })?.code === 'MISSING_API_KEY') {
                missingKeyCount++;
              } else {
                errorCount++;
              }
            }
          }
        } else {
          // Summary tier: split uncached into batches of SUMMARY_BATCH_SIZE, deduplicated per scheme
          const batches: Scheme[][] = [];
          const awaitedPromises: Array<{ scheme: Scheme; promise: Promise<CachedTranslationRecord | null> }> = [];
          const needBatch: Scheme[] = [];

          for (const scheme of toGenerate) {
            const hash = computeSchemeSourceHash(scheme, 'summary');
            const flightKey = `${scheme.id}::${lang}::summary::${hash}`;
            const existing = inFlight.get(flightKey);
            if (existing) {
              awaitedPromises.push({ scheme, promise: existing });
            } else {
              needBatch.push(scheme);
            }
          }

          for (let i = 0; i < needBatch.length; i += SUMMARY_BATCH_SIZE) {
            batches.push(needBatch.slice(i, i + SUMMARY_BATCH_SIZE));
          }

          for (let i = 0; i < batches.length; i += SUMMARY_MAX_CONCURRENT_BATCHES) {
            const chunk = batches.slice(i, i + SUMMARY_MAX_CONCURRENT_BATCHES);
            await Promise.all(
              chunk.map(async (batch) => {
                const resolvers = new Map<string, (rec: CachedTranslationRecord | null) => void>();
                const rejectors = new Map<string, (err: unknown) => void>();

                for (const s of batch) {
                  const hash = computeSchemeSourceHash(s, 'summary');
                  const fk = `${s.id}::${lang}::summary::${hash}`;
                  const p = new Promise<CachedTranslationRecord | null>((resolve, reject) => {
                    resolvers.set(s.id, resolve);
                    rejectors.set(s.id, reject);
                  });
                  inFlight.set(fk, p);
                }

                try {
                  const result = await deps.translateSummaryBatch(batch, lang);
                  for (const s of batch) {
                    const hash = computeSchemeSourceHash(s, 'summary');
                    const fk = `${s.id}::${lang}::summary::${hash}`;
                    inFlight.delete(fk);
                    const fields = result.fieldsBySchemeId.get(s.id);
                    if (fields) {
                      const rec: CachedTranslationRecord = {
                        schemeId: s.id,
                        language: lang,
                        tier: 'summary',
                        sourceHash: hash,
                        fields,
                        model: result.model,
                        updatedAt: new Date().toISOString(),
                      };
                      putMemory(rec);
                      resolvedMap.set(s.id, { fields, source: 'gemini' });
                      generatedRecords.push(rec);
                      generatedCount++;
                      resolvers.get(s.id)?.(rec);
                    } else {
                      errorCount++;
                      resolvers.get(s.id)?.(null);
                    }
                  }
                } catch (err) {
                  const isMissing = (err as { code?: string })?.code === 'MISSING_API_KEY';
                  for (const s of batch) {
                    const hash = computeSchemeSourceHash(s, 'summary');
                    const fk = `${s.id}::${lang}::summary::${hash}`;
                    inFlight.delete(fk);
                    if (isMissing) missingKeyCount++;
                    else errorCount++;
                    rejectors.get(s.id)?.(err);
                  }
                }
              }),
            );
          }

          for (const item of awaitedPromises) {
            try {
              const rec = await item.promise;
              if (rec) {
                resolvedMap.set(item.scheme.id, { fields: rec.fields, source: 'cache' });
              }
            } catch {
              errorCount++;
            }
          }
        }

        if (generatedRecords.length > 0 && store.saveSupabaseRecords) {
          void store.saveSupabaseRecords(generatedRecords);
        }
      }
    }

    const translatedSchemes = schemes.map((s) => {
      const hit = resolvedMap.get(s.id);
      if (!hit) return s;
      return applyTranslationToScheme(s, hit.fields, lang, hit.source);
    });

    const status: TranslationStatus =
      missingKeyCount > 0 && generatedCount === 0 && resolvedMap.size === 0
        ? 'missing-api-key'
        : missingKeyCount > 0 || errorCount > 0
          ? resolvedMap.size > 0
            ? 'partial'
            : 'error'
          : 'ok';

    return {
      schemes: translatedSchemes,
      status,
      cacheHits: resolvedMap.size - generatedCount,
      generatedCount,
      missingKeyCount,
      errorCount,
    };
  }

  return {
    translateSchemes,
    getCacheSize: () => memoryCache.size,
  };
}

export const schemeTranslator = createSchemeTranslator();
