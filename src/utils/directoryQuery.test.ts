import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAllSchemesQueryString,
  buildHash,
  parseAllSchemesParams,
  parseHashRoute,
  sortSchemesList,
} from './directoryQuery.ts';

describe('directoryQuery routing and sorting helpers', () => {
  it('routes #/schemes to all-schemes directory while keeping #/schemes/:id as scheme-details', () => {
    const dirRoute = parseHashRoute('#/schemes');
    assert.equal(dirRoute.page, 'all-schemes');
    assert.deepEqual(dirRoute.query, {
      q: undefined,
      category: undefined,
      state: undefined,
      level: undefined,
      group: undefined,
      occupation: undefined,
      ageGroup: undefined,
      incomeFilter: undefined,
      verified: undefined,
      sort: undefined,
    });

    const filteredRoute = parseHashRoute('#/schemes?q=kisan&state=Maharashtra&verified=Verified&sort=name-asc');
    assert.equal(filteredRoute.page, 'all-schemes');
    assert.equal(filteredRoute.query?.q, 'kisan');
    assert.equal(filteredRoute.query?.state, 'Maharashtra');
    assert.equal(filteredRoute.query?.verified, 'Verified');
    assert.equal(filteredRoute.query?.sort, 'name-asc');

    const detailsRoute = parseHashRoute('#/schemes/pm-kisan');
    assert.equal(detailsRoute.page, 'scheme-details');
    assert.equal(detailsRoute.schemeId, 'pm-kisan');

    const legacyQueryDetails = parseHashRoute('#/schemes?scheme=pm-kisan');
    assert.equal(legacyQueryDetails.page, 'scheme-details');
    assert.equal(legacyQueryDetails.schemeId, 'pm-kisan');
  });

  it('builds round-trip hashes cleanly', () => {
    const hash = buildHash({
      page: 'all-schemes',
      query: { q: 'scholarship', category: 'Education & Scholarships', state: 'All India' },
    });
    assert.equal(
      hash,
      '#/schemes?q=scholarship&category=Education+%26+Scholarships&state=All+India',
    );
    const parsed = parseHashRoute(hash);
    assert.equal(parsed.page, 'all-schemes');
    assert.equal(parsed.query?.q, 'scholarship');
    assert.equal(parsed.query?.category, 'Education & Scholarships');
    assert.equal(parsed.query?.state, 'All India');

    assert.equal(buildHash({ page: 'dashboard', tab: 'saved' }), '#/dashboard?tab=saved');
    assert.equal(buildHash({ page: 'home', section: 'about' }), '#/?section=about');
  });

  it('ignores invalid verified or sort query parameters safely', () => {
    const parsed = parseAllSchemesParams(new URLSearchParams('verified=Bogus&sort=unknown'));
    assert.equal(parsed.verified, undefined);
    assert.equal(parsed.sort, undefined);
    assert.equal(buildAllSchemesQueryString({}), '');
  });

  it('sorts schemes by verified rank first, or alphabetically when requested', () => {
    const items = [
      {
        name: 'Alpha Pending Scheme',
        verificationStatus: 'Pending' as const,
        officialUrl: null,
        applicationUrl: null,
      },
      {
        name: 'Zeta Verified Portal Scheme',
        verificationStatus: 'Verified' as const,
        officialUrlStatus: 'VERIFIED' as const,
        applicationUrlStatus: 'VERIFIED' as const,
        officialUrl: 'https://pmkisan.gov.in/',
        applicationUrl: 'https://pmkisan.gov.in/RegistrationFormNew.aspx',
        isSelected200: true,
      },
      {
        name: 'Beta Official Only Scheme',
        verificationStatus: 'Verified' as const,
        officialUrlStatus: 'VERIFIED' as const,
        officialUrl: 'https://scholarships.gov.in/',
        applicationUrl: null,
      },
    ];

    const byVerified = sortSchemesList(items, 'verified');
    assert.equal(byVerified[0].name, 'Zeta Verified Portal Scheme');
    assert.equal(byVerified[1].name, 'Beta Official Only Scheme');
    assert.equal(byVerified[2].name, 'Alpha Pending Scheme');

    const byAsc = sortSchemesList(items, 'name-asc');
    assert.deepEqual(
      byAsc.map((i) => i.name),
      ['Alpha Pending Scheme', 'Beta Official Only Scheme', 'Zeta Verified Portal Scheme'],
    );

    const byDesc = sortSchemesList(items, 'name-desc');
    assert.deepEqual(
      byDesc.map((i) => i.name),
      ['Zeta Verified Portal Scheme', 'Beta Official Only Scheme', 'Alpha Pending Scheme'],
    );
  });
});
