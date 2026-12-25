import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Scheme } from '../../src/types.ts';
import {
  applyTranslationToScheme,
  computeSchemeSourceHash,
  createDiskAndSupabaseStore,
  createSchemeTranslator,
} from './schemeTranslator.ts';

function makeSampleScheme(overrides: Partial<Scheme> = {}): Scheme {
  return {
    id: 'pm-kisan-test',
    slug: 'pm-kisan-test',
    name: 'Pradhan Mantri Kisan Samman Nidhi',
    shortName: 'PM-KISAN',
    category: 'Agriculture & Farmers',
    rawCategory: 'Agriculture and Cooperation',
    state: 'All India',
    level: 'Central',
    ministry: 'Ministry of Agriculture and Farmers Welfare',
    department: 'Department of Agriculture and Farmers Welfare',
    beneficiaryGroups: ['Farmers'],
    beneficiaryTypeRaw: 'Small and Marginal Farmers',
    ageGroup: '18-25',
    ageMin: 18,
    ageMax: 120,
    occupation: 'Farmer',
    allowedOccupations: ['Farmer'],
    genderRestriction: undefined,
    requiresDisability: false,
    requiresEws: false,
    allowedSocialCategories: [],
    incomeFilter: 'No Limit',
    incomeMax: null,
    educationFilter: 'Any',
    educationRequirementText: 'No minimum education required',
    applicationMode: 'Online & CSC',
    benefitSummary: '₹6,000 per year in 3 installments',
    benefitCards: [
      { label: 'Annual Support', value: '₹6,000 / year', detail: 'Paid in three equal installments of ₹2,000.' },
    ],
    description: 'Direct income support scheme for eligible landholding farmer families.',
    overview: 'Provides financial assistance of ₹6,000 annually via DBT directly to bank accounts.',
    objectives: ['Supplement farmer income', 'Support agricultural inputs'],
    schemeType: 'Central Sector Scheme',
    eligibilityBullets: ['Must be a landholding farmer family'],
    criteriaHighlights: ['Age 18+', 'Valid landholding record'],
    eligibilityText: 'All landholding farmer families subject to exclusion criteria.',
    eligibilityGeneral: 'Must own cultivable land in India.',
    exclusions: 'Institutional landholders and income tax payers are excluded.',
    faqs: [{ question: 'Who is eligible?', answer: 'Landholding farmer families.' }],
    documents: [
      {
        id: 'doc-1',
        name: 'Aadhaar Card',
        category: 'Identity Proof',
        required: true,
        howToObtain: 'UIDAI / CSC center',
      },
      {
        id: 'doc-2',
        name: '7/12 Land Extract',
        category: 'Land Record',
        required: true,
        howToObtain: 'State Revenue Portal',
      },
    ],
    documentsRequired: 'Aadhaar Card, Bank Passbook, Land Record',
    applicationSteps: ['Visit official portal pmkisan.gov.in', 'Complete e-KYC'],
    applicationProcess: 'Apply via pmkisan.gov.in or nearest CSC.',
    deadline: 'Open throughout the year',
    importantConditions: 'Aadhaar seeding and e-KYC mandatory.',
    officialPortalUrl: 'https://pmkisan.gov.in/',
    officialDomain: 'pmkisan.gov.in',
    officialUrl: 'https://pmkisan.gov.in/',
    applicationUrl: 'https://pmkisan.gov.in/RegistrationFormNew.aspx',
    guidelineUrl: null,
    tags: ['Farmer', 'DBT', 'Agriculture'],
    verifiedDate: '12 Aug 2026',
    verificationStatus: 'Verified',
    officialUrlStatus: 'VERIFIED',
    applicationUrlStatus: 'VERIFIED',
    verificationNote: 'Official portal verified against india.gov.in',
    active: true,
    extraRuleLabel: 'Landholding Record',
    extraRuleReq: 'Valid 7/12 extract required',
    extraRuleNote: 'Confirm mutation entry with Tehsil office',
    extraRuleKey: 'hasLandholdingRecord',
    ...overrides,
  };
}

test('computeSchemeSourceHash is deterministic and changes when English source changes', () => {
  const s1 = makeSampleScheme();
  const s2 = makeSampleScheme();
  const s3 = makeSampleScheme({ benefitSummary: '₹8,000 per year in 4 installments' });

  assert.equal(computeSchemeSourceHash(s1, 'summary'), computeSchemeSourceHash(s2, 'summary'));
  assert.notEqual(computeSchemeSourceHash(s1, 'summary'), computeSchemeSourceHash(s3, 'summary'));
  assert.notEqual(computeSchemeSourceHash(s1, 'summary'), computeSchemeSourceHash(s1, 'full'));
});

test('applyTranslationToScheme translates text fields while preserving URLs, IDs, and eligibility rules', () => {
  const source = makeSampleScheme();
  const translated = applyTranslationToScheme(
    source,
    {
      name: 'प्रधानमंत्री किसान सम्मान निधि',
      shortName: 'पीएम-किसान',
      description: 'पात्र भूमिधारक किसान परिवारों के लिए प्रत्यक्ष आय सहायता योजना।',
      department: 'कृषि एवं किसान कल्याण विभाग',
      benefitSummary: 'प्रति वर्ष ₹6,000 तीन किस्तों में',
      documents: [
        {
          id: 'doc-1',
          name: 'आधार कार्ड',
          category: 'पहचान प्रमाण',
          howToObtain: 'यूआईडीएआई / सीएससी केंद्र',
        },
        {
          id: 'doc-2',
          name: '7/12 भूमि अभिलेख',
          category: 'भूमि अभिलेख',
          howToObtain: 'राज्य राजस्व पोर्टल',
        },
      ],
      faqs: [{ question: 'कौन पात्र है?', answer: 'भूमिधारक किसान परिवार।' }],
    },
    'hi',
    'gemini',
  );

  assert.equal(translated.name, 'प्रधानमंत्री किसान सम्मान निधि');
  assert.equal(translated.englishName, 'Pradhan Mantri Kisan Samman Nidhi');
  assert.equal(translated.englishShortName, 'PM-KISAN');
  assert.equal(translated.translatedLang, 'hi');
  assert.equal(translated.id, source.id);
  assert.equal(translated.officialUrl, source.officialUrl);
  assert.equal(translated.applicationUrl, source.applicationUrl);
  assert.equal(translated.officialDomain, source.officialDomain);
  assert.equal(translated.verificationStatus, source.verificationStatus);
  assert.deepEqual(translated.beneficiaryGroups, source.beneficiaryGroups);
  assert.equal(translated.documents[0].id, 'doc-1');
  assert.equal(translated.documents[0].required, true);
  assert.equal(translated.documents[0].name, 'आधार कार्ड');
  assert.equal(translated.faqs?.[0].question, 'कौन पात्र है?');
});

test('schemeTranslator deduplicates concurrent calls, caches on disk, and uses separate Hindi & Marathi entries', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-trans-test-'));
  const cacheFile = path.join(tmpDir, 'cache.json');
  const store = createDiskAndSupabaseStore(cacheFile);

  let batchCalls = 0;
  const translator = createSchemeTranslator(
    {
      hasApiKey: () => true,
      translateSummaryBatch: async (schemes, lang) => {
        batchCalls++;
        await new Promise((r) => setTimeout(r, 25));
        const map = new Map();
        for (const s of schemes) {
          map.set(s.id, {
            name: lang === 'hi' ? `हिन्दी: ${s.name}` : `मराठी: ${s.name}`,
            shortName: lang === 'hi' ? 'पीएम-किसान' : 'पीएम-किसान (मराठी)',
            description: lang === 'hi' ? 'हिन्दी विवरण' : 'मराठी तपशील',
            department: lang === 'hi' ? 'कृषि विभाग' : 'कृषी विभाग',
            schemeType: lang === 'hi' ? 'केंद्रीय योजना' : 'केंद्रीय योजना',
            benefitSummary: lang === 'hi' ? '₹6,000 प्रति वर्ष' : 'दरवर्षी ₹6,000',
          });
        }
        return { fieldsBySchemeId: map, model: 'gemini-3.5-flash-lite' };
      },
    },
    store,
  );

  const scheme = makeSampleScheme();

  // Two concurrent calls for Hindi should hit Gemini only once
  const [hiA, hiB] = await Promise.all([
    translator.translateSchemes([scheme], 'hi', { tier: 'summary' }),
    translator.translateSchemes([scheme], 'hi', { tier: 'summary' }),
  ]);
  assert.equal(batchCalls, 1);
  assert.equal(hiA.schemes[0].name, 'हिन्दी: Pradhan Mantri Kisan Samman Nidhi');
  assert.equal(hiB.schemes[0].name, 'हिन्दी: Pradhan Mantri Kisan Samman Nidhi');

  // Cached Hindi call should not hit Gemini
  const hiCached = await translator.translateSchemes([scheme], 'hi', { tier: 'summary' });
  assert.equal(batchCalls, 1);
  assert.equal(hiCached.cacheHits, 1);
  assert.equal(hiCached.generatedCount, 0);

  // Marathi uses distinct translation entry
  const mrRes = await translator.translateSchemes([scheme], 'mr', { tier: 'summary' });
  assert.equal(batchCalls, 2);
  assert.equal(mrRes.schemes[0].name, 'मराठी: Pradhan Mantri Kisan Samman Nidhi');

  // English returns unmodified source without hitting Gemini
  const enRes = await translator.translateSchemes([scheme], 'en', { tier: 'summary' });
  assert.equal(batchCalls, 2);
  assert.equal(enRes.schemes[0].name, scheme.name);

  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('schemeTranslator reports missing-api-key cleanly without inventing fake translations', async () => {
  const translator = createSchemeTranslator(
    {
      hasApiKey: () => false,
    },
    {},
  );
  const scheme = makeSampleScheme();
  const res = await translator.translateSchemes([scheme], 'hi', { tier: 'full' });

  assert.equal(res.status, 'missing-api-key');
  assert.equal(res.missingKeyCount, 1);
  assert.equal(res.generatedCount, 0);
  assert.equal(res.schemes[0].name, scheme.name);
});
