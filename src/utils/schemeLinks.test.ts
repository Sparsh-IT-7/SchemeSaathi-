import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getApplyUnavailableText,
  getGuidelineDocumentInfo,
  getOfficialUnavailableText,
  getOfficialWebsiteInfo,
  getVerifiedApplyInfo,
  isBlockedDirectoryHost,
  isDocumentFileUrl,
  isSafeExternalUrl,
} from './schemeLinks.ts';

test('isSafeExternalUrl accepts http/https and rejects dangerous schemes', () => {
  assert.equal(isSafeExternalUrl('https://pmkisan.gov.in/'), true);
  assert.equal(isSafeExternalUrl('http://example.nic.in/scheme'), true);
  assert.equal(isSafeExternalUrl('javascript:alert(1)'), false);
  assert.equal(isSafeExternalUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeExternalUrl('file:///etc/passwd'), false);
  assert.equal(isSafeExternalUrl(''), false);
});

test('isBlockedDirectoryHost blocks myScheme and directory hosts', () => {
  assert.equal(isBlockedDirectoryHost('https://www.myscheme.gov.in/schemes/pmkisan'), true);
  assert.equal(isBlockedDirectoryHost('https://myscheme.gov.in/foo'), true);
  assert.equal(isBlockedDirectoryHost('https://cms.myscheme.gov.in/bar'), true);
  assert.equal(isBlockedDirectoryHost('https://docs.google.com/forms/abc'), true);
  assert.equal(isBlockedDirectoryHost('https://pmkisan.gov.in/'), false);
});

test('isDocumentFileUrl detects PDF and archive/document URLs', () => {
  assert.equal(isDocumentFileUrl('https://example.gov.in/guideline.pdf'), true);
  assert.equal(isDocumentFileUrl('https://example.gov.in/form.DOCX?dl=1'), true);
  assert.equal(isDocumentFileUrl('https://example.gov.in/bundle.zip'), true);
  assert.equal(isDocumentFileUrl('https://scholarships.gov.in/fresh'), false);
});

test('getOfficialWebsiteInfo never returns myScheme or unverified URLs by default', () => {
  assert.equal(
    getOfficialWebsiteInfo({
      officialUrl: null,
      officialPortalUrl: 'https://www.myscheme.gov.in/schemes/test',
      verificationStatus: 'Verified',
    }).isAvailable,
    false,
  );
  assert.equal(
    getOfficialWebsiteInfo({
      officialUrl: 'https://pmkisan.gov.in/',
      officialPortalUrl: 'https://pmkisan.gov.in/',
      verificationStatus: 'Pending',
    }).reason,
    'unverified',
  );
  const ok = getOfficialWebsiteInfo({
    officialUrl: 'https://pmkisan.gov.in/',
    officialPortalUrl: 'https://pmkisan.gov.in/',
    verificationStatus: 'Verified',
  });
  assert.equal(ok.isAvailable, true);
  assert.equal(ok.domain, 'pmkisan.gov.in');
});

test('getVerifiedApplyInfo rejects PDFs, myScheme, and Pending schemes', () => {
  const pdfResult = getVerifiedApplyInfo({
    applicationUrl: 'https://example.gov.in/guidelines.pdf',
    verificationStatus: 'Verified',
  });
  assert.equal(pdfResult.isAvailable, false);
  assert.equal(pdfResult.reason, 'document_only');

  const mySchemeResult = getVerifiedApplyInfo({
    applicationUrl: 'https://myscheme.gov.in/apply',
    verificationStatus: 'Verified',
  });
  assert.equal(mySchemeResult.isAvailable, false);
  assert.equal(mySchemeResult.reason, 'blocked_directory');

  const pendingResult = getVerifiedApplyInfo({
    applicationUrl: 'https://scholarships.gov.in/',
    verificationStatus: 'Pending',
  });
  assert.equal(pendingResult.isAvailable, false);
  assert.equal(pendingResult.reason, 'unverified');

  const ok = getVerifiedApplyInfo({
    applicationUrl: 'https://scholarships.gov.in/',
    verificationStatus: 'Verified',
  });
  assert.equal(ok.isAvailable, true);
  assert.equal(ok.domain, 'scholarships.gov.in');
});

test('getGuidelineDocumentInfo preserves safe PDF links separately', () => {
  const info = getGuidelineDocumentInfo({
    guidelineUrl: 'https://example.gov.in/guidelines.pdf',
  });
  assert.equal(info.isAvailable, true);
  assert.equal(info.isDocument, true);
  assert.equal(info.domain, 'example.gov.in');
});

test('independent URL verification statuses handle ab-pmjay, nsap-ignoaps, and pm-kisan accurately', () => {
  // ab-pmjay: official page NEEDS_MANUAL_REVIEW, application portal VERIFIED
  const abScheme = {
    officialUrl: null,
    officialPortalUrl: 'https://www.myscheme.gov.in/schemes/ab-pmjay',
    applicationUrl: 'https://beneficiary.nha.gov.in/',
    verificationStatus: 'Pending' as const,
    officialUrlStatus: 'NEEDS_MANUAL_REVIEW' as const,
    applicationUrlStatus: 'VERIFIED' as const,
    verificationNote: 'Application portal confirmed; information page still to confirm.',
  };
  const abOfficial = getOfficialWebsiteInfo(abScheme);
  const abApply = getVerifiedApplyInfo(abScheme);
  assert.equal(abOfficial.isAvailable, false);
  assert.equal(abOfficial.reason, 'needs_manual_review');
  assert.equal(getOfficialUnavailableText(abOfficial, 'en'), 'Needs manual review');
  assert.equal(abApply.isAvailable, true);
  assert.equal(abApply.url, 'https://beneficiary.nha.gov.in/');
  assert.equal(abApply.domain, 'beneficiary.nha.gov.in');

  // nsap-ignoaps: official page VERIFIED, application portal NEEDS_MANUAL_REVIEW
  const ignoaps = {
    officialUrl: 'https://nsap.nic.in/',
    officialPortalUrl: 'https://nsap.nic.in/',
    applicationUrl: null,
    verificationStatus: 'Verified' as const,
    officialUrlStatus: 'VERIFIED' as const,
    applicationUrlStatus: 'NEEDS_MANUAL_REVIEW' as const,
    verificationNote: 'Reported renamed in Oct 2026 — state disbursement status needs checking',
  };
  const igOfficial = getOfficialWebsiteInfo(ignoaps);
  const igApply = getVerifiedApplyInfo(ignoaps);
  assert.equal(igOfficial.isAvailable, true);
  assert.equal(igOfficial.url, 'https://nsap.nic.in/');
  assert.equal(igApply.isAvailable, false);
  assert.equal(igApply.reason, 'needs_manual_review');
  assert.match(getApplyUnavailableText(igApply, 'en'), /Reported renamed in Oct 2026/);

  // pm-kisan: both VERIFIED
  const pmKisan = {
    officialUrl: 'https://pmkisan.gov.in/',
    officialPortalUrl: 'https://pmkisan.gov.in/',
    applicationUrl: 'https://pmkisan.gov.in/RegistrationFormnew.aspx',
    verificationStatus: 'Verified' as const,
    officialUrlStatus: 'VERIFIED' as const,
    applicationUrlStatus: 'VERIFIED' as const,
  };
  assert.equal(getOfficialWebsiteInfo(pmKisan).url, 'https://pmkisan.gov.in/');
  assert.equal(getVerifiedApplyInfo(pmKisan).url, 'https://pmkisan.gov.in/RegistrationFormnew.aspx');
});

test('OFFLINE_ONLY, NOT_FOUND_AFTER_RESEARCH, and PENDING_RESEARCH never expose URLs even if raw strings exist', () => {
  const offline = getVerifiedApplyInfo({
    applicationUrl: 'https://example.gov.in/apply',
    verificationStatus: 'Verified',
    applicationUrlStatus: 'OFFLINE_ONLY',
  });
  assert.equal(offline.isAvailable, false);
  assert.equal(offline.reason, 'offline_only');
  assert.match(getApplyUnavailableText(offline, 'en'), /offline/i);

  const notFound = getOfficialWebsiteInfo({
    officialUrl: 'https://example.gov.in/',
    officialPortalUrl: 'https://example.gov.in/',
    verificationStatus: 'Verified',
    officialUrlStatus: 'NOT_FOUND_AFTER_RESEARCH',
  });
  assert.equal(notFound.isAvailable, false);
  assert.equal(notFound.reason, 'not_found');
  assert.equal(getOfficialUnavailableText(notFound, 'en'), 'Not found after research');

  const pendingResearch = getVerifiedApplyInfo({
    applicationUrl: 'https://example.gov.in/apply',
    verificationStatus: 'Pending',
    applicationUrlStatus: 'PENDING_RESEARCH',
  });
  assert.equal(pendingResearch.isAvailable, false);
  assert.equal(pendingResearch.reason, 'pending_research');
});
