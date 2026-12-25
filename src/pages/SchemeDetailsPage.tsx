import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  FileCheck2,
  FileText,
  Globe,
  Loader2,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translateValue } from '../i18n/translations';
import { evaluateEligibility } from '../utils/eligibility';
import {
  getApplyCtaLabel,
  getApplyUnavailableText,
  getGuidanceFallbackLabel,
  getGuidelineDocumentInfo,
  getOfficialUnavailableText,
  getOfficialWebsiteInfo,
  getOfficialWebsiteLabel,
  getVerifiedApplyInfo,
} from '../utils/schemeLinks';
import { Scheme } from '../types';

export function SchemeDetailsPage() {
  const {
    route,
    schemes,
    fetchSchemeById,
    profile,
    savedSchemeIds,
    toggleSaveScheme,
    getSchemeDocStats,
    docReadyMap,
    navigate,
    language,
    t,
  } = useApp();

  const localMatch = useMemo(
    () => (route.schemeId ? schemes.find((s) => s.id === route.schemeId || s.slug === route.schemeId) || null : schemes[0] || null),
    [schemes, route.schemeId],
  );
  const targetId = route.schemeId || localMatch?.id || null;
  const [fetchedScheme, setFetchedScheme] = useState<Scheme | null>(null);
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    if (!targetId) {
      setFetchedScheme(null);
      setFetching(false);
      return;
    }
    let active = true;
    setFetching(true);
    void fetchSchemeById(targetId, { tier: 'full', lang: language }).then((res) => {
      if (active) {
        if (res) setFetchedScheme(res);
        setFetching(false);
      }
    });
    return () => {
      active = false;
    };
  }, [targetId, language, fetchSchemeById]);

  const matchingFetched =
    fetchedScheme &&
    (fetchedScheme.id === targetId || fetchedScheme.slug === targetId) &&
    (fetchedScheme.translatedLang ?? 'en') === language
      ? fetchedScheme
      : null;

  const scheme = matchingFetched || localMatch || null;

  const assessment = useMemo(
    () => (scheme ? evaluateEligibility(scheme, profile, language) : null),
    [scheme, profile, language],
  );

  const docStats = useMemo(() => {
    if (!scheme || scheme.documents.length === 0) return { ready: 0, total: 0, pct: 0 };
    const total = scheme.documents.length;
    const ready = scheme.documents.filter((d) => Boolean(docReadyMap[d.id])).length;
    return { ready, total, pct: Math.round((ready / total) * 100) };
  }, [scheme, docReadyMap]);

  const isSaved = scheme ? savedSchemeIds.includes(scheme.id) : false;

  if (fetching && !scheme) {
    return (
      <main id="main-content" tabIndex={-1} className="max-w-4xl mx-auto px-4 lg:px-8 py-16 text-center flex items-center justify-center gap-2 text-sm text-on-surface-muted dark:text-dark-on-surface-muted">
        <Loader2 className="w-5 h-5 animate-spin text-secondary" />
        <span>{t.details.loadingDetails}</span>
      </main>
    );
  }

  if (!scheme || !assessment) {
    return (
      <main id="main-content" tabIndex={-1} className="max-w-4xl mx-auto px-4 lg:px-8 py-14 text-center">
        <h1 className="text-2xl font-bold text-primary dark:text-dark-on-surface">{t.common.noSchemesLoaded}</h1>
        <p className="text-sm text-on-surface-muted dark:text-dark-on-surface-muted mt-2 mb-5">
          {route.schemeId ? t.details.notFoundText : t.details.browseHintText}
        </p>
        <button type="button" onClick={() => navigate('all-schemes')} className="px-4 py-2 rounded-lg bg-secondary text-white text-sm font-semibold hover:bg-teal-hover transition-colors">
          {t.header.navAllSchemes}
        </button>
      </main>
    );
  }

  const applyInfo = getVerifiedApplyInfo(scheme);
  const officialInfo = getOfficialWebsiteInfo(scheme);
  const guidelineInfo = getGuidelineDocumentInfo(scheme);

  const badgeStyle =
    assessment.status === 'eligible'
      ? 'bg-success-container dark:bg-dark-success-container text-on-success-container dark:text-dark-on-success-container border-success/30'
      : assessment.status === 'potential'
        ? 'bg-warning-container dark:bg-dark-warning-container text-on-warning-container dark:text-dark-on-warning-container border-warning/30'
        : 'bg-error-container dark:bg-dark-error-container text-on-error-container dark:text-dark-on-error-container border-error/30';

  const StatusIcon =
    assessment.status === 'eligible'
      ? CheckCircle2
      : assessment.status === 'potential'
        ? AlertTriangle
        : XCircle;

  return (
    <main id="main-content" tabIndex={-1} className="bg-surface-subtle dark:bg-dark-surface-subtle min-h-[calc(100vh-140px)] focus:outline-none">
      <div className="max-w-[1320px] mx-auto px-4 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-2 text-xs text-on-surface-muted dark:text-dark-on-surface-muted mb-5" aria-label={t.common.breadcrumb}>
          <button type="button" onClick={() => navigate('home')} className="hover:text-primary dark:hover:text-dark-secondary-text">
            {t.common.home}
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <button type="button" onClick={() => navigate('all-schemes')} className="hover:text-primary dark:hover:text-dark-secondary-text">
            {t.header.navAllSchemes}
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <button
            type="button"
            onClick={() => navigate('all-schemes', { query: { category: scheme.category } })}
            className="hover:text-primary dark:hover:text-dark-secondary-text"
          >
            {t.enums.categories[scheme.category]}
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-primary dark:text-dark-on-surface truncate max-w-[260px]">{scheme.shortName}</span>
        </nav>

        {fetching && language !== 'en' && !matchingFetched && (
          <div className="mb-4 px-3.5 py-2 rounded-xl bg-secondary-container/50 dark:bg-dark-secondary-container/40 border border-secondary/25 text-xs text-secondary dark:text-dark-secondary-text inline-flex items-center gap-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>{t.common.translatingDetails}</span>
          </div>
        )}

        {/* Authoritative Scheme Header Card */}
        <section className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-6 sm:p-8 shadow-xs mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-outline dark:border-dark-outline">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-on-surface-muted dark:text-dark-on-surface-muted">
              <span className="font-semibold text-secondary dark:text-dark-secondary-text">
                {t.enums.categories[scheme.category]}
              </span>
              <span aria-hidden="true">·</span>
              <span>{translateValue(t.enums.states, scheme.state)}</span>
              <span aria-hidden="true">·</span>
              <span>{translateValue(t.enums.levels, scheme.level || scheme.schemeType)}</span>
              {scheme.applicationMode && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{translateValue(t.enums.applicationModes, scheme.applicationMode)}</span>
                </>
              )}
            </div>

            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                scheme.verificationStatus === 'Verified'
                  ? 'text-success dark:text-dark-success-text'
                  : 'text-warning dark:text-accent'
              }`}
            >
              {scheme.verificationStatus === 'Verified' ? (
                <ShieldCheck className="w-4 h-4" />
              ) : (
                <AlertTriangle className="w-4 h-4" />
              )}
              {scheme.verificationStatus === 'Verified'
                ? `${t.enums.verification.Verified} (${scheme.verifiedDate})`
                : `${t.details.pendingVerificationLabel} (${scheme.scrapedAt || scheme.verifiedDate})`}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-primary dark:text-dark-on-surface leading-snug text-balance">
            {scheme.name}
          </h1>
          {scheme.englishName && scheme.englishName !== scheme.name && (
            <p className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted mt-1">
              {t.common.originalEnglishPrefix} {scheme.englishName}
            </p>
          )}

          <p className="text-sm text-on-surface-muted dark:text-dark-on-surface-muted mt-2">
            {scheme.ministry ? (
              <>
                <strong className="text-on-surface dark:text-dark-on-surface">{scheme.ministry}</strong>
                {scheme.department && scheme.department !== scheme.ministry ? ` · ${scheme.department}` : ''}
              </>
            ) : (
              scheme.department
            )}
          </p>

          {scheme.beneficiaryGroups && scheme.beneficiaryGroups.length > 0 && (
            <p className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted mt-3">
              <span className="font-semibold text-primary dark:text-dark-on-surface">{t.details.targetGroupsLabel}</span>{' '}
              {scheme.beneficiaryGroups.map((grp) => t.enums.groups[grp]).join(' · ')}
            </p>
          )}

          {scheme.verificationNote && (
            <div className="mt-4 p-3.5 rounded-xl bg-secondary-container/50 dark:bg-dark-secondary-container/40 border border-secondary/25 text-xs text-on-surface dark:text-dark-on-surface flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-secondary dark:text-dark-secondary-text" />
              <span>
                <strong>{t.details.verificationNoteLabel}</strong> {scheme.verificationNote}
              </span>
            </div>
          )}

          {scheme.reviewFlags && scheme.reviewFlags.length > 0 && (
            <div className="mt-3 p-3.5 rounded-xl bg-warning-container/45 dark:bg-dark-warning-container/40 border border-warning/30 text-xs text-on-warning-container dark:text-dark-on-warning-container flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <strong>{t.details.verificationNoticeLabel}</strong> {t.details.verificationNoticeText}
              </span>
            </div>
          )}
        </section>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Content Column */}
          <div className="lg:col-span-8 space-y-6">
            {/* 1. Overview & Objectives */}
            <section className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-6 shadow-xs space-y-4">
              <h2 className="text-lg font-bold text-primary dark:text-dark-on-surface">
                {t.details.overviewTitle}
              </h2>
              <p className="text-sm text-on-surface dark:text-dark-on-surface leading-relaxed">
                {scheme.overview}
              </p>
              {scheme.objectives.length > 0 && (
                <div className="pt-2 border-t border-outline dark:border-dark-outline">
                  <h3 className="text-sm font-semibold text-primary dark:text-dark-on-surface mb-2.5">
                    {t.details.coreObjectives}
                  </h3>
                  <ul className="space-y-2">
                    {scheme.objectives.map((obj) => (
                      <li key={obj} className="flex items-start gap-2.5 text-sm text-on-surface dark:text-dark-on-surface">
                        <CheckCircle2 className="w-4 h-4 text-success dark:text-dark-success-text shrink-0 mt-0.5" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* 2. Department & Ministry Institutional Snapshot */}
            <section className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-secondary dark:text-dark-secondary-text" />
                <h2 className="text-lg font-bold text-primary dark:text-dark-on-surface">
                  {t.details.deptMinistryHeading}
                </h2>
              </div>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-3.5 rounded-xl bg-surface-subtle dark:bg-dark-surface-container border border-outline dark:border-dark-outline">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
                    {t.details.ministryLabel}
                  </dt>
                  <dd className="font-semibold text-primary dark:text-dark-on-surface mt-1">
                    {scheme.ministry || t.details.relevantMinistryFallback}
                  </dd>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-subtle dark:bg-dark-surface-container border border-outline dark:border-dark-outline">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
                    {t.details.implementingDeptLabel}
                  </dt>
                  <dd className="font-semibold text-primary dark:text-dark-on-surface mt-1">
                    {scheme.department || scheme.ministry || t.details.notSpecifiedFallback}
                  </dd>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-subtle dark:bg-dark-surface-container border border-outline dark:border-dark-outline">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
                    {t.details.coverageLevelLabel}
                  </dt>
                  <dd className="font-semibold text-primary dark:text-dark-on-surface mt-1">
                    {translateValue(t.enums.levels, scheme.schemeType)} · {translateValue(t.enums.states, scheme.state)}
                  </dd>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-subtle dark:bg-dark-surface-container border border-outline dark:border-dark-outline">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
                    {t.details.applicationModeLabel}
                  </dt>
                  <dd className="font-semibold text-primary dark:text-dark-on-surface mt-1">
                    {scheme.applicationMode ? translateValue(t.enums.applicationModes, scheme.applicationMode) : t.details.onlineOrNodalFallback}
                  </dd>
                </div>
              </dl>
            </section>

            {/* 3. Benefits */}
            <section className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-6 shadow-xs space-y-4">
              <h2 className="text-lg font-bold text-primary dark:text-dark-on-surface">
                {t.details.benefitsTitle}
              </h2>
              {scheme.benefitFull ? (
                <div className="p-4 rounded-xl bg-surface-subtle dark:bg-dark-surface-container border border-outline dark:border-dark-outline text-sm text-on-surface dark:text-dark-on-surface leading-relaxed whitespace-pre-line">
                  {scheme.benefitFull}
                </div>
              ) : null}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {scheme.benefitCards.map((card) => (
                  <div
                    key={card.label}
                    className="p-4 rounded-xl bg-surface-subtle dark:bg-dark-surface-container border border-outline dark:border-dark-outline"
                  >
                    <div className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
                      {card.label}
                    </div>
                    <div className="text-xl font-bold text-primary dark:text-dark-on-surface mt-1 tabular-nums">
                      {card.value}
                    </div>
                    <p className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted mt-1.5 leading-relaxed">
                      {card.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 4. Eligibility Criteria */}
            <section className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-primary dark:text-dark-on-surface">
                  {t.details.eligibilityTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('eligibility', { schemeId: scheme.id })}
                  className="text-xs font-semibold text-secondary dark:text-dark-secondary-text hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  {t.details.compareProfile}
                </button>
              </div>
              {scheme.eligibilityText ? (
                <div className="p-4 rounded-xl bg-surface-subtle dark:bg-dark-surface-container border border-outline dark:border-dark-outline text-sm text-on-surface dark:text-dark-on-surface leading-relaxed whitespace-pre-line">
                  {scheme.eligibilityText}
                </div>
              ) : (
                <ul className="space-y-2.5">
                  {scheme.eligibilityBullets.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-on-surface dark:text-dark-on-surface p-3.5 rounded-xl bg-surface-subtle dark:bg-dark-surface-container border border-outline dark:border-dark-outline"
                    >
                      <CheckCircle2 className="w-4 h-4 text-secondary dark:text-dark-secondary-text shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
              {scheme.eligibilityGeneral && !scheme.eligibilityText && scheme.eligibilityBullets.length === 0 && (
                <p className="text-sm text-on-surface dark:text-dark-on-surface leading-relaxed whitespace-pre-line">
                  {scheme.eligibilityGeneral}
                </p>
              )}
              {scheme.exclusions && (
                <div className="mt-4 p-4 rounded-xl bg-warning-container/40 dark:bg-dark-warning-container/40 border border-warning/30 space-y-1.5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-on-warning-container dark:text-dark-on-warning-container flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {t.details.exclusionsTitle}
                  </div>
                  <p className="text-xs text-on-surface dark:text-dark-on-surface leading-relaxed whitespace-pre-line">
                    {scheme.exclusions}
                  </p>
                </div>
              )}
            </section>

            {/* 5. Required Documents */}
            <section className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-primary dark:text-dark-on-surface">
                  {t.details.documentsTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('documents', { schemeId: scheme.id })}
                  className="text-xs font-semibold text-secondary dark:text-dark-secondary-text hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <FileCheck2 className="w-3.5 h-3.5" />
                  {t.details.openChecklist}
                </button>
              </div>
              {scheme.documents.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {scheme.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-3.5 rounded-xl border border-outline dark:border-dark-outline bg-surface-subtle dark:bg-dark-surface-container flex items-start gap-2.5"
                    >
                      <FileText className="w-4 h-4 text-primary dark:text-dark-secondary-text shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-on-surface dark:text-dark-on-surface leading-snug">
                          {doc.name}
                        </div>
                        <div className="text-[11px] text-on-surface-muted dark:text-dark-on-surface-muted mt-0.5">
                          {doc.category} · {doc.required ? t.common.mandatory : t.common.optional}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-on-surface-muted dark:text-dark-on-surface-muted p-4 rounded-xl bg-surface-subtle dark:bg-dark-surface-container border border-outline dark:border-dark-outline">
                  {t.details.docsNotListedFallback}
                </p>
              )}
            </section>

            {/* 6. Application Process & Important Info */}
            <section className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-6 shadow-xs space-y-4">
              <h2 className="text-lg font-bold text-primary dark:text-dark-on-surface">
                {t.details.howToApplyTitle}
              </h2>
              {scheme.applicationSteps.length > 0 ? (
                <ol className="space-y-3">
                  {scheme.applicationSteps.map((stepText, idx) => (
                    <li key={`${idx}-${stepText.slice(0, 24)}`} className="flex items-start gap-3 text-sm text-on-surface dark:text-dark-on-surface">
                      <span className="w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{stepText}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-on-surface-muted dark:text-dark-on-surface-muted p-4 rounded-xl bg-surface-subtle dark:bg-dark-surface-container border border-outline dark:border-dark-outline">
                  {t.details.stepsNotListedFallback}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-outline dark:border-dark-outline text-sm">
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4.5 h-4.5 text-warning dark:text-accent shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
                      {t.details.applicationWindow}
                    </div>
                    <div className="font-medium text-on-surface dark:text-dark-on-surface mt-0.5">
                      {scheme.deadline}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4.5 h-4.5 text-secondary dark:text-dark-secondary-text shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
                      {t.details.importantConditions}
                    </div>
                    <div className="text-on-surface-muted dark:text-dark-on-surface-muted mt-0.5 text-xs leading-relaxed">
                      {scheme.importantConditions}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 7. FAQs (when available) */}
            {scheme.faqs && scheme.faqs.length > 0 && (
              <section className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-6 shadow-xs space-y-3">
                <h2 className="text-lg font-bold text-primary dark:text-dark-on-surface">
                  {t.details.faqHeading}
                </h2>
                <div className="space-y-2.5">
                  {scheme.faqs.map((faq) => (
                    <details
                      key={faq.question}
                      className="rounded-xl border border-outline dark:border-dark-outline bg-surface-subtle dark:bg-dark-surface-container p-3.5 group"
                    >
                      <summary className="text-sm font-semibold text-primary dark:text-dark-on-surface cursor-pointer">
                        {faq.question}
                      </summary>
                      <p className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted mt-2 leading-relaxed whitespace-pre-line">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Sticky Column: Summary, Dedicated Official Website vs Apply Now Portals, Tools */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            {/* Dedicated Official Portal & Apply Now Cards */}
            <div className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-6 shadow-xs space-y-5">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted mb-2">
                  {t.details.yourStatus}
                </div>
                <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-semibold ${badgeStyle}`}>
                  <StatusIcon className="w-4 h-4" />
                  <span>{assessment.statusLabel}</span>
                </div>
                <p className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted mt-2 tabular-nums">
                  {assessment.matchedCount} {t.details.matchedWord} · {assessment.unmatchedCount} {t.details.unmatchedWord} · {assessment.missingCount} {t.details.missingInfoWord}
                </p>
              </div>

              <div className="border-t border-outline dark:border-dark-outline pt-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted mb-1">
                  {t.details.primaryBenefit}
                </div>
                <p className="text-sm font-semibold text-primary dark:text-dark-on-surface">
                  {scheme.benefitSummary}
                </p>
              </div>

              <div className="border-t border-outline dark:border-dark-outline pt-4">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
                    {t.details.documentReadiness}
                  </span>
                  <span className="font-bold text-primary dark:text-dark-on-surface tabular-nums">
                    {docStats.ready}/{docStats.total} {t.details.readySuffix} ({docStats.pct}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-surface-container dark:bg-dark-surface-container rounded-full overflow-hidden">
                  <div
                    className="h-full bg-success dark:bg-dark-success transition-all"
                    style={{ width: `${docStats.pct}%` }}
                  />
                </div>
              </div>

              {/* Separate Official Website Card & Apply Now Action */}
              <div className="border-t border-outline dark:border-dark-outline pt-4 space-y-3">
                {/* Apply Now Direct Portal */}
                {applyInfo.isAvailable && applyInfo.url ? (
                  <div className="space-y-1.5">
                    <a
                      href={applyInfo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-secondary hover:bg-teal-hover text-white text-sm font-bold transition-colors"
                    >
                      <span>{getApplyCtaLabel(applyInfo, language)}</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                    {applyInfo.domain && (
                      <p className="text-[11px] text-center text-on-surface-muted dark:text-dark-on-surface-muted">
                        {t.details.appPortalLabel} <span className="font-mono">{applyInfo.domain}</span>
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="p-3 rounded-xl border border-outline dark:border-dark-outline bg-surface-subtle dark:bg-dark-surface-container space-y-2">
                    <p className="text-[11px] text-on-surface-muted dark:text-dark-on-surface-muted leading-relaxed">
                      {getApplyUnavailableText(applyInfo, language)}
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('guidance', { schemeId: scheme.id })}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-accent text-on-accent text-xs font-bold hover:opacity-95 transition-opacity"
                    >
                      <span>{getGuidanceFallbackLabel(language)}</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Dedicated Official Website Info Link */}
                {officialInfo.isAvailable && officialInfo.url ? (
                  <a
                    href={officialInfo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-between gap-2 px-4 py-2.5 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface-subtle dark:bg-dark-surface-container text-primary dark:text-dark-on-surface text-xs font-semibold hover:border-secondary dark:hover:border-dark-secondary-text transition-colors"
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <Globe className="w-3.5 h-3.5 text-secondary dark:text-dark-secondary-text shrink-0" />
                      <span className="truncate">{getOfficialWebsiteLabel(language)}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-on-surface-muted dark:text-dark-on-surface-muted shrink-0">
                      {officialInfo.domain}
                      <ExternalLink className="w-3 h-3" />
                    </span>
                  </a>
                ) : (
                  <div className="w-full px-3 py-2 rounded-lg border border-outline dark:border-dark-outline text-center text-[11px] text-on-surface-muted dark:text-dark-on-surface-muted">
                    {getOfficialWebsiteLabel(language)}: {getOfficialUnavailableText(officialInfo, language)}
                  </div>
                )}

                {/* Optional Guideline PDF */}
                {guidelineInfo.isAvailable && guidelineInfo.url && (
                  <a
                    href={guidelineInfo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-outline dark:border-dark-outline text-secondary dark:text-dark-secondary-text text-xs font-semibold hover:bg-surface-subtle dark:hover:bg-dark-surface-container transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>{t.details.guidelinePdfLabel}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              {/* Citizen Action Tools */}
              <div className="border-t border-outline dark:border-dark-outline pt-4 space-y-2">
                <button
                  type="button"
                  onClick={() => navigate('eligibility', { schemeId: scheme.id })}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary dark:bg-dark-primary text-white text-xs font-semibold hover:bg-government-blue transition-colors"
                >
                  <ClipboardCheck className="w-4 h-4" />
                  {t.details.checkDetailedElig}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('documents', { schemeId: scheme.id })}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-outline-strong dark:border-dark-outline-strong text-primary dark:text-dark-on-surface text-xs font-semibold hover:bg-surface-subtle dark:hover:bg-dark-surface-container transition-colors"
                >
                  <FileCheck2 className="w-4 h-4" />
                  {t.details.prepareChecklist}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('guidance', { schemeId: scheme.id })}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-outline-strong dark:border-dark-outline-strong text-primary dark:text-dark-on-surface text-xs font-semibold hover:bg-surface-subtle dark:hover:bg-dark-surface-container transition-colors"
                >
                  <span>{t.details.applicationGuidance}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleSaveScheme(scheme.id)}
                  className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-xs font-semibold transition-colors ${
                    isSaved
                      ? 'bg-accent-container dark:bg-dark-accent-container border-accent text-on-accent-container dark:text-dark-on-accent-container'
                      : 'border-outline-strong dark:border-dark-outline-strong text-on-surface dark:text-dark-on-surface hover:bg-surface-subtle dark:hover:bg-dark-surface-container'
                  }`}
                >
                  {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  {isSaved ? t.details.savedToPortal : t.details.saveScheme}
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
