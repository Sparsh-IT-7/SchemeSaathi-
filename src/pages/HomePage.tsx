import React, { useEffect, useState } from 'react';
import {
  Accessibility,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  ExternalLink,
  FileCheck2,
  GraduationCap,
  HeartHandshake,
  HeartPulse,
  Home as HomeIcon,
  MapPin,
  Search,
  ShieldCheck,
  Sprout,
  Store,
  UserCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  INDIAN_STATES,
  SCHEME_CATEGORIES,
} from '../data/schemes';
import { translateValue } from '../i18n/translations';
import { Scheme } from '../types';
import { getOfficialWebsiteInfo, getVerifiedApplyInfo } from '../utils/schemeLinks';

const MODI_PORTRAIT_PATH = '/assets/aistudio/image_0fa5c310.png';

const FEATURED_STATES = [
  'All India',
  'Maharashtra',
  'Uttar Pradesh',
  'Gujarat',
  'Karnataka',
  'Tamil Nadu',
  'Rajasthan',
  'Madhya Pradesh',
  'West Bengal',
  'Bihar',
  'Delhi',
  'Kerala',
];

function CategoryIcon({ name, className }: { name: string; className?: string }) {
  switch (name) {
    case 'graduation-cap':
      return <GraduationCap className={className} />;
    case 'sprout':
      return <Sprout className={className} />;
    case 'heart-handshake':
      return <HeartHandshake className={className} />;
    case 'briefcase':
      return <Briefcase className={className} />;
    case 'heart-pulse':
      return <HeartPulse className={className} />;
    case 'home':
      return <HomeIcon className={className} />;
    case 'users':
      return <Users className={className} />;
    case 'store':
      return <Store className={className} />;
    case 'accessibility':
      return <Accessibility className={className} />;
    default:
      return <Compass className={className} />;
  }
}

export function HomePage() {
  const {
    navigate,
    language,
    t,
    schemes,
    datasetMeta,
    savedSchemeIds,
    toggleSaveScheme,
  } = useApp();

  const [heroSearch, setHeroSearch] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [selectedQuickState, setSelectedQuickState] = useState('');
  const [featuredSchemes, setFeaturedSchemes] = useState<Scheme[]>(() =>
    schemes.filter((s) => s.verificationStatus === 'Verified').slice(0, 6),
  );
  const [featuredLoading, setFeaturedLoading] = useState(false);

  const totalCatalogCount = datasetMeta?.importedCount ?? schemes.length;
  const availableStates = datasetMeta?.facets?.states ?? INDIAN_STATES;
  const popularCategories = SCHEME_CATEGORIES.slice(0, 8);

  useEffect(() => {
    let active = true;
    const loadFeatured = async () => {
      setFeaturedLoading(true);
      try {
        const res = await fetch(
          `/api/schemes?verificationStatus=Verified&limit=6&lang=${encodeURIComponent(language)}`,
        );
        if (!res.ok) return;
        const data = (await res.json()) as { schemes?: Scheme[] };
        if (active && Array.isArray(data.schemes) && data.schemes.length > 0) {
          setFeaturedSchemes(data.schemes.slice(0, 6));
        }
      } catch {
        // Fallback to context schemes below
      } finally {
        if (active) setFeaturedLoading(false);
      }
    };
    void loadFeatured();
    return () => {
      active = false;
    };
  }, [language]);

  const featuredMatchesLang =
    featuredSchemes.length > 0 && (featuredSchemes[0].translatedLang ?? 'en') === language;
  const contextFeatured = schemes.filter((s) => s.verificationStatus === 'Verified').slice(0, 6);
  const displayFeatured = featuredMatchesLang
    ? featuredSchemes
    : contextFeatured.length > 0
      ? contextFeatured
      : featuredSchemes;

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('all-schemes', { query: { q: heroSearch.trim() || undefined } });
  };

  return (
    <main id="main-content" tabIndex={-1} className="focus:outline-none">
      {/* 1. AUTHORITATIVE HERO BANNER — Navy Backdrop, Left Search Copy + Preserved Modi Ji Portrait Right */}
      <section className="ss-hero-surface text-white relative overflow-hidden border-b border-white/10">
        <div
          className="pointer-events-none absolute -right-24 -top-40 w-[520px] h-[520px] rounded-full border border-white/10"
          aria-hidden="true"
        />
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* LEFT: Main Title, Description & Prominent Scheme Search Bar */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.12em] uppercase text-[#F4A340]">
                <span className="w-5 h-[2px] bg-[#F4A340]" aria-hidden="true" />
                <span>{t.home.heroBadge}</span>
              </div>

              <h1 className="max-w-2xl text-balance text-[2.15rem] sm:text-[2.85rem] xl:text-[3.3rem] font-extrabold leading-[1.1] tracking-[-0.025em] text-white">
                {t.home.heroTitle}
              </h1>

              <p className="text-base sm:text-[17px] text-[#D7E3EE] leading-[1.65] max-w-[600px]">
                {t.home.heroDesc}
              </p>

              {/* Integrated Hero Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="bg-white rounded-2xl p-2 shadow-[0_18px_40px_-14px_rgba(6,24,41,0.45)] flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-2xl"
              >
                <div className="relative flex-1 flex items-center">
                  <Search className="w-5 h-5 text-[#64748B] absolute left-3.5 pointer-events-none" />
                  <input
                    type="search"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder={t.home.searchPlaceholder}
                    aria-label={t.home.searchTitle}
                    className="w-full pl-11 pr-3 py-2.5 rounded-xl text-sm text-[#1F2937] placeholder:text-[#94A3B8] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0F766E] hover:bg-[#0B5D56] text-white text-sm font-bold transition-colors shrink-0"
                >
                  <span>{t.home.searchSchemesBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Popular Quick Queries + Primary Finder CTA */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="text-[#CBD5E1] font-semibold mr-1">{t.home.popularLabel}</span>
                {t.home.popularTags.map((tag) => (
                  <button
                    key={tag.key}
                    type="button"
                    onClick={() => navigate('all-schemes', { query: { q: tag.key } })}
                    className="px-3 py-1 rounded-full border border-white/25 text-white/90 hover:bg-white/15 hover:border-white/50 transition-colors"
                  >
                    {tag.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('finder')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#F4A340] text-[#0B2136] font-bold text-sm hover:bg-[#e5932f] transition-colors shadow-sm"
                >
                  <span>{t.home.heroCta1}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('all-schemes')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm transition-colors"
                >
                  <span>{t.home.heroCta2}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* RIGHT: Preserved Original Prime Minister Narendra Modi Ji Portrait */}
            <div className="lg:col-span-5 flex flex-col items-center lg:items-end">
              <div className="w-full max-w-[390px] bg-gradient-to-b from-[#F8FAFC] to-[#E6EEF5] rounded-2xl border border-white/25 shadow-2xl overflow-hidden">
                <div className="px-6 pt-5 pb-0 flex items-end justify-center min-h-[300px] sm:min-h-[340px]">
                  {heroImgFailed ? (
                    <div className="w-full py-14 flex flex-col items-center justify-center text-center text-[#12365A]">
                      <ShieldCheck className="w-14 h-14 text-[#0F766E] mb-3" />
                      <div className="text-lg font-bold">{t.home.heroFallbackTitle}</div>
                      <p className="text-xs text-[#64748B] mt-1">{t.home.heroFallbackDesc}</p>
                    </div>
                  ) : (
                    <div className="relative w-full max-w-[315px] aspect-[5/6] max-h-[340px] overflow-hidden flex items-end justify-center">
                      <img
                        src={MODI_PORTRAIT_PATH}
                        alt={t.home.heroImgAlt}
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImgFailed(true)}
                        className="w-full h-full object-cover object-top scale-[1.04] mix-blend-multiply select-none"
                      />
                    </div>
                  )}
                </div>
                <div className="bg-[#0B2136] text-white px-5 py-3.5 border-t border-white/15 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-[#F4A340] uppercase tracking-wider">
                      {t.home.heroPortraitTitle}
                    </div>
                    <div className="text-[11px] text-[#CBD5E1] mt-0.5">
                      {t.home.heroPortraitSub}
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="text-lg font-extrabold leading-tight">
                      {totalCatalogCount.toLocaleString()}
                    </div>
                    <div className="text-[10px] text-[#2DD4BF] font-semibold uppercase">
                      {t.home.cardActiveSchemes}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <div className="bg-white dark:bg-dark-surface border-b border-[#E2E8F0] dark:border-dark-outline">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#E6F4F2] dark:bg-dark-secondary-container text-[#0F766E] dark:text-dark-secondary-text flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#12365A] dark:text-dark-on-surface">
                {t.home.heroFeature1}
              </div>
              <div className="text-xs text-[#64748B] dark:text-dark-on-surface-muted">
                {t.home.trustFeature1Desc}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#E8F0F7] dark:bg-dark-primary-container text-[#12365A] dark:text-dark-on-primary-container flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#12365A] dark:text-dark-on-surface">
                {t.home.trustFeature2Title}
              </div>
              <div className="text-xs text-[#64748B] dark:text-dark-on-surface-muted">
                {t.home.trustFeature2Desc}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#E8F6EE] dark:bg-dark-success-container text-[#138A55] dark:text-dark-success-text flex items-center justify-center shrink-0">
              <Search className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#12365A] dark:text-dark-on-surface">
                {t.home.heroFeature3}
              </div>
              <div className="text-xs text-[#64748B] dark:text-dark-on-surface-muted">
                {t.home.trustFeature3DescPrefix} {totalCatalogCount.toLocaleString()} {t.home.trustFeature3DescSuffix}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. POPULAR CATEGORIES (8 Clean Cards Linking to All Schemes Directory) */}
      <section
        id="categories"
        className="bg-[#F4F6F8] dark:bg-dark-surface-subtle py-16 lg:py-20 scroll-mt-20 border-b border-[#E2E8F0] dark:border-dark-outline"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <div className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#0F766E] dark:text-dark-secondary-text mb-2">
                {t.home.allCategories}
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#12365A] dark:text-dark-on-surface tracking-tight">
                {t.home.browseCategoriesTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#64748B] dark:text-dark-on-surface-muted mt-1.5">
                {t.home.browseCategoriesSub}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('all-schemes')}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F766E] dark:text-dark-secondary-text hover:underline shrink-0 self-start md:self-auto"
            >
              <span>{t.home.browseAllCountPrefix} {totalCatalogCount.toLocaleString()} {t.home.browseAllCountSuffix}</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {popularCategories.map((cat) => {
              const catCount =
                datasetMeta?.facets?.categoryCounts?.[cat.name] ??
                schemes.filter((s) => s.category === cat.name).length;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => navigate('all-schemes', { query: { category: cat.name } })}
                  className="ss-card-hover text-left p-5 rounded-2xl bg-white dark:bg-dark-surface border border-[#E2E8F0] dark:border-dark-outline hover:border-[#0F766E] flex flex-col justify-between gap-5 group shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#E6F4F2] dark:bg-dark-secondary-container text-[#0F766E] dark:text-dark-secondary-text flex items-center justify-center shrink-0">
                      <CategoryIcon name={cat.icon} className="w-5 h-5" />
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#0F766E] transition-colors" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#12365A] dark:text-dark-on-surface leading-snug">
                      {t.enums.categories[cat.name]}
                    </h3>
                    <p className="text-xs text-[#64748B] dark:text-dark-on-surface-muted mt-1 line-clamp-2 leading-relaxed">
                      {t.enums.categoryDescs[cat.name]}
                    </p>
                    <div className="mt-3 text-xs font-bold text-[#0F766E] dark:text-dark-secondary-text tabular-nums">
                      {catCount.toLocaleString()} {catCount === 1 ? t.home.schemeSingular : t.home.schemePlural}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. CURATED FEATURED VERIFIED SCHEMES (Links to Scheme Details & All Schemes Directory) */}
      <section className="bg-white dark:bg-dark-surface py-16 lg:py-20 border-b border-[#E2E8F0] dark:border-dark-outline">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <div className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#138A55] dark:text-dark-success-text mb-2">
                {t.home.verifiedOfficialListings}
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#12365A] dark:text-dark-on-surface tracking-tight">
                {t.home.featuredHeading}
              </h2>
              <p className="text-sm sm:text-base text-[#64748B] dark:text-dark-on-surface-muted mt-1.5">
                {t.home.featuredSubPrefix} {totalCatalogCount.toLocaleString()} {t.home.featuredSubSuffix}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('all-schemes')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#12365A] hover:bg-[#0F766E] text-white text-xs font-bold transition-colors shrink-0 self-start md:self-auto"
            >
              <span>{t.home.exploreAllSchemesBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {featuredLoading && displayFeatured.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-64 rounded-2xl border border-[#E2E8F0] dark:border-dark-outline bg-[#F4F6F8] dark:bg-dark-surface-container animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayFeatured.map((scheme) => {
                const isSaved = savedSchemeIds.includes(scheme.id);
                const officialInfo = getOfficialWebsiteInfo(scheme);
                const applyInfo = getVerifiedApplyInfo(scheme);

                return (
                  <article
                    key={scheme.id}
                    className="ss-card-hover bg-[#F8FAFC] dark:bg-dark-surface-container border border-[#E2E8F0] dark:border-dark-outline hover:border-[#0F766E]/60 rounded-2xl p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E] dark:text-dark-secondary-text">
                          {t.enums.categories[scheme.category]} · {translateValue(t.enums.states, scheme.state)}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleSaveScheme(scheme.id)}
                          aria-label={isSaved ? t.home.removeSavedAria : t.home.saveSchemeAria}
                          className={`p-1.5 rounded-lg border transition-colors shrink-0 ${
                            isSaved
                              ? 'bg-[#E6F4F2] border-[#0F766E]/40 text-[#0F766E]'
                              : 'bg-white dark:bg-dark-surface border-[#E2E8F0] dark:border-dark-outline text-[#64748B] hover:text-[#12365A]'
                          }`}
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      <h3 className="text-lg font-bold text-[#12365A] dark:text-dark-on-surface leading-snug mb-1">
                        {scheme.shortName || scheme.name}
                      </h3>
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
                    </div>

                    <div className="space-y-3 pt-3 border-t border-[#E2E8F0] dark:border-dark-outline">
                      <div className="flex items-center justify-between text-[11px]">
                        {officialInfo.isAvailable && applyInfo.isAvailable ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#138A55] dark:text-dark-success-text">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {t.home.officialAndApplyVerified}
                          </span>
                        ) : officialInfo.isAvailable ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#0F766E] dark:text-dark-secondary-text">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {t.home.verifiedOfficialWebsite}
                          </span>
                        ) : (
                          <span className="text-[#64748B]">{t.home.catalogEntry}</span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => navigate('scheme-details', { schemeId: scheme.id })}
                          className="flex-1 py-2.5 px-3 rounded-xl bg-[#0F766E] hover:bg-[#0B5D56] text-white text-xs font-bold transition-colors"
                        >
                          {t.common.viewDetails}
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate('eligibility', { schemeId: scheme.id })}
                          className="flex-1 py-2.5 px-3 rounded-xl bg-white dark:bg-dark-surface border border-[#CBD5E1] dark:border-dark-outline-strong text-[#12365A] dark:text-dark-on-surface text-xs font-semibold hover:border-[#0F766E] transition-colors"
                        >
                          {t.common.checkEligibility}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 4. FIND SCHEMES BY STATE / UT */}
      <section className="bg-[#F4F6F8] dark:bg-dark-surface-subtle py-16 border-b border-[#E2E8F0] dark:border-dark-outline">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white dark:bg-dark-surface border border-[#E2E8F0] dark:border-dark-outline rounded-2xl p-6 sm:p-8 shadow-xs">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-6">
              <div>
                <div className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#0F766E] dark:text-dark-secondary-text mb-1.5">
                  {t.home.stateSectionEyebrow}
                </div>
                <h2 className="text-2xl font-extrabold text-[#12365A] dark:text-dark-on-surface tracking-tight">
                  {t.home.stateSectionTitle}
                </h2>
                <p className="text-sm text-[#64748B] dark:text-dark-on-surface-muted mt-1">
                  {t.home.stateSectionDesc}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
                <select
                  value={selectedQuickState}
                  onChange={(e) => setSelectedQuickState(e.target.value)}
                  aria-label={t.home.chooseStateAria}
                  className="px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-dark-outline-strong bg-[#F8FAFC] dark:bg-dark-surface-container text-sm text-[#1F2937] dark:text-dark-on-surface focus:outline-none focus:border-[#0F766E]"
                >
                  <option value="">{t.home.selectAnyStateOption}</option>
                  <option value="All India">{t.home.allIndiaCentralOption}</option>
                  {availableStates
                    .filter((st) => st !== 'All India')
                    .map((st) => (
                      <option key={st} value={st}>
                        {translateValue(t.enums.states, st)}
                      </option>
                    ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    navigate('all-schemes', {
                      query: { state: selectedQuickState || undefined },
                    })
                  }
                  className="px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0B5D56] text-white text-sm font-bold transition-colors whitespace-nowrap"
                >
                  {t.home.viewStateSchemesBtn}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {FEATURED_STATES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() =>
                    navigate('all-schemes', {
                      query: st === 'All India' ? { level: 'Central' } : { state: st },
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E2E8F0] dark:border-dark-outline bg-[#F8FAFC] dark:bg-dark-surface-container text-xs font-semibold text-[#12365A] dark:text-dark-on-surface hover:border-[#0F766E] hover:text-[#0F766E] transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#0F766E]" />
                  <span>{st === 'All India' ? t.home.allIndiaCentralShort : translateValue(t.enums.states, st)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. ELIGIBILITY FINDER INTRODUCTION */}
      <section className="bg-gradient-to-r from-[#E6F4F2] to-[#E8F0F7] dark:from-[#102930] dark:to-[#12263C] py-16 border-b border-[#E2E8F0] dark:border-dark-outline">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#0F766E] dark:text-dark-secondary-text">
              {t.home.finderIntroEyebrow}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#12365A] dark:text-dark-on-surface tracking-tight leading-tight">
              {t.home.finderIntroTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#475569] dark:text-dark-on-surface-muted max-w-2xl leading-relaxed">
              {t.home.finderIntroDesc}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('finder')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0F766E] hover:bg-[#0B5D56] text-white text-sm font-bold transition-colors shadow-sm"
              >
                <span>{t.home.startFinderBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('eligibility')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white dark:bg-dark-surface border border-[#CBD5E1] dark:border-dark-outline-strong text-[#12365A] dark:text-dark-on-surface text-sm font-semibold hover:border-[#0F766E] transition-colors"
              >
                <span>{t.home.checkRulesBtn}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
            {t.home.finderHighlights.map((item) => (
              <div
                key={item.title}
                className="bg-white/95 dark:bg-dark-surface border border-[#E2E8F0] dark:border-dark-outline rounded-2xl p-4 shadow-xs"
              >
                <div className="text-sm font-bold text-[#12365A] dark:text-dark-on-surface">{item.title}</div>
                <p className="text-xs text-[#64748B] dark:text-dark-on-surface-muted mt-1 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. HOW SCHEMESAATHI WORKS (3-Step Authoritative Navy Band) */}
      <section className="bg-[#12365A] text-white py-16 lg:py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <div className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#2DD4BF] mb-2">
              {t.home.simpleProcessEyebrow}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t.home.howItWorksTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#CBD5E1] mt-1.5">
              {t.home.howItWorksSub}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.home.howSteps.map((step, idx) => {
              const Icon = idx === 0 ? UserCheck : idx === 1 ? ClipboardCheck : FileCheck2;
              const action =
                idx === 0
                  ? () => navigate('all-schemes')
                  : idx === 1
                    ? () => navigate('eligibility')
                    : () => navigate('guidance');
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={action}
                  className="text-left p-6 rounded-2xl border border-white/15 bg-white/5 hover:bg-white/10 transition-colors flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold tracking-wider text-[#F4A340]">{step.num}</span>
                    <Icon className="w-5 h-5 text-[#2DD4BF]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white mb-1.5">{step.title}</h3>
                    <p className="text-sm text-[#CBD5E1] leading-relaxed">{step.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. WHY USE SCHEMESAATHI / ABOUT US */}
      <section
        id="about"
        className="bg-white dark:bg-dark-surface py-16 lg:py-20 border-b border-[#E2E8F0] dark:border-dark-outline scroll-mt-20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#0F766E] dark:text-dark-secondary-text">
                {t.home.aboutEyebrow}
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#12365A] dark:text-dark-on-surface tracking-tight leading-tight">
                {t.home.whyChooseTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#64748B] dark:text-dark-on-surface-muted leading-relaxed">
                {t.home.whyChooseSub} {t.home.aboutIndependentSuffix}
              </p>
              <button
                type="button"
                onClick={() => navigate('all-schemes')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0B5D56] text-white text-sm font-bold transition-colors"
              >
                <span>{t.home.browseDirectoryBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {t.home.whyFeatures.slice(0, 4).map((feat) => (
                <div
                  key={feat.title}
                  className="p-5 rounded-2xl bg-[#F8FAFC] dark:bg-dark-surface-container border border-[#E2E8F0] dark:border-dark-outline"
                >
                  <div className="text-sm font-bold text-[#12365A] dark:text-dark-on-surface mb-1.5">
                    {feat.title}
                  </div>
                  <p className="text-xs text-[#64748B] dark:text-dark-on-surface-muted leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Official Digital Governance Portals Row */}
          <div className="mt-12 pt-10 border-t border-[#E2E8F0] dark:border-dark-outline">
            <h3 className="text-lg font-bold text-[#12365A] dark:text-dark-on-surface mb-4">
              {t.home.officialResourcesTitle}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {t.resources.map((res) => {
                const isInternal = res.url.startsWith('#/');
                return isInternal ? (
                  <button
                    key={res.url}
                    type="button"
                    onClick={() => navigate('guidance')}
                    className="ss-card-hover text-left p-4 rounded-xl bg-[#F8FAFC] dark:bg-dark-surface-container border border-[#E2E8F0] dark:border-dark-outline hover:border-[#0F766E] flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-bold text-[#12365A] dark:text-dark-on-surface">{res.name}</div>
                      <div className="text-xs text-[#64748B] dark:text-dark-on-surface-muted mt-0.5">{res.description}</div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#0F766E] shrink-0" />
                  </button>
                ) : (
                  <a
                    key={res.url}
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ss-card-hover p-4 rounded-xl bg-[#F8FAFC] dark:bg-dark-surface-container border border-[#E2E8F0] dark:border-dark-outline hover:border-[#0F766E] flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-bold text-[#12365A] dark:text-dark-on-surface">{res.name}</div>
                      <div className="text-xs text-[#64748B] dark:text-dark-on-surface-muted mt-0.5">{res.description}</div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-[#0F766E] shrink-0" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 8. FAQ ACCORDION */}
      <section id="faq" className="bg-[#F4F6F8] dark:bg-dark-surface-subtle py-16 lg:py-20 scroll-mt-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <div className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#0F766E] dark:text-dark-secondary-text mb-2">
              {t.footer.faq}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#12365A] dark:text-dark-on-surface tracking-tight">
              {t.home.faqTitle}
            </h2>
            <p className="text-sm text-[#64748B] dark:text-dark-on-surface-muted mt-1.5">
              {t.home.faqSub}
            </p>
          </div>

          <div className="space-y-3">
            {t.faq.map((item) => (
              <details
                key={item.q}
                className="group bg-white dark:bg-dark-surface border border-[#E2E8F0] dark:border-dark-outline open:border-[#0F766E] rounded-2xl overflow-hidden shadow-xs transition-colors"
              >
                <summary className="px-6 py-4 cursor-pointer list-none flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-[#12365A] dark:text-dark-on-surface hover:bg-[#F8FAFC] dark:hover:bg-dark-surface-container transition-colors">
                  <span>{item.q}</span>
                  <span className="text-[#0F766E] dark:text-dark-secondary-text text-xl font-bold transition-transform group-open:rotate-45 shrink-0">
                    +
                  </span>
                </summary>
                <div className="px-6 pb-5 text-sm text-[#64748B] dark:text-dark-on-surface-muted leading-relaxed border-t border-[#E2E8F0] dark:border-dark-outline pt-3.5">
                  {item.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
