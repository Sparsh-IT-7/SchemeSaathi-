import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Edit3,
  ExternalLink,
  FileCheck2,
  Info,
  Loader2,
  Search,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INDIAN_STATES, SCHEME_CATEGORIES } from '../data/schemes';
import { translateValue } from '../i18n/translations';
import { formatINR } from '../utils/eligibility';
import {
  getApplyCtaLabel,
  getGuidanceFallbackLabel,
  getOfficialUnavailableText,
  getOfficialWebsiteInfo,
  getVerifiedApplyInfo,
} from '../utils/schemeLinks';
import { EligibilityAssessment, EligibilityStatus, Scheme } from '../types';

type FilterTab = 'all' | EligibilityStatus;

interface MatchedItem {
  scheme: Scheme;
  assessment: EligibilityAssessment;
}

const PAGE_SIZE = 20;

export function RecommendationsPage() {
  const {
    profile,
    datasetMeta,
    savedSchemeIds,
    toggleSaveScheme,
    navigate,
    language,
    t,
  } = useApp();

  const [tab, setTab] = useState<FilterTab>('all');
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [offset, setOffset] = useState(0);

  const [items, setItems] = useState<MatchedItem[]>([]);
  const [totalFiltered, setTotalFiltered] = useState(0);
  const [counts, setCounts] = useState({
    total: 0,
    eligible: 0,
    potential: 0,
    notEligible: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const availableStates = datasetMeta?.facets?.states ?? INDIAN_STATES;

  useEffect(() => {
    setOffset(0);
  }, [tab, search, stateFilter, levelFilter, categoryFilter, profile]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/schemes/match', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            profile,
            statusFilter: tab,
            state: stateFilter || undefined,
            category: categoryFilter || undefined,
            level: levelFilter || undefined,
            search: search.trim() || undefined,
            language,
            limit: PAGE_SIZE,
            offset,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          items?: MatchedItem[];
          totalFiltered?: number;
          counts?: { total: number; eligible: number; potential: number; notEligible: number };
          error?: string;
        };
        if (!res.ok) {
          setError(data.error || t.recommendations.errCompute);
          return;
        }
        setItems(Array.isArray(data.items) ? data.items : []);
        setTotalFiltered(typeof data.totalFiltered === 'number' ? data.totalFiltered : 0);
        if (data.counts) setCounts(data.counts);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError(t.recommendations.errNetwork);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 180);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [profile, tab, stateFilter, categoryFilter, levelFilter, search, language, offset]);

  const statusMeta: Record<EligibilityStatus, { label: string; textClass: string; icon: typeof CheckCircle2 }> = {
    eligible: {
      label: t.enums.eligibilityStatus.eligible,
      textClass: 'text-success dark:text-dark-success-text',
      icon: CheckCircle2,
    },
    potential: {
      label: t.enums.eligibilityStatus.potential,
      textClass: 'text-warning dark:text-accent',
      icon: AlertTriangle,
    },
    'not-eligible': {
      label: t.enums.eligibilityStatus['not-eligible'],
      textClass: 'text-error dark:text-dark-error',
      icon: XCircle,
    },
  };

  return (
    <main id="main-content" tabIndex={-1} className="bg-surface-subtle dark:bg-dark-surface-subtle min-h-[calc(100vh-140px)] focus:outline-none">
      <div className="max-w-[1320px] mx-auto px-4 lg:px-8 py-8">
        {/* Header + Profile Summary */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary dark:text-dark-on-surface">
              {t.recommendations.title}
            </h1>
            <p className="text-sm text-on-surface-muted dark:text-dark-on-surface-muted mt-1">
              {t.recommendations.matchedFor}{' '}
              <strong className="text-on-surface dark:text-dark-on-surface">{profile.name || t.common.notProvided}</strong> ·{' '}
              {profile.age ?? t.common.notProvided} · {translateValue(t.enums.states, profile.state)}
              {profile.district ? ` (${profile.district})` : ''} ·{' '}
              {profile.occupation ? translateValue(t.enums.occupations, profile.occupation) : t.common.notProvided} ·{' '}
              {formatINR(profile.annualIncome, language)}{t.recommendations.perYear}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate('all-schemes')}
              className="px-4 py-2.5 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface dark:bg-dark-surface text-xs font-semibold text-primary dark:text-dark-on-surface hover:border-secondary whitespace-nowrap transition-colors"
            >
              {t.header.navAllSchemes}
            </button>
            <button
              type="button"
              onClick={() => navigate('finder')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-secondary hover:bg-teal-hover text-white text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
            >
              <Edit3 className="w-4 h-4" />
              {t.recommendations.editProfile}
            </button>
          </div>
        </div>

        {/* Advisory Notice */}
        <div className="mb-6 p-4 rounded-xl bg-secondary-container/60 dark:bg-dark-secondary-container/50 border border-secondary/25 flex items-start gap-3 text-sm text-on-surface dark:text-dark-on-surface">
          <Info className="w-5 h-5 text-secondary dark:text-dark-secondary-text shrink-0 mt-0.5" />
          <p>
            <strong>{t.recommendations.disclaimerLabel}</strong> {t.recommendations.disclaimerBody}
          </p>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-5 shadow-xs">
            <div className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
              {t.recommendations.kpiTotal}
            </div>
            <div className="text-3xl font-extrabold text-primary dark:text-dark-on-surface mt-2 tabular-nums">
              {counts.total.toLocaleString()}
            </div>
          </div>
          <div className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-5 shadow-xs">
            <div className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
              {t.recommendations.kpiEligible}
            </div>
            <div className="text-3xl font-extrabold text-success dark:text-dark-success-text mt-2 tabular-nums">
              {counts.eligible.toLocaleString()}
            </div>
          </div>
          <div className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-5 shadow-xs">
            <div className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
              {t.recommendations.kpiPotential}
            </div>
            <div className="text-3xl font-extrabold text-warning dark:text-accent mt-2 tabular-nums">
              {counts.potential.toLocaleString()}
            </div>
          </div>
          <div className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-5 shadow-xs">
            <div className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
              {t.recommendations.kpiSaved}
            </div>
            <div className="text-3xl font-extrabold text-secondary dark:text-dark-secondary-text mt-2 tabular-nums">
              {savedSchemeIds.length}
            </div>
          </div>
        </div>

        {/* Filters Row */}
        <div className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-4 mb-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 shadow-xs">
          <div className="relative">
            <Search className="w-4 h-4 text-on-surface-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.recommendations.filterPlaceholder}
              aria-label={t.recommendations.filterPlaceholder}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface-subtle dark:bg-dark-surface-container text-sm text-on-surface dark:text-dark-on-surface"
            />
          </div>
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            aria-label={t.recommendations.levelAria}
            className="px-3 py-2 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface-subtle dark:bg-dark-surface-container text-sm text-on-surface dark:text-dark-on-surface"
          >
            <option value="">{t.recommendations.allLevelsOption}</option>
            <option value="Central">{t.recommendations.centralSchemesOption}</option>
            <option value="State">{t.recommendations.stateSchemesOption}</option>
          </select>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            aria-label={t.recommendations.stateAria}
            className="px-3 py-2 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface-subtle dark:bg-dark-surface-container text-sm text-on-surface dark:text-dark-on-surface"
          >
            <option value="">{t.home.allStates}</option>
            {availableStates.map((st) => (
              <option key={st} value={st}>{translateValue(t.enums.states, st)}</option>
            ))}
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label={t.recommendations.categoryAria}
            className="px-3 py-2 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface-subtle dark:bg-dark-surface-container text-sm text-on-surface dark:text-dark-on-surface"
          >
            <option value="">{t.home.allCategories}</option>
            {SCHEME_CATEGORIES.map((cat) => (
              <option key={cat.name} value={cat.name}>{translateValue(t.enums.categories, cat.name)}</option>
            ))}
          </select>
        </div>

        {/* Segmented Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-outline dark:border-dark-outline pb-3 mb-6">
          {(
            [
              { id: 'all', label: `${t.recommendations.tabAll} (${counts.total.toLocaleString()})` },
              { id: 'eligible', label: `${t.enums.eligibilityStatus.eligible} (${counts.eligible.toLocaleString()})` },
              { id: 'potential', label: `${t.enums.eligibilityStatus.potential} (${counts.potential.toLocaleString()})` },
              { id: 'not-eligible', label: `${t.enums.eligibilityStatus['not-eligible']} (${counts.notEligible.toLocaleString()})` },
            ] as { id: FilterTab; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap tabular-nums ${
                tab === item.id
                  ? 'bg-primary dark:bg-dark-primary text-white'
                  : 'bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline text-on-surface-muted dark:text-dark-on-surface-muted hover:text-primary dark:hover:text-dark-on-surface'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Results */}
        {loading ? (
          <div className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-12 text-center flex items-center justify-center gap-2 text-sm text-on-surface-muted">
            <Loader2 className="w-5 h-5 animate-spin text-secondary" />
            <span>{t.recommendations.evaluatingText}</span>
          </div>
        ) : error ? (
          <div className="bg-surface dark:bg-dark-surface border border-error/40 rounded-2xl p-8 text-center">
            <p className="text-sm text-error font-medium">{error}</p>
          </div>
        ) : (
          <div className="space-y-5">
            {items.map(({ scheme, assessment }) => {
              const isSaved = savedSchemeIds.includes(scheme.id);
              const meta = statusMeta[assessment.status];
              const StatusIcon = meta.icon;
              const applyInfo = getVerifiedApplyInfo(scheme);
              const officialInfo = getOfficialWebsiteInfo(scheme);

              return (
                <article
                  key={scheme.id}
                  className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-6 shadow-xs"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-secondary dark:text-dark-secondary-text">
                          {translateValue(t.enums.categories, scheme.category)}
                        </span>
                        <span className="text-outline-strong dark:text-dark-outline" aria-hidden="true">·</span>
                        <span className="text-on-surface-muted dark:text-dark-on-surface-muted">
                          {translateValue(t.enums.states, scheme.state)}
                        </span>
                        {scheme.level && (
                          <>
                            <span className="text-outline-strong dark:text-dark-outline" aria-hidden="true">·</span>
                            <span className="text-on-surface-muted dark:text-dark-on-surface-muted">
                              {translateValue(t.enums.levels, scheme.level)}
                            </span>
                          </>
                        )}
                        <span className="text-outline-strong dark:text-dark-outline" aria-hidden="true">·</span>
                        <span className={`inline-flex items-center gap-1 font-semibold ${meta.textClass}`}>
                          <StatusIcon className="w-3.5 h-3.5" />
                          {meta.label}
                        </span>
                      </div>

                      <h2 className="text-xl font-bold text-primary dark:text-dark-on-surface">
                        {scheme.name}
                      </h2>
                      {scheme.englishName && scheme.englishName !== scheme.name && (
                        <p className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted">
                          {scheme.englishName}
                        </p>
                      )}
                      <p className="text-sm text-on-surface-muted dark:text-dark-on-surface-muted">
                        {scheme.ministry ? `${scheme.ministry} · ${scheme.department}` : scheme.department}
                      </p>
                      {scheme.beneficiaryGroups && scheme.beneficiaryGroups.length > 0 && (
                        <p className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted">
                          {t.recommendations.forGroupsPrefix} {scheme.beneficiaryGroups.map((grp) => translateValue(t.enums.groups, grp)).join(', ')}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleSaveScheme(scheme.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border shrink-0 whitespace-nowrap transition-colors ${
                        isSaved
                          ? 'bg-accent-container dark:bg-dark-accent-container border-accent text-on-accent-container dark:text-dark-on-accent-container'
                          : 'border-outline-strong dark:border-dark-outline-strong text-on-surface dark:text-dark-on-surface hover:bg-surface-subtle dark:hover:bg-dark-surface-container'
                      }`}
                    >
                      {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                      {isSaved ? t.recommendations.savedBtn : t.recommendations.saveBtn}
                    </button>
                  </div>

                  {/* 3-Col Summary Strip */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-surface-subtle dark:bg-dark-surface-container border border-outline dark:border-dark-outline mb-4 text-sm">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted mb-1">
                        {t.recommendations.keyBenefits}
                      </div>
                      <p className="text-on-surface dark:text-dark-on-surface font-medium leading-snug line-clamp-3">
                        {scheme.benefitSummary}
                      </p>
                    </div>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted mb-1">
                        {t.recommendations.criteriaCheck} ({assessment.matchedCount}/{assessment.rows.length} {t.recommendations.matchedSuffix})
                      </div>
                      <ul className="space-y-0.5 text-xs text-on-surface dark:text-dark-on-surface">
                        {(scheme.criteriaHighlights.length > 0 ? scheme.criteriaHighlights : assessment.rows.map((r) => `${r.label}: ${r.note}`))
                          .slice(0, 3)
                          .map((crit, i) => (
                            <li key={i} className="line-clamp-1">• {crit}</li>
                          ))}
                      </ul>
                    </div>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted mb-1">
                        {t.recommendations.requiredDocuments}
                      </div>
                      <p className="text-xs text-on-surface dark:text-dark-on-surface">
                        {scheme.documents.length > 0
                          ? `${scheme.documents.length} ${t.recommendations.docsListed} (${scheme.documents.filter((d) => d.required).length} ${t.recommendations.mandatorySuffix})`
                          : t.recommendations.verifyDocsOnPortal}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate('documents', { schemeId: scheme.id })}
                        className="text-xs font-semibold text-secondary dark:text-dark-secondary-text hover:underline mt-1 inline-flex items-center gap-1"
                      >
                        <FileCheck2 className="w-3.5 h-3.5" />
                        {t.recommendations.previewChecklist}
                      </button>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                    <div className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted flex flex-wrap items-center gap-2.5">
                      {officialInfo.isAvailable && officialInfo.url && officialInfo.domain ? (
                        <a
                          href={officialInfo.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-secondary dark:text-dark-secondary-text hover:underline"
                        >
                          <span>{t.recommendations.officialWebsitePrefix} {officialInfo.domain}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span>
                          {t.common.source}: {getOfficialUnavailableText(officialInfo, language)}
                        </span>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>
                        {t.enums.verification[scheme.verificationStatus]} ({scheme.verifiedDate})
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate('scheme-details', { schemeId: scheme.id })}
                        className="px-3.5 py-2 rounded-lg bg-primary dark:bg-dark-primary text-white text-xs font-semibold hover:bg-government-blue transition-colors"
                      >
                        {t.common.viewDetails}
                      </button>
                      {applyInfo.isAvailable && applyInfo.url ? (
                        <a
                          href={applyInfo.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-2 rounded-lg bg-secondary hover:bg-teal-hover text-white text-xs font-bold inline-flex items-center gap-1 transition-colors"
                        >
                          <span>{getApplyCtaLabel(applyInfo, language)}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => navigate('guidance', { schemeId: scheme.id })}
                          className="px-3.5 py-2 rounded-lg bg-accent text-on-accent text-xs font-bold hover:opacity-95 inline-flex items-center gap-1 transition-opacity"
                        >
                          <span>{getGuidanceFallbackLabel(language)}</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => navigate('eligibility', { schemeId: scheme.id })}
                        className="px-3.5 py-2 rounded-lg border border-outline-strong dark:border-dark-outline-strong text-primary dark:text-dark-on-surface text-xs font-semibold hover:bg-surface-subtle dark:hover:bg-dark-surface-container inline-flex items-center gap-1 transition-colors"
                      >
                        <ClipboardCheck className="w-3.5 h-3.5" />
                        {t.common.checkEligibility}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}

            {items.length === 0 && (
              <div className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-10 text-center">
                <p className="text-sm text-on-surface-muted dark:text-dark-on-surface-muted">
                  {t.recommendations.emptyFilter}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setTab('all');
                    setSearch('');
                    setStateFilter('');
                    setLevelFilter('');
                    setCategoryFilter('');
                  }}
                  className="mt-3 px-4 py-2 rounded-lg bg-secondary text-white text-xs font-semibold"
                >
                  {t.recommendations.viewAllReviewed}
                </button>
              </div>
            )}

            {/* Pagination */}
            {totalFiltered > PAGE_SIZE && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-outline dark:border-dark-outline">
                <span className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted tabular-nums">
                  {t.common.showing} {offset + 1}–{Math.min(offset + PAGE_SIZE, totalFiltered)} {t.common.of} {totalFiltered.toLocaleString()} {t.home.schemePlural}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={offset === 0}
                    onClick={() => {
                      setOffset((p) => Math.max(0, p - PAGE_SIZE));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface dark:bg-dark-surface text-xs font-semibold text-primary dark:text-dark-on-surface disabled:opacity-45"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    {t.common.previous}
                  </button>
                  <span className="text-xs text-on-surface-muted tabular-nums">
                    {t.common.page} {Math.floor(offset / PAGE_SIZE) + 1} / {Math.ceil(totalFiltered / PAGE_SIZE)}
                  </span>
                  <button
                    type="button"
                    disabled={offset + PAGE_SIZE >= totalFiltered}
                    onClick={() => {
                      setOffset((p) => p + PAGE_SIZE);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface dark:bg-dark-surface text-xs font-semibold text-primary dark:text-dark-on-surface disabled:opacity-45"
                  >
                    {t.common.next}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
