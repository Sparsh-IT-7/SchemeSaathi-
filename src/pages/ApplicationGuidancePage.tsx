import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronRight,
  ExternalLink,
  FileCheck2,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SchemeSearchPicker } from '../components/SchemeSearchPicker';
import {
  getApplyCtaLabel,
  getApplyUnavailableText,
  getGuidelineDocumentInfo,
  getOfficialWebsiteInfo,
  getOfficialWebsiteLabel,
  getVerifiedApplyInfo,
} from '../utils/schemeLinks';
import { Scheme } from '../types';

export function ApplicationGuidancePage() {
  const { route, schemes, fetchSchemeById, navigate, language, t } = useApp();

  const localMatch = useMemo(() => {
    if (!route.schemeId) return schemes[0] || null;
    return schemes.find((s) => s.id === route.schemeId || s.slug === route.schemeId) || null;
  }, [schemes, route.schemeId]);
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

  if (fetching && !scheme) {
    return (
      <main id="main-content" tabIndex={-1} className="max-w-4xl mx-auto px-4 lg:px-8 py-16 text-center flex items-center justify-center gap-2 text-sm text-on-surface-muted dark:text-dark-on-surface-muted">
        <Loader2 className="w-5 h-5 animate-spin text-secondary" />
        <span>{t.guidance.loadingGuidance}</span>
      </main>
    );
  }

  if (!scheme) {
    return (
      <main id="main-content" tabIndex={-1} className="max-w-4xl mx-auto px-4 lg:px-8 py-14 text-center">
        <h1 className="text-2xl font-bold text-primary dark:text-dark-on-surface">{t.common.noSchemesLoaded}</h1>
        <p className="text-sm text-on-surface-muted dark:text-dark-on-surface-muted mt-2 mb-5">
          {route.schemeId ? t.details.notFoundText : t.details.browseHintText}
        </p>
        <button type="button" onClick={() => navigate('all-schemes')} className="px-4 py-2 rounded-lg bg-secondary text-white text-sm font-semibold">
          {t.header.navAllSchemes}
        </button>
      </main>
    );
  }

  const applyInfo = getVerifiedApplyInfo(scheme);
  const officialInfo = getOfficialWebsiteInfo(scheme);
  const guidelineInfo = getGuidelineDocumentInfo(scheme);
  const displayDomain = applyInfo.domain || officialInfo.domain || 'india.gov.in';

  return (
    <main id="main-content" tabIndex={-1} className="bg-surface-subtle dark:bg-dark-surface-subtle min-h-[calc(100vh-140px)] focus:outline-none">
      <div className="max-w-4xl mx-auto px-4 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-on-surface-muted dark:text-dark-on-surface-muted mb-5" aria-label={t.common.breadcrumb}>
          <button type="button" onClick={() => navigate('home')} className="hover:text-primary dark:hover:text-dark-secondary-text">
            {t.common.home}
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <button type="button" onClick={() => navigate('all-schemes')} className="hover:text-primary dark:hover:text-dark-secondary-text">
            {t.header.navAllSchemes}
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-primary dark:text-dark-on-surface">{t.guidance.breadcrumb}</span>
        </nav>

        {fetching && language !== 'en' && !matchingFetched && (
          <div className="mb-4 px-3.5 py-2 rounded-xl bg-secondary-container/50 dark:bg-dark-secondary-container/40 border border-secondary/25 text-xs text-secondary dark:text-dark-secondary-text inline-flex items-center gap-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>{t.common.translatingDetails}</span>
          </div>
        )}

        {/* Header */}
        <div className="mb-7">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-primary dark:text-dark-on-surface">
            {t.guidance.title}
          </h1>
          <p className="text-sm sm:text-base text-on-surface-muted dark:text-dark-on-surface-muted mt-1.5">
            {t.guidance.subtitle}{' '}
            <strong className="text-on-surface dark:text-dark-on-surface">{scheme.shortName}</strong>.
          </p>
        </div>

        {/* Scheme Selector Bar */}
        <div className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-5 mb-6 shadow-xs space-y-4">
          <SchemeSearchPicker
            id="guide-scheme-select"
            label={t.guidance.guidingForLabel}
            selectedScheme={scheme}
            onSelect={(s) => {
              setFetchedScheme(s);
              navigate('guidance', { schemeId: s.id, scrollTop: false });
            }}
          />
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('scheme-details', { schemeId: scheme.id })}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-outline-strong dark:border-dark-outline-strong text-xs font-semibold text-primary dark:text-dark-on-surface hover:border-secondary whitespace-nowrap transition-colors"
            >
              {t.eligibility.schemeDetailsBtn}
            </button>
            <button
              type="button"
              onClick={() => navigate('eligibility', { schemeId: scheme.id })}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-outline-strong dark:border-dark-outline-strong text-xs font-semibold text-primary dark:text-dark-on-surface hover:border-secondary whitespace-nowrap transition-colors"
            >
              {t.common.checkEligibility}
            </button>
            <button
              type="button"
              onClick={() => navigate('documents', { schemeId: scheme.id })}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-outline-strong dark:border-dark-outline-strong text-xs font-semibold text-primary dark:text-dark-on-surface hover:border-secondary whitespace-nowrap transition-colors"
            >
              <FileCheck2 className="w-4 h-4" />
              {t.common.documents}
            </button>
          </div>
        </div>

        {/* Dataset Application Steps */}
        {scheme.applicationSteps.length > 0 && (
          <section className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-5 sm:p-6 shadow-xs mb-6 space-y-4">
            <h2 className="text-lg font-bold text-primary dark:text-dark-on-surface">
              {t.guidance.officialProcedurePrefix} ({scheme.shortName})
            </h2>
            <ol className="space-y-3">
              {scheme.applicationSteps.map((stepText, idx) => (
                <li key={`${idx}-${stepText.slice(0, 20)}`} className="flex items-start gap-3 text-sm text-on-surface dark:text-dark-on-surface">
                  <span className="w-7 h-7 rounded-full bg-secondary text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{stepText}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* 5 Citizen Application Steps */}
        <div className="space-y-4 mb-8">
          {t.guidance.steps.map((step) => (
            <article
              key={step.num}
              className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-5 sm:p-6 shadow-xs flex items-start gap-4 sm:gap-5"
            >
              <div className="w-11 h-11 rounded-xl bg-primary dark:bg-dark-primary text-white font-extrabold text-lg flex items-center justify-center shrink-0 tabular-nums">
                {step.num}
              </div>
              <div className="space-y-1.5">
                <h2 className="text-lg font-bold text-primary dark:text-dark-on-surface">{step.title}</h2>
                <p className="text-sm text-on-surface dark:text-dark-on-surface leading-relaxed">
                  {step.desc}
                  {step.num === '01' && (
                    <>
                      {' '}
                      (<span className="font-mono text-xs">{displayDomain}</span>)
                    </>
                  )}
                  {step.num === '03' && ` ("${scheme.name}")`}
                </p>
                <p className="text-xs text-secondary dark:text-dark-secondary-text font-medium pt-0.5">
                  {step.tip}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Official Portal CTA Banner */}
        <div className="ss-hero-surface text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-6 shadow-sm">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent mb-1.5">
              <ShieldCheck className="w-4 h-4" />
              {t.guidance.verifiedPortalBadge}
            </div>
            <h2 className="text-xl font-bold">{t.guidance.readyTitle}</h2>
            <p className="text-sm text-white/80 mt-1">
              {applyInfo.isAvailable ? (
                <>
                  {t.guidance.readyBodyPrefix}{' '}
                  <span className="font-mono text-white">{displayDomain}</span> ({t.common.lastVerified}: {scheme.verifiedDate}) {t.guidance.readyBodySuffix}
                </>
              ) : (
                getApplyUnavailableText(applyInfo, language)
              )}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 shrink-0">
            {applyInfo.isAvailable && applyInfo.url ? (
              <a
                href={applyInfo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-accent text-on-accent font-bold text-sm hover:opacity-95 transition-opacity whitespace-nowrap"
              >
                <span>{getApplyCtaLabel(applyInfo, language)}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            ) : null}

            {officialInfo.isAvailable && officialInfo.url ? (
              <a
                href={officialInfo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-white/15 border border-white/25 text-white font-semibold text-sm hover:bg-white/25 transition-colors whitespace-nowrap"
              >
                <span>{getOfficialWebsiteLabel(language)}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            ) : (
              <a
                href="https://www.india.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-accent text-on-accent font-bold text-sm hover:opacity-95 transition-opacity whitespace-nowrap"
              >
                <span>{t.guidance.visitIndiaGov}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}

            {guidelineInfo.isAvailable && guidelineInfo.url && (
              <a
                href={guidelineInfo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-white/10 border border-white/20 text-white font-semibold text-sm hover:bg-white/20 transition-colors whitespace-nowrap"
              >
                <span>{t.guidance.guidelinePdfShort}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>

        {/* Security Notice */}
        <div className="p-4 rounded-xl bg-warning-container/70 dark:bg-dark-warning-container/60 border border-warning/35 text-on-warning-container dark:text-dark-on-warning-container flex items-start gap-3 text-sm">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <strong>{t.guidance.securityTitle}</strong> {t.guidance.securityBody}
          </div>
        </div>
      </div>
    </main>
  );
}
