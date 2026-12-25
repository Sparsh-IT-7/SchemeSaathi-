import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Edit3,
  ExternalLink,
  FileCheck2,
  Info,
  Loader2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SchemeSearchPicker } from '../components/SchemeSearchPicker';
import { evaluateEligibility } from '../utils/eligibility';
import { getOfficialWebsiteInfo, getVerifiedApplyInfo } from '../utils/schemeLinks';
import { RuleStatus, Scheme } from '../types';

export function EligibilityCheckerPage() {
  const {
    route,
    schemes,
    fetchSchemeById,
    profile,
    updateProfile,
    recordEligibilityCheck,
    navigate,
    language,
    t,
  } = useApp();

  const activeSchemes = useMemo(() => schemes.filter((s) => s.active), [schemes]);
  const localMatch = useMemo(
    () => (route.schemeId ? schemes.find((s) => s.id === route.schemeId || s.slug === route.schemeId) || null : activeSchemes[0] || schemes[0] || null),
    [schemes, activeSchemes, route.schemeId],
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

  if (fetching && !scheme) {
    return (
      <main id="main-content" tabIndex={-1} className="max-w-4xl mx-auto px-4 lg:px-8 py-16 text-center flex items-center justify-center gap-2 text-sm text-on-surface-muted dark:text-dark-on-surface-muted">
        <Loader2 className="w-5 h-5 animate-spin text-secondary" />
        <span>{t.eligibility.loadingCriteria}</span>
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
        <button type="button" onClick={() => navigate('all-schemes')} className="px-4 py-2 rounded-lg bg-secondary text-white text-sm font-semibold">
          {t.header.navAllSchemes}
        </button>
      </main>
    );
  }

  const handleSchemeSelect = (nextScheme: Scheme) => {
    setFetchedScheme(nextScheme);
    const nextAssess = evaluateEligibility(nextScheme, profile, language);
    recordEligibilityCheck(
      nextScheme,
      nextAssess.status,
      nextAssess.matchedCount,
      nextAssess.rows.length,
    );
    navigate('eligibility', { schemeId: nextScheme.id, scrollTop: false });
  };

  const ruleMeta: Record<RuleStatus, { label: string; textClass: string; icon: typeof CheckCircle2 }> = {
    matched: {
      label: t.enums.ruleStatus.matched,
      textClass: 'text-success dark:text-dark-success-text',
      icon: CheckCircle2,
    },
    unmatched: {
      label: t.enums.ruleStatus.unmatched,
      textClass: 'text-error dark:text-dark-error',
      icon: XCircle,
    },
    missing: {
      label: t.enums.ruleStatus.missing,
      textClass: 'text-warning dark:text-accent',
      icon: AlertTriangle,
    },
  };

  const extraKey = scheme.extraRuleKey;
  const hasInteractiveExtra = Boolean(extraKey && scheme.extraRuleLabel);
  const extraChecked = extraKey ? Boolean(profile[extraKey]) : false;

  const toggleExtraProof = () => {
    if (!extraKey) return;
    updateProfile({ ...profile, [extraKey]: !profile[extraKey] });
  };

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
          <span className="font-semibold text-primary dark:text-dark-on-surface">{t.eligibility.title}</span>
        </nav>

        {fetching && language !== 'en' && !matchingFetched && (
          <div className="mb-4 px-3.5 py-2 rounded-xl bg-secondary-container/50 dark:bg-dark-secondary-container/40 border border-secondary/25 text-xs text-secondary dark:text-dark-secondary-text inline-flex items-center gap-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>{t.common.translatingDetails}</span>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary dark:text-dark-on-surface">
              {t.eligibility.title}
            </h1>
            <p className="text-sm text-on-surface-muted dark:text-dark-on-surface-muted mt-1">
              {t.eligibility.subtitle}{' '}
              {profile.name ? <strong className="text-on-surface dark:text-dark-on-surface">({profile.name})</strong> : null}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('finder')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface dark:bg-dark-surface text-xs font-semibold text-primary dark:text-dark-on-surface hover:border-secondary transition-colors shrink-0 whitespace-nowrap"
          >
            <Edit3 className="w-3.5 h-3.5" />
            {t.eligibility.editProfileInputs}
          </button>
        </div>

        {/* Scheme Selector */}
        <div className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-5 shadow-xs mb-6">
          <SchemeSearchPicker
            id="elig-scheme-select"
            label={t.eligibility.selectSchemeLabel}
            selectedScheme={scheme}
            onSelect={handleSchemeSelect}
          />
        </div>

        {/* 3 KPI Count Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
                {t.eligibility.kpiMatched}
              </span>
              <CheckCircle2 className="w-5 h-5 text-success dark:text-dark-success-text" />
            </div>
            <div className="text-3xl font-extrabold text-success dark:text-dark-success-text mt-2 tabular-nums">
              {assessment.matchedCount}
            </div>
          </div>
          <div className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
                {t.eligibility.kpiUnmatched}
              </span>
              <XCircle className="w-5 h-5 text-error" />
            </div>
            <div className="text-3xl font-extrabold text-error mt-2 tabular-nums">
              {assessment.unmatchedCount}
            </div>
          </div>
          <div className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
                {t.eligibility.kpiMissing}
              </span>
              <AlertTriangle className="w-5 h-5 text-warning dark:text-accent" />
            </div>
            <div className="text-3xl font-extrabold text-warning dark:text-accent mt-2 tabular-nums">
              {assessment.missingCount}
            </div>
          </div>
        </div>

        {/* Rule-by-Rule Comparison Table */}
        <div className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl shadow-xs overflow-hidden mb-6">
          <div className="px-5 py-4 border-b border-outline dark:border-dark-outline flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-primary dark:text-dark-on-surface">
              {t.eligibility.tableTitle}
            </h2>
            <span className="text-xs font-semibold text-on-surface-muted dark:text-dark-on-surface-muted">
              {t.eligibility.overallLabel}{' '}
              <strong className="text-primary dark:text-dark-on-surface">{assessment.statusLabel}</strong>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-subtle dark:bg-dark-surface-container border-b border-outline dark:border-dark-outline text-xs uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">{t.eligibility.colCriterion}</th>
                  <th className="px-5 py-3 font-semibold">{t.eligibility.colProfile}</th>
                  <th className="px-5 py-3 font-semibold">{t.eligibility.colRequirement}</th>
                  <th className="px-5 py-3 font-semibold">{t.eligibility.colStatus}</th>
                  <th className="px-5 py-3 font-semibold">{t.eligibility.colExplanation}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline dark:divide-dark-outline">
                {assessment.rows.map((row) => {
                  const meta = ruleMeta[row.status];
                  const Icon = meta.icon;
                  return (
                    <tr key={row.label} className="align-top hover:bg-surface-subtle/50 dark:hover:bg-dark-surface-container/40">
                      <td className="px-5 py-4 font-semibold text-primary dark:text-dark-on-surface whitespace-nowrap">
                        {row.label}
                      </td>
                      <td className="px-5 py-4 text-on-surface dark:text-dark-on-surface tabular-nums">
                        {row.profileValue}
                      </td>
                      <td className="px-5 py-4 text-on-surface-muted dark:text-dark-on-surface-muted">
                        {row.requirement}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${meta.textClass}`}>
                          <Icon className="w-4 h-4 shrink-0" />
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-on-surface-muted dark:text-dark-on-surface-muted leading-relaxed min-w-[200px]">
                        {row.note}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {hasInteractiveExtra && scheme.extraRuleLabel && (
            <div className="px-5 py-4 bg-surface-subtle dark:bg-dark-surface-container border-t border-outline dark:border-dark-outline">
              <label className="inline-flex items-center gap-2.5 text-sm font-medium text-primary dark:text-dark-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={extraChecked}
                  onChange={toggleExtraProof}
                  className="accent-secondary"
                />
                <span>
                  {t.eligibility.confirmExtraPrefix} <strong>{scheme.extraRuleLabel}</strong> ({scheme.extraRuleReq})
                </span>
              </label>
            </div>
          )}
        </div>

        {/* Summary Notice + CTA */}
        <div className="p-5 rounded-2xl bg-secondary-container/60 dark:bg-dark-secondary-container/50 border border-secondary/25 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-secondary dark:text-dark-secondary-text shrink-0 mt-0.5" />
            <div className="text-sm text-on-surface dark:text-dark-on-surface">
              <strong>{t.eligibility.nextStepLabel}</strong> {t.eligibility.nextStepConfirm}{' '}
              {(() => {
                const applyInfo = getVerifiedApplyInfo(scheme);
                const officialInfo = getOfficialWebsiteInfo(scheme);
                const linkUrl = officialInfo.url || applyInfo.url;
                const linkDomain = officialInfo.domain || applyInfo.domain;
                if (!linkUrl || !linkDomain) {
                  return (
                    <span className="font-mono text-xs text-on-surface-muted dark:text-dark-on-surface-muted">
                      {t.common.urlPendingVerification}
                    </span>
                  );
                }
                return (
                  <a
                    href={linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs text-secondary dark:text-dark-secondary-text underline inline-flex items-center gap-1"
                  >
                    {linkDomain}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                );
              })()}{' '}
              <span className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted">
                ({t.common.lastVerified}: {scheme.verifiedDate})
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('scheme-details', { schemeId: scheme.id })}
              className="px-4 py-2.5 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface dark:bg-dark-surface text-primary dark:text-dark-on-surface text-xs font-semibold hover:border-secondary whitespace-nowrap transition-colors"
            >
              {t.eligibility.schemeDetailsBtn}
            </button>
            <button
              type="button"
              onClick={() => navigate('guidance', { schemeId: scheme.id })}
              className="px-4 py-2.5 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface dark:bg-dark-surface text-primary dark:text-dark-on-surface text-xs font-semibold hover:border-secondary whitespace-nowrap transition-colors"
            >
              {t.eligibility.applicationGuideBtn}
            </button>
            <button
              type="button"
              onClick={() => navigate('documents', { schemeId: scheme.id })}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-secondary hover:bg-teal-hover text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>{t.eligibility.prepareDocsBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
