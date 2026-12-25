import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BENEFICIARY_GROUPS,
  INDIAN_STATES,
  SCHEME_CATEGORIES,
} from '../data/schemes';
import { translateValue } from '../i18n/translations';
import type { AllSchemesQuery, Scheme } from '../types';
import { getOfficialWebsiteInfo, getVerifiedApplyInfo } from '../utils/schemeLinks';

const PAGE_SIZE = 24;

export function AllSchemesPage() {
  const {
    route,
    navigate,
    language,
    t,
    schemes: initialSchemes,
    datasetMeta,
    savedSchemeIds,
    toggleSaveScheme,
  } = useApp();

  const routeQuery = route.query || {};

  const [searchInput, setSearchInput] = useState<string>(routeQuery.q || '');
  const [category, setCategory] = useState<string>(routeQuery.category || '');
  const [stateFilter, setStateFilter] = useState<string>(routeQuery.state || '');
  const [levelFilter, setLevelFilter] = useState<string>(routeQuery.level || '');
  const [groupFilter, setGroupFilter] = useState<string>(routeQuery.group || '');
  const [verifiedFilter, setVerifiedFilter] = useState<'Verified' | 'Pending' | ''>(
    routeQuery.verified === 'Verified' || routeQuery.verified === 'Pending' ? routeQuery.verified : '',
  );
  const [sortBy, setSortBy] = useState<'verified' | 'name-asc' | 'name-desc'>(
    routeQuery.sort === 'name-asc' || routeQuery.sort === 'name-desc' ? routeQuery.sort : 'verified',
  );
  const [offset, setOffset] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [results, setResults] = useState<Scheme[]>(initialSchemes.slice(0, PAGE_SIZE));
  const [total, setTotal] = useState<number>(datasetMeta?.importedCount ?? initialSchemes.length);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const totalCatalogCount = datasetMeta?.importedCount ?? initialSchemes.length;
  const availableStates = datasetMeta?.facets?.states ?? INDIAN_STATES;

  // Sync local controls when URL hash query changes externally (e.g., clicking a category from Homepage)
  useEffect(() => {
    const q = route.query || {};
    setSearchInput(q.q || '');
    setCategory(q.category || '');
    setStateFilter(q.state || '');
    setLevelFilter(q.level || '');
    setGroupFilter(q.group || '');
    setVerifiedFilter(q.verified === 'Verified' || q.verified === 'Pending' ? q.verified : '');
    setSortBy(q.sort === 'name-asc' || q.sort === 'name-desc' ? q.sort : 'verified');
    setOffset(0);
  }, [route.query]);

  const syncQueryToHash = (overrides: Partial<AllSchemesQuery>) => {
    const merged: AllSchemesQuery = {
      q: searchInput.trim() || undefined,
      category: category || undefined,
      state: stateFilter || undefined,
      level: levelFilter || undefined,
      group: groupFilter || undefined,
      verified: verifiedFilter || undefined,
      sort: sortBy === 'verified' ? undefined : sortBy,
      ...overrides,
    };
    navigate('all-schemes', { query: merged, scrollTop: false });
  };

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (searchInput.trim()) params.set('search', searchInput.trim());
        if (category) params.set('category', category);
        if (stateFilter) params.set('state', stateFilter);
        if (levelFilter) params.set('level', levelFilter);
        if (groupFilter) params.set('group', groupFilter);
        if (verifiedFilter) params.set('verificationStatus', verifiedFilter);
        if (sortBy !== 'verified') params.set('sort', sortBy);
        params.set('limit', String(PAGE_SIZE));
        params.set('offset', String(offset));
        params.set('lang', language);

        const res = await fetch(`/api/schemes?${params.toString()}`, {
          signal: controller.signal,
        });
        const data = (await res.json().catch(() => ({}))) as {
          schemes?: Scheme[];
          total?: number;
          error?: string;
        };
        if (!res.ok) {
          setError(data.error || t.allSchemes.errLoadDir);
          return;
        }
        setResults(Array.isArray(data.schemes) ? data.schemes : []);
        setTotal(typeof data.total === 'number' ? data.total : 0);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError(t.allSchemes.errNetworkDir);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 180);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [searchInput, category, stateFilter, levelFilter, groupFilter, verifiedFilter, sortBy, offset, language, t.allSchemes.errLoadDir, t.allSchemes.errNetworkDir]);

  const hasActiveFilters = Boolean(
    searchInput.trim() || category || stateFilter || levelFilter || groupFilter || verifiedFilter || sortBy !== 'verified',
  );

  const resetAllFilters = () => {
    setSearchInput('');
    setCategory('');
    setStateFilter('');
    setLevelFilter('');
    setGroupFilter('');
    setVerifiedFilter('');
    setSortBy('verified');
    setOffset(0);
    navigate('all-schemes', { query: {}, scrollTop: false });
  };

  const SidebarContent = () => (
    <div className="space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] dark:border-dark-outline">
        <div className="flex items-center gap-2 text-sm font-bold text-[#12365A] dark:text-dark-on-surface">
          <SlidersHorizontal className="w-4 h-4 text-[#0F766E] dark:text-dark-secondary-text" />
          <span>{t.allSchemes.filterDirectory}</span>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetAllFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] dark:text-dark-secondary-text hover:underline"
          >
            <RotateCcw className="w-3 h-3" />
            {t.allSchemes.reset}
          </button>
        )}
      </div>

      {/* Government Level */}
      <div>
        <label
          htmlFor="dir-level-filter"
          className="block text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-dark-on-surface-muted mb-2"
        >
          {t.allSchemes.govLevel}
        </label>
        <div className="grid grid-cols-3 gap-1.5" id="dir-level-filter">
          {[
            { value: '', label: t.allSchemes.levelAll },
            { value: 'Central', label: t.allSchemes.levelCentral },
            { value: 'State', label: t.allSchemes.levelStateUt },
          ].map((opt) => (
            <button
              key={opt.value || 'all'}
              type="button"
              onClick={() => {
                setLevelFilter(opt.value);
                setOffset(0);
                syncQueryToHash({ level: opt.value || undefined });
              }}
              className={`px-2 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                levelFilter === opt.value
                  ? 'bg-[#12365A] text-white border-[#12365A]'
                  : 'bg-[#F8FAFC] dark:bg-dark-surface-container border-[#E2E8F0] dark:border-dark-outline text-[#1F2937] dark:text-dark-on-surface hover:border-[#0F766E]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* State / UT */}
      <div>
        <label
          htmlFor="dir-state-filter"
          className="block text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-dark-on-surface-muted mb-2"
        >
          {t.allSchemes.stateUtLabel}
        </label>
        <select
          id="dir-state-filter"
          value={stateFilter}
          onChange={(e) => {
            const val = e.target.value;
            setStateFilter(val);
            setOffset(0);
            syncQueryToHash({ state: val || undefined });
          }}
          className="w-full px-3 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-dark-outline-strong bg-white dark:bg-dark-surface-container text-sm text-[#1F2937] dark:text-dark-on-surface focus:outline-none focus:border-[#0F766E]"
        >
          <option value="">{t.home.allStates}</option>
          <option value="All India">{t.allSchemes.allIndiaCentral}</option>
          {availableStates
            .filter((st) => st !== 'All India')
            .map((st) => (
              <option key={st} value={st}>
                {translateValue(t.enums.states, st)}
              </option>
            ))}
        </select>
      </div>

      {/* Category */}
      <div>
        <label
          htmlFor="dir-category-filter"
          className="block text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-dark-on-surface-muted mb-2"
        >
          {t.allSchemes.categoryLabel}
        </label>
        <select
          id="dir-category-filter"
          value={category}
          onChange={(e) => {
            const val = e.target.value;
            setCategory(val);
            setOffset(0);
            syncQueryToHash({ category: val || undefined });
          }}
          className="w-full px-3 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-dark-outline-strong bg-white dark:bg-dark-surface-container text-sm text-[#1F2937] dark:text-dark-on-surface focus:outline-none focus:border-[#0F766E]"
        >
          <option value="">{t.home.allCategories}</option>
          {SCHEME_CATEGORIES.map((cat) => (
            <option key={cat.name} value={cat.name}>
              {t.enums.categories[cat.name]}
            </option>
          ))}
        </select>
      </div>

      {/* Beneficiary Group */}
      <div>
        <label
          htmlFor="dir-group-filter"
          className="block text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-dark-on-surface-muted mb-2"
        >
          {t.allSchemes.beneficiaryGroup}
        </label>
        <select
          id="dir-group-filter"
          value={groupFilter}
          onChange={(e) => {
            const val = e.target.value;
            setGroupFilter(val);
            setOffset(0);
            syncQueryToHash({ group: val || undefined });
          }}
          className="w-full px-3 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-dark-outline-strong bg-white dark:bg-dark-surface-container text-sm text-[#1F2937] dark:text-dark-on-surface focus:outline-none focus:border-[#0F766E]"
        >
          <option value="">{t.allSchemes.allGroups}</option>
          {BENEFICIARY_GROUPS.map((grp) => (
            <option key={grp.name} value={grp.name}>
              {t.enums.groups[grp.name]}
            </option>
          ))}
        </select>
      </div>

      {/* Verification Status */}
      <div>
        <div className="block text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-dark-on-surface-muted mb-2">
          {t.allSchemes.portalVerification}
        </div>
        <div className="space-y-1.5">
          {[
            { value: '', label: t.allSchemes.filterAll },
            { value: 'Verified', label: t.allSchemes.filterVerifiedLinks },
            { value: 'Pending', label: t.allSchemes.filterPendingResearch },
          ].map((opt) => (
            <label
              key={opt.value || 'all'}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-[#E2E8F0] dark:border-dark-outline bg-[#F8FAFC] dark:bg-dark-surface-container text-xs font-medium text-[#1F2937] dark:text-dark-on-surface cursor-pointer hover:border-[#0F766E]"
            >
              <input
                type="radio"
                name="verified-status"
                checked={verifiedFilter === opt.value}
                onChange={() => {
                  const v = opt.value as 'Verified' | 'Pending' | '';
                  setVerifiedFilter(v);
                  setOffset(0);
                  syncQueryToHash({ verified: v || undefined });
                }}
                className="accent-[#0F766E]"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Quick Eligibility Finder Callout */}
      <div className="p-4 rounded-xl bg-[#E6F4F2] dark:bg-dark-secondary-container/50 border border-[#0F766E]/20 space-y-2">
        <div className="text-xs font-bold text-[#12365A] dark:text-dark-on-surface">
          {t.allSchemes.needPersonalisedTitle}
        </div>
        <p className="text-xs text-[#475569] dark:text-dark-on-surface-muted leading-relaxed">
          {t.allSchemes.needPersonalisedDesc}
        </p>
        <button
          type="button"
          onClick={() => navigate('finder')}
          className="w-full py-2 px-3 rounded-lg bg-[#0F766E] hover:bg-[#0B5D56] text-white text-xs font-semibold transition-colors"
        >
          {t.allSchemes.openFinderCta}
        </button>
      </div>
    </div>
  );

  return (
    <main id="main-content" tabIndex={-1} className="focus:outline-none">
      {/* Top Institutional Directory Header */}
      <section className="bg-[#12365A] text-white border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-8 sm:py-10">
          <div className="flex items-center gap-2 text-xs text-white/75 mb-3">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="hover:text-white hover:underline"
            >
              {t.common.home}
            </button>
            <span>/</span>
            <span className="text-white font-semibold">{t.header.navAllSchemes}</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                {t.allSchemes.pageTitle}
              </h1>
              <p className="text-sm sm:text-base text-[#CBD5E1] mt-2 max-w-2xl">
                {t.allSchemes.pageSubtitlePrefix} {totalCatalogCount.toLocaleString()} {t.allSchemes.pageSubtitleSuffix}
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs text-white/85 bg-white/10 px-4 py-2.5 rounded-xl border border-white/15 shrink-0 tabular-nums">
              <span>
                <strong className="text-white text-sm">{total.toLocaleString()}</strong> {t.allSchemes.matchingSchemesSuffix}
              </span>
              {typeof datasetMeta?.verifiedOfficialCount === 'number' && (
                <>
                  <span className="text-white/30">|</span>
                  <span className="inline-flex items-center gap-1 text-[#34D399] font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {datasetMeta.verifiedOfficialCount} {t.allSchemes.verifiedOfficialUrlsSuffix}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Directory Search Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setOffset(0);
              syncQueryToHash({ q: searchInput.trim() || undefined });
            }}
            className="mt-6 bg-white dark:bg-dark-surface rounded-2xl p-2 shadow-xl flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-4xl"
          >
            <div className="relative flex-1 flex items-center">
              <Search className="w-5 h-5 text-[#64748B] absolute left-3.5 pointer-events-none" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setOffset(0);
                }}
                placeholder={t.allSchemes.searchPlaceholder}
                aria-label={t.allSchemes.searchAria}
                className="w-full pl-11 pr-9 py-2.5 rounded-xl bg-transparent text-sm text-[#1F2937] dark:text-dark-on-surface placeholder:text-[#94A3B8] focus:outline-none"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setOffset(0);
                    syncQueryToHash({ q: undefined });
                  }}
                  aria-label={t.allSchemes.clearSearchAria}
                  className="p-1.5 mr-1 rounded-lg text-[#64748B] hover:bg-[#F4F6F8]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0B5D56] text-white text-sm font-bold transition-colors shrink-0"
            >
              {t.home.searchSchemesBtn}
            </button>
          </form>
        </div>
      </section>

      {/* Main Directory Workspace: Left Filter Sidebar + 2-Column Scheme Grid */}
      <section className="max-w-[1440px] mx-auto px-4 lg:px-8 py-8 lg:py-10">
        {/* Mobile Filter Trigger */}
        <div className="lg:hidden mb-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-dark-surface border border-[#E2E8F0] dark:border-dark-outline text-sm font-semibold text-[#12365A] dark:text-dark-on-surface"
          >
            <Filter className="w-4 h-4 text-[#0F766E]" />
            <span>{t.allSchemes.filtersBtn}</span>
            {hasActiveFilters && (
              <span className="w-2 h-2 rounded-full bg-[#0F766E]" aria-hidden="true" />
            )}
          </button>

          <select
            value={sortBy}
            onChange={(e) => {
              const val = e.target.value as 'verified' | 'name-asc' | 'name-desc';
              setSortBy(val);
              setOffset(0);
              syncQueryToHash({ sort: val === 'verified' ? undefined : val });
            }}
            aria-label={t.allSchemes.sortAria}
            className="px-3 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-dark-outline bg-white dark:bg-dark-surface text-xs font-semibold text-[#1F2937] dark:text-dark-on-surface"
          >
            <option value="verified">{t.allSchemes.sortVerifiedFirst}</option>
            <option value="name-asc">{t.allSchemes.sortNameAsc}</option>
            <option value="name-desc">{t.allSchemes.sortNameDesc}</option>
          </select>
        </div>

        {/* Mobile Filter Drawer Modal */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden bg-[#0B2136]/60 backdrop-blur-xs flex">
            <div className="w-[310px] max-w-[88vw] bg-white dark:bg-dark-surface h-full p-5 overflow-y-auto shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <span className="text-base font-bold text-[#12365A] dark:text-dark-on-surface">
                  {t.allSchemes.filterSchemesTitle}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label={t.allSchemes.closeFiltersAria}
                  className="p-1.5 rounded-lg bg-[#F4F6F8] dark:bg-dark-surface-container text-[#64748B]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <SidebarContent />
            </div>
            <div className="flex-1" onClick={() => setMobileFiltersOpen(false)} />
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Desktop Left Filter Sidebar */}
          <aside className="hidden lg:block w-[290px] shrink-0 sticky top-24 bg-white dark:bg-dark-surface border border-[#E2E8F0] dark:border-dark-outline rounded-2xl p-5 shadow-xs">
            <SidebarContent />
          </aside>

          {/* Right Directory Results (Responsive 2-Column Grid) */}
          <div className="flex-1 min-w-0 w-full">
            {/* Desktop Result & Sort Bar */}
            <div className="hidden lg:flex items-center justify-between gap-4 mb-5 pb-4 border-b border-[#E2E8F0] dark:border-dark-outline">
              <div className="text-sm text-[#64748B] dark:text-dark-on-surface-muted tabular-nums">
                {total > 0 ? (
                  <>
                    {t.common.showing} <strong className="text-[#12365A] dark:text-dark-on-surface">{offset + 1}</strong>–
                    <strong className="text-[#12365A] dark:text-dark-on-surface">
                      {Math.min(offset + PAGE_SIZE, total)}
                    </strong>{' '}
                    {t.common.of} <strong className="text-[#12365A] dark:text-dark-on-surface">{total.toLocaleString()}</strong> {t.home.schemePlural}
                  </>
                ) : (
                  t.allSchemes.zeroSchemesFound
                )}
              </div>

              <div className="flex items-center gap-3">
                <label htmlFor="dir-sort-desktop" className="text-xs font-semibold text-[#64748B] dark:text-dark-on-surface-muted">
                  {t.allSchemes.sortByLabel}
                </label>
                <select
                  id="dir-sort-desktop"
                  value={sortBy}
                  onChange={(e) => {
                    const val = e.target.value as 'verified' | 'name-asc' | 'name-desc';
                    setSortBy(val);
                    setOffset(0);
                    syncQueryToHash({ sort: val === 'verified' ? undefined : val });
                  }}
                  className="px-3 py-2 rounded-xl border border-[#CBD5E1] dark:border-dark-outline-strong bg-white dark:bg-dark-surface text-xs font-semibold text-[#1F2937] dark:text-dark-on-surface focus:outline-none focus:border-[#0F766E]"
                >
                  <option value="verified">{t.allSchemes.sortRelevanceVerified}</option>
                  <option value="name-asc">{t.allSchemes.sortSchemeAZ}</option>
                  <option value="name-desc">{t.allSchemes.sortSchemeZA}</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-white dark:bg-dark-surface border border-[#E2E8F0] dark:border-dark-outline rounded-2xl p-6 animate-pulse space-y-3"
                  >
                    <div className="h-3 w-1/3 bg-[#E2E8F0] dark:bg-dark-surface-container rounded" />
                    <div className="h-5 w-4/5 bg-[#E2E8F0] dark:bg-dark-surface-container rounded" />
                    <div className="h-3 w-1/2 bg-[#E2E8F0] dark:bg-dark-surface-container rounded" />
                    <div className="h-14 w-full bg-[#F4F6F8] dark:bg-dark-surface-container rounded-xl" />
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="bg-white dark:bg-dark-surface border border-[#E2E8F0] dark:border-dark-outline rounded-2xl p-10 text-center">
                <h2 className="text-lg font-bold text-[#12365A] dark:text-dark-on-surface">
                  {t.allSchemes.unableToLoadDir}
                </h2>
                <p className="text-sm text-[#64748B] dark:text-dark-on-surface-muted mt-1 mb-4">{error}</p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-5 py-2.5 rounded-xl bg-[#0F766E] text-white text-sm font-semibold hover:bg-[#0B5D56]"
                >
                  {t.common.resetAndRetry}
                </button>
              </div>
            ) : results.length === 0 ? (
              <div className="bg-white dark:bg-dark-surface border border-[#E2E8F0] dark:border-dark-outline rounded-2xl p-12 text-center">
                <Search className="w-10 h-10 text-[#94A3B8] mx-auto mb-3" />
                <h2 className="text-lg font-bold text-[#12365A] dark:text-dark-on-surface">
                  {t.home.noSchemesMatch}
                </h2>
                <p className="text-sm text-[#64748B] dark:text-dark-on-surface-muted mt-1 mb-5">
                  {t.home.noSchemesMatchHint}
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-5 py-2.5 rounded-xl bg-[#12365A] text-white text-sm font-semibold hover:bg-[#0F766E] transition-colors"
                >
                  {t.home.resetFilters}
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {results.map((scheme) => {
                    const isSaved = savedSchemeIds.includes(scheme.id);
                    const officialInfo = getOfficialWebsiteInfo(scheme);
                    const applyInfo = getVerifiedApplyInfo(scheme);

                    return (
                      <article
                        key={scheme.id}
                        className="ss-card-hover bg-white dark:bg-dark-surface border border-[#E2E8F0] dark:border-dark-outline hover:border-[#0F766E]/55 rounded-2xl p-6 flex flex-col justify-between shadow-xs"
                      >
                        <div>
                          {/* Clean Meta Line (zero stacked pills) */}
                          <div className="flex items-start justify-between gap-3 mb-2.5">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E] dark:text-dark-secondary-text">
                              {t.enums.categories[scheme.category]} · {translateValue(t.enums.states, scheme.state)}
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleSaveScheme(scheme.id)}
                              aria-label={isSaved ? `${t.allSchemes.removeSavedAriaPrefix} ${scheme.shortName}` : `${t.allSchemes.saveSchemeAriaPrefix} ${scheme.shortName}`}
                              title={isSaved ? t.recommendations.savedBtn : t.home.saveSchemeAria}
                              className={`p-1.5 rounded-lg border transition-colors shrink-0 ${
                                isSaved
                                  ? 'bg-[#E6F4F2] dark:bg-dark-secondary-container border-[#0F766E]/40 text-[#0F766E] dark:text-dark-secondary-text'
                                  : 'border-[#E2E8F0] dark:border-dark-outline text-[#64748B] hover:text-[#12365A] dark:hover:text-white'
                              }`}
                            >
                              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                            </button>
                          </div>

                          <h2 className="text-lg font-bold text-[#12365A] dark:text-dark-on-surface leading-snug mb-1">
                            {scheme.shortName || scheme.name}
                          </h2>
                          {scheme.englishShortName && scheme.englishShortName !== (scheme.shortName || scheme.name) && (
                            <div className="text-[11px] text-[#64748B] dark:text-dark-on-surface-muted mb-1">
                              {scheme.englishShortName}
                            </div>
                          )}
                          <p className="text-xs text-[#64748B] dark:text-dark-on-surface-muted mb-3">
                            {scheme.ministry || scheme.department}
                          </p>
                          <p className="text-sm text-[#334155] dark:text-dark-on-surface leading-relaxed mb-4 line-clamp-3">
                            {scheme.description}
                          </p>

                          <div className="p-3.5 rounded-xl bg-[#F4F6F8] dark:bg-dark-surface-container border border-[#E2E8F0] dark:border-dark-outline text-xs mb-4">
                            <span className="font-bold text-[#12365A] dark:text-dark-on-surface block mb-0.5">
                              {t.home.keyBenefit}
                            </span>
                            <span className="text-[#475569] dark:text-dark-on-surface-muted line-clamp-2">
                              {scheme.benefitSummary}
                            </span>
                          </div>
                        </div>

                        <div>
                          {/* Verification indicator line */}
                          <div className="flex items-center gap-2 text-[11px] font-medium mb-3">
                            {officialInfo.isAvailable && applyInfo.isAvailable ? (
                              <span className="inline-flex items-center gap-1 text-[#138A55] dark:text-dark-success-text font-semibold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                {t.allSchemes.verifiedOfficialAndApp}
                              </span>
                            ) : officialInfo.isAvailable ? (
                              <span className="inline-flex items-center gap-1 text-[#0F766E] dark:text-dark-secondary-text font-semibold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                {t.allSchemes.verifiedOfficialSource}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[#64748B] dark:text-dark-on-surface-muted">
                                <Clock className="w-3.5 h-3.5" />
                                {t.allSchemes.officialLinkPending}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2.5 pt-3.5 border-t border-[#E2E8F0] dark:border-dark-outline">
                            <button
                              type="button"
                              onClick={() => navigate('scheme-details', { schemeId: scheme.id })}
                              className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0B5D56] text-white text-xs font-bold transition-colors"
                            >
                              {t.common.viewDetails}
                            </button>
                            <button
                              type="button"
                              onClick={() => navigate('eligibility', { schemeId: scheme.id })}
                              className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-dark-outline-strong text-[#12365A] dark:text-dark-on-surface text-xs font-semibold hover:border-[#0F766E] hover:text-[#0F766E] transition-colors"
                            >
                              {t.common.checkEligibility}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Pagination */}
                {total > PAGE_SIZE && (
                  <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-[#E2E8F0] dark:border-dark-outline">
                    <div className="text-xs text-[#64748B] dark:text-dark-on-surface-muted tabular-nums">
                      {t.common.showing} <strong className="text-[#12365A] dark:text-dark-on-surface">{offset + 1}</strong>–
                      <strong className="text-[#12365A] dark:text-dark-on-surface">
                        {Math.min(offset + PAGE_SIZE, total)}
                      </strong>{' '}
                      {t.common.of} <strong className="text-[#12365A] dark:text-dark-on-surface">{total.toLocaleString()}</strong>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={offset === 0}
                        onClick={() => {
                          setOffset((prev) => Math.max(0, prev - PAGE_SIZE));
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#CBD5E1] dark:border-dark-outline-strong bg-white dark:bg-dark-surface text-xs font-semibold text-[#12365A] dark:text-dark-on-surface hover:border-[#0F766E] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>{t.common.previous}</span>
                      </button>
                      <span className="px-3 text-xs font-semibold text-[#64748B] dark:text-dark-on-surface-muted tabular-nums">
                        {t.common.page} {Math.floor(offset / PAGE_SIZE) + 1} / {Math.ceil(total / PAGE_SIZE)}
                      </span>
                      <button
                        type="button"
                        disabled={offset + PAGE_SIZE >= total}
                        onClick={() => {
                          setOffset((prev) => prev + PAGE_SIZE);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#CBD5E1] dark:border-dark-outline-strong bg-white dark:bg-dark-surface text-xs font-semibold text-[#12365A] dark:text-dark-on-surface hover:border-[#0F766E] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                      >
                        <span>{t.common.next}</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
