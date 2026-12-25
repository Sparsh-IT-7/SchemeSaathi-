import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  FileCheck2,
  Loader2,
  Save,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SchemeSearchPicker } from '../components/SchemeSearchPicker';
import { getOfficialWebsiteInfo, getVerifiedApplyInfo } from '../utils/schemeLinks';
import { Scheme } from '../types';

export function DocumentChecklistPage() {
  const {
    route,
    schemes,
    fetchSchemeById,
    docReadyMap,
    toggleDocReady,
    navigate,
    language,
    t,
  } = useApp();

  const [savedNotice, setSavedNotice] = useState(false);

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

  if (fetching && !scheme) {
    return (
      <main id="main-content" tabIndex={-1} className="max-w-4xl mx-auto px-4 lg:px-8 py-16 text-center flex items-center justify-center gap-2 text-sm text-on-surface-muted dark:text-dark-on-surface-muted">
        <Loader2 className="w-5 h-5 animate-spin text-secondary" />
        <span>{t.documents.loadingChecklist}</span>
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

  const totalDocs = scheme.documents.length;
  const readyDocs = scheme.documents.filter((d) => Boolean(docReadyMap[d.id])).length;
  const stats = {
    ready: readyDocs,
    total: totalDocs,
    pct: totalDocs > 0 ? Math.round((readyDocs / totalDocs) * 100) : 0,
  };

  const handleSaveProgress = () => {
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2600);
  };

  const applyInfo = getVerifiedApplyInfo(scheme);
  const officialInfo = getOfficialWebsiteInfo(scheme);
  const linkUrl = officialInfo.url || applyInfo.url;
  const linkDomain = officialInfo.domain || applyInfo.domain;

  return (
    <main id="main-content" tabIndex={-1} className="bg-surface-subtle dark:bg-dark-surface-subtle min-h-[calc(100vh-140px)] focus:outline-none">
      <div className="max-w-5xl mx-auto px-4 lg:px-8 py-8">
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
          <span className="font-semibold text-primary dark:text-dark-on-surface">{t.documents.breadcrumb}</span>
        </nav>

        {fetching && language !== 'en' && !matchingFetched && (
          <div className="mb-4 px-3.5 py-2 rounded-xl bg-secondary-container/50 dark:bg-dark-secondary-container/40 border border-secondary/25 text-xs text-secondary dark:text-dark-secondary-text inline-flex items-center gap-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>{t.common.translatingDetails}</span>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary dark:text-dark-on-surface">
              {t.documents.title}
            </h1>
            <p className="text-sm text-on-surface-muted dark:text-dark-on-surface-muted mt-1">
              {t.documents.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSaveProgress}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-secondary hover:bg-teal-hover text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            <Save className="w-4 h-4" />
            {t.documents.saveBtn}
          </button>
        </div>

        {savedNotice && (
          <div
            role="status"
            className="mb-5 p-3.5 rounded-xl bg-success-container dark:bg-dark-success-container border border-success/40 text-on-success-container dark:text-dark-on-success-container text-sm font-medium flex items-center gap-2"
          >
            <CheckCircle2 className="w-4.5 h-4.5 shrink-0" />
            <span>
              {t.documents.savedNoticePrefix} ({stats.ready}/{stats.total}) — {t.documents.savedNoticeSuffix}
            </span>
          </div>
        )}

        {/* Scheme Selector + Progress */}
        <div className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-5 shadow-xs space-y-5 mb-6">
          <SchemeSearchPicker
            id="doc-scheme-select"
            label={t.documents.activeSchemeLabel}
            selectedScheme={scheme}
            onSelect={(s) => {
              setFetchedScheme(s);
              navigate('documents', { schemeId: s.id, scrollTop: false });
            }}
          />

          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="font-semibold text-primary dark:text-dark-on-surface inline-flex items-center gap-2">
                <FileCheck2 className="w-4.5 h-4.5 text-success dark:text-dark-success-text" />
                {t.documents.readinessTitle}
              </span>
              <span className="font-bold text-primary dark:text-dark-on-surface tabular-nums">
                {stats.ready} / {stats.total} {t.documents.readyOfTotal} ({stats.pct}%)
              </span>
            </div>
            <div className="w-full h-2.5 bg-surface-subtle dark:bg-dark-surface-container rounded-full overflow-hidden">
              <div
                className="h-full bg-success dark:bg-dark-success transition-all duration-300"
                style={{ width: `${stats.pct}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 mt-3 border-t border-outline dark:border-dark-outline text-xs text-on-surface-muted dark:text-dark-on-surface-muted">
              <div className="flex flex-wrap items-center gap-3">
                {linkUrl && linkDomain ? (
                  <a
                    href={linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-secondary dark:text-dark-secondary-text hover:underline"
                  >
                    <span>{t.common.source}: {linkDomain}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <span className="font-medium text-on-surface-muted dark:text-dark-on-surface-muted">
                    {t.common.source}: {t.common.urlPendingVerification}
                  </span>
                )}
                <span aria-hidden="true">·</span>
                <span>{t.common.lastVerified}: {scheme.verifiedDate}</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('scheme-details', { schemeId: scheme.id })}
                  className="font-semibold text-primary dark:text-dark-on-surface hover:underline"
                >
                  {t.eligibility.schemeDetailsBtn}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('eligibility', { schemeId: scheme.id })}
                  className="font-semibold text-secondary dark:text-dark-secondary-text hover:underline"
                >
                  {t.common.checkEligibility}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Checklist Items */}
        <div className="space-y-3 mb-10">
          {scheme.documents.length === 0 ? (
            <div className="rounded-2xl border border-outline dark:border-dark-outline bg-surface dark:bg-dark-surface p-6 text-sm text-on-surface-muted dark:text-dark-on-surface-muted">
              {t.documents.docsNotListedPrefix}{' '}
              {linkUrl && linkDomain ? (
                <a
                  href={linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-secondary dark:text-dark-secondary-text font-semibold underline"
                >
                  {t.documents.officialPortalWord} ({linkDomain})
                </a>
              ) : (
                <span>{t.documents.officialWebsitePending}</span>
              )}
              .
            </div>
          ) : (
            scheme.documents.map((doc) => {
              const isReady = Boolean(docReadyMap[doc.id]);
              return (
                <label
                  key={doc.id}
                  className={`cursor-pointer block rounded-2xl border p-4 sm:p-5 transition-colors shadow-xs ${
                    isReady
                      ? 'bg-success-container/25 dark:bg-dark-success-container/25 border-success/40'
                      : 'bg-surface dark:bg-dark-surface border-outline dark:border-dark-outline hover:border-outline-strong'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <input
                      type="checkbox"
                      checked={isReady}
                      onChange={() => toggleDocReady(doc.id, doc.name)}
                      className="mt-1 w-4.5 h-4.5 accent-success shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-base font-bold text-primary dark:text-dark-on-surface">
                          {doc.name}
                        </span>
                        <div className="flex items-center gap-2.5 text-xs shrink-0">
                          <span className="font-medium text-on-surface-muted dark:text-dark-on-surface-muted">
                            {doc.category} · {doc.required ? t.common.required : t.common.optional}
                          </span>
                          <span className="text-outline-strong dark:text-dark-outline" aria-hidden="true">·</span>
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                              isReady
                                ? 'text-success dark:text-dark-success-text'
                                : 'text-warning dark:text-accent'
                            }`}
                          >
                            {isReady ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                            {isReady ? t.documents.readyBadge : t.documents.pendingBadge}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted mt-1.5 leading-relaxed">
                        <strong>{t.documents.howToObtain}</strong> {doc.howToObtain}
                      </p>
                    </div>
                  </div>
                </label>
              );
            })
          )}
        </div>

        {/* 5-Step Application Guidance Strip */}
        <section className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg font-bold text-primary dark:text-dark-on-surface">
                {t.documents.nextStripTitle}
              </h2>
              <p className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted mt-0.5">
                {t.documents.nextStripSub}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('guidance', { schemeId: scheme.id })}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary dark:text-dark-secondary-text hover:underline whitespace-nowrap shrink-0"
            >
              <span>{t.documents.openFullGuide}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {t.documents.fiveSteps.map((st) => (
              <div
                key={st.num}
                className="p-3.5 rounded-xl bg-surface-subtle dark:bg-dark-surface-container border border-outline dark:border-dark-outline"
              >
                <span className="w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center mb-2 tabular-nums">
                  {st.num}
                </span>
                <div className="text-sm font-bold text-primary dark:text-dark-on-surface">{st.title}</div>
                <p className="text-[11px] text-on-surface-muted dark:text-dark-on-surface-muted mt-1 leading-relaxed">
                  {st.desc}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
