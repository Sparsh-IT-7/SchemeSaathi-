import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSchemeInsertFromInput,
  isBlockedDirectoryUrl,
  isPdfOrDocumentUrl,
  mapClientSchemeToDbRow,
  mapSchemeRowToClient,
} from './mappers.ts';

test('isBlockedDirectoryUrl and isPdfOrDocumentUrl classify links accurately', () => {
  assert.equal(isBlockedDirectoryUrl('https://www.myscheme.gov.in/schemes/abc'), true);
  assert.equal(isBlockedDirectoryUrl('https://pmkisan.gov.in/'), false);
  assert.equal(isPdfOrDocumentUrl('https://agricoop.nic.in/doc.pdf'), true);
  assert.equal(isPdfOrDocumentUrl('https://agricoop.nic.in/apply'), false);
});

test('mapClientSchemeToDbRow strips myScheme from official_url, moves PDF to guideline_url, and keeps unverified Pending', () => {
  const row = mapClientSchemeToDbRow({
    id: 'test-scheme',
    slug: 'test-scheme',
    name: 'Test Scheme',
    category: 'Agriculture & Farmers',
    officialPortalUrl: 'https://www.myscheme.gov.in/schemes/test-scheme',
    applyUrl: 'https://agricoop.nic.in/guidelines.pdf',
    verificationStatus: 'Verified', // should NOT stay Verified without non-myScheme official_url
  });

  assert.equal(row.official_url, null);
  assert.equal(row.application_url, null);
  assert.equal(row.guideline_url, 'https://agricoop.nic.in/guidelines.pdf');
  assert.equal(row.verification_status, 'Pending');
});

test('mapClientSchemeToDbRow and mapSchemeRowToClient round-trip verified separate URLs cleanly', () => {
  const row = mapClientSchemeToDbRow({
    id: 'pm-kisan-sample',
    slug: 'pm-kisan-sample',
    name: 'PM Kisan Sample',
    ministry: 'Ministry of Agriculture',
    department: 'Dept of Agriculture',
    category: 'Agriculture & Farmers',
    state: 'All India',
    beneficiaryTypeRaw: 'Farmers',
    benefitFull: 'INR 6,000 per year',
    documentsRequired: 'Aadhaar\nBank Passbook',
    applicationProcess: 'Apply via portal',
    officialUrl: 'https://pmkisan.gov.in/',
    applicationUrl: 'https://pmkisan.gov.in/RegistrationFormNew.aspx',
    verificationStatus: 'Verified',
  });

  assert.equal(row.official_url, 'https://pmkisan.gov.in/');
  assert.equal(row.application_url, 'https://pmkisan.gov.in/RegistrationFormNew.aspx');
  assert.equal(row.verification_status, 'Verified');

  const client = mapSchemeRowToClient(row);
  assert.equal(client.officialUrl, 'https://pmkisan.gov.in/');
  assert.equal(client.applicationUrl, 'https://pmkisan.gov.in/RegistrationFormNew.aspx');
  assert.equal(client.ministry, 'Ministry of Agriculture');
  assert.equal(client.verificationStatus, 'Verified');
});

test('buildSchemeInsertFromInput blocks Verified status when only myScheme URL is given', () => {
  const res = buildSchemeInsertFromInput({
    name: 'Blocked Verify Scheme',
    category: 'Healthcare',
    official_url: 'https://www.myscheme.gov.in/schemes/foo',
    application_url: 'https://example.gov.in/brochure.pdf',
    verification_status: 'Verified',
  });
  assert.equal(res.error, undefined);
  assert.ok(res.row);
  assert.equal(res.row.official_url, null);
  assert.equal(res.row.application_url, null);
  assert.equal(res.row.guideline_url, 'https://example.gov.in/brochure.pdf');
  assert.equal(res.row.verification_status, 'Pending');
});

test('mapClientSchemeToDbRow and mapSchemeRowToClient preserve 200-checkpoint statuses and prevent pending promotion', () => {
  const row = mapClientSchemeToDbRow({
    id: 'ab-pmjay',
    slug: 'ab-pmjay',
    name: 'Ayushman Bharat',
    category: 'Healthcare',
    officialUrl: null,
    applicationUrl: 'https://beneficiary.nha.gov.in/',
    verificationStatus: 'Pending',
    isSelected200: true,
    officialUrlStatus: 'NEEDS_MANUAL_REVIEW',
    applicationUrlStatus: 'VERIFIED',
    verificationNote: 'Application portal confirmed; information page still to confirm.',
  });

  assert.equal(row.is_selected_200, true);
  assert.equal(row.official_url_status, 'NEEDS_MANUAL_REVIEW');
  assert.equal(row.application_url_status, 'VERIFIED');
  assert.equal(row.verification_note, 'Application portal confirmed; information page still to confirm.');
  assert.equal(row.official_url, null);
  assert.equal(row.application_url, 'https://beneficiary.nha.gov.in/');
  assert.equal(row.verification_status, 'Pending');

  const client = mapSchemeRowToClient(row);
  assert.equal(client.isSelected200, true);
  assert.equal(client.officialUrlStatus, 'NEEDS_MANUAL_REVIEW');
  assert.equal(client.applicationUrlStatus, 'VERIFIED');
  assert.equal(client.verificationNote, 'Application portal confirmed; information page still to confirm.');
  assert.equal(client.verificationStatus, 'Pending');

  // Ensure PENDING_RESEARCH stays PENDING_RESEARCH and cannot become Verified
  const pendingRow = mapClientSchemeToDbRow({
    id: 'pending-test',
    slug: 'pending-test',
    name: 'Pending Research Scheme',
    category: 'Education & Scholarships',
    officialUrl: 'https://www.myscheme.gov.in/schemes/pending-test',
    officialUrlStatus: 'PENDING_RESEARCH',
    applicationUrlStatus: 'PENDING_RESEARCH',
    isSelected200: true,
    verificationStatus: 'Verified',
  });
  assert.equal(pendingRow.official_url, null);
  assert.equal(pendingRow.official_url_status, 'PENDING_RESEARCH');
  assert.equal(pendingRow.verification_status, 'Pending');
});
