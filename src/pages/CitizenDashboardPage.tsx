import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Bookmark,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Edit3,
  FileCheck2,
  History,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageSquare,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translateValue } from '../i18n/translations';
import {
  calculateProfileCompletion,
  evaluateEligibility,
  getEligibilityStatusLabel,
  normalizeEligibilityStatus,
} from '../utils/eligibility';
import { Language, Scheme } from '../types';

type DashTab = 'overview' | 'saved' | 'history';

function resolveInitialTab(routeTab?: string): DashTab {
  if (routeTab === 'saved' || routeTab === 'history' || routeTab === 'overview') {
    return routeTab;
  }
  return 'overview';
}

export function CitizenDashboardPage() {
  const {
    route,
    accessToken,
    profile,
    schemes,
    fetchSchemeById,
    savedSchemeIds,
    toggleSaveScheme,
    docReadyMap,
    activities,
    eligibilityHistory,
    setChatOpen,
    logout,
    navigate,
    language,
    t,
  } = useApp();

  const [tab, setTab] = useState<DashTab>(() => resolveInitialTab(route.tab));
  const [resolvedSavedExtras, setResolvedSavedExtras] = useState<
    Record<string, { lang: Language; scheme: Scheme }>
  >({});

  useEffect(() => {
    if (route.tab === 'saved' || route.tab === 'history' || route.tab === 'overview') {
      setTab(route.tab);
    }
  }, [route.tab]);

  // Fetch any bookmarked scheme IDs not in the initial loaded batch (and refresh when language changes)
  useEffect(() => {
    const missingIds = savedSchemeIds.filter(
      (id) =>
        !schemes.some((s) => s.id === id || s.slug === id) &&
        resolvedSavedExtras[id]?.lang !== language,
    );
    if (missingIds.length === 0) return;
    let active = true;
    void Promise.all(
      missingIds.map((id) => fetchSchemeById(id, { tier: 'summary', lang: language })),
    ).then((results) => {
      if (!active) return;
      const additions: Record<string, { lang: Language; scheme: Scheme }> = {};
      results.forEach((sch) => {
        if (sch) {
          additions[sch.id] = { lang: language, scheme: sch };
          if (sch.slug && sch.slug !== sch.id) {
            additions[sch.slug] = { lang: language, scheme: sch };
          }
        }
      });
      if (Object.keys(additions).length > 0) {
        setResolvedSavedExtras((prev) => ({ ...prev, ...additions }));
      }
    });
    return () => {
      active = false;
    };
  }, [savedSchemeIds, schemes, resolvedSavedExtras, fetchSchemeById, language]);

  const completionPct = useMemo(() => calculateProfileCompletion(profile), [profile]);

  const recommended = useMemo(() => {
    return schemes
      .filter((s) => s.active)
      .map((s) => ({ scheme: s, assessment: evaluateEligibility(s, profile, language) }))
      .filter((x) => x.assessment.status === 'eligible' || x.assessment.status === 'potential');
  }, [schemes, profile, language]);

  const schemesByIdMap = useMemo(() => {
    const byId = new Map<string, Scheme>();
    Object.values(resolvedSavedExtras).forEach((entry) => {
      byId.set(entry.scheme.id, entry.scheme);
      if (entry.scheme.slug) byId.set(entry.scheme.slug, entry.scheme);
    });
    schemes.forEach((s) => {
      byId.set(s.id, s);
      if (s.slug) byId.set(s.slug, s);
    });
    return byId;
  }, [schemes, resolvedSavedExtras]);

  const savedSchemes = useMemo(() => {
    return savedSchemeIds
      .map((id) => schemesByIdMap.get(id))
      .filter((s): s is Scheme => Boolean(s));
  }, [schemesByIdMap, savedSchemeIds]);

  const docsSummary = useMemo(() => {
    const allDocs = schemes.flatMap((s) => s.documents);
    const ready = allDocs.filter((d) => Boolean(docReadyMap[d.id])).length;
    return { ready, total: allDocs.length };
  }, [schemes, docReadyMap]);

  const firstName = (profile.name || '').split(/\s+/)[0];

  const switchTab = (nextTab: DashTab) => {
    setTab(nextTab);
    navigate('dashboard', { tab: nextTab, scrollTop: false });
  };

  const sidebarBtnClass = (active: boolean) =>
    `w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors text-left ${
      active
        ? 'bg-secondary-container dark:bg-dark-secondary-container text-primary dark:text-dark-on-secondary-container font-semibold'
        : 'text-on-surface-muted dark:text-dark-on-surface-muted hover:bg-surface-subtle dark:hover:bg-dark-surface-container hover:text-primary dark:hover:text-dark-on-surface'
    }`;

  // Allow guests to view locally bookmarked Saved Schemes directly when visiting Saved Schemes tab
  if (!accessToken && tab === 'saved') {
    return (
      <main id="main-content" tabIndex={-1} className="bg-surface-subtle dark:bg-dark-surface-subtle min-h-[calc(100vh-140px)] focus:outline-none">
        <div className="max-w-5xl mx-auto px-4 lg:px-8 py-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-primary dark:text-dark-on-surface">
                {t.dashboard.savedSchemes} ({savedSchemes.length})
              </h1>
              <p className="text-sm text-on-surface-muted dark:text-dark-on-surface-muted mt-1">
                {t.dashboard.browserBookmarksSub}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => navigate('all-schemes')}
                className="px-4 py-2 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface dark:bg-dark-surface text-xs font-semibold text-primary dark:text-dark-on-surface hover:border-secondary"
              >
                {t.header.navAllSchemes}
              </button>
              <button
                type="button"
                onClick={() => navigate('auth', { tab: 'login' })}
                className="px-4 py-2 rounded-lg bg-secondary hover:bg-teal-hover text-white text-xs font-semibold transition-colors"
              >
                {t.dashboard.signInToSync}
              </button>
            </div>
          </div>

          <section className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-6 shadow-xs">
            {savedSchemes.length === 0 ? (
              <div className="text-center py-12">
                <Bookmark className="w-8 h-8 text-on-surface-muted mx-auto mb-3 opacity-60" />
                <p className="text-sm text-on-surface-muted dark:text-dark-on-surface-muted mb-5">
                  {t.dashboard.noSavedYet}
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('all-schemes')}
                    className="px-4 py-2.5 rounded-lg bg-secondary hover:bg-teal-hover text-white text-sm font-semibold transition-colors"
                  >
                    {t.header.navAllSchemes}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('finder')}
                    className="px-4 py-2.5 rounded-lg border border-outline-strong dark:border-dark-outline-strong text-primary dark:text-dark-on-surface text-sm font-semibold hover:border-secondary"
                  >
                    {t.header.navEligibilityFinder}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {savedSchemes.map((s) => (
                  <div
                    key={s.id}
                    className="p-4 rounded-xl bg-surface-subtle dark:bg-dark-surface-container border border-outline dark:border-dark-outline flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-secondary dark:text-dark-secondary-text">
                        {translateValue(t.enums.categories, s.category)} · {translateValue(t.enums.states, s.state)}
                      </div>
                      <div className="text-base font-bold text-primary dark:text-dark-on-surface mt-0.5">
                        {s.name}
                      </div>
                      {s.englishName && s.englishName !== s.name && (
                        <div className="text-[11px] text-on-surface-muted dark:text-dark-on-surface-muted mt-0.5">
                          {s.englishName}
                        </div>
                      )}
                      <div className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted mt-1 line-clamp-2">
                        {s.benefitSummary}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => navigate('scheme-details', { schemeId: s.id })}
                        className="px-3.5 py-2 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-government-blue transition-colors"
                      >
                        {t.dashboard.detailsBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('eligibility', { schemeId: s.id })}
                        className="px-3.5 py-2 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface dark:bg-dark-surface text-primary dark:text-dark-on-surface text-xs font-semibold hover:border-secondary"
                      >
                        {t.dashboard.eligibilityBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSaveScheme(s.id)}
                        aria-label={`${t.common.delete} ${s.shortName}`}
                        className="p-2 rounded-lg border border-outline dark:border-dark-outline text-error hover:bg-error-container/40"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    );
  }

  if (!accessToken) {
    return (
      <main id="main-content" tabIndex={-1} className="bg-surface-subtle dark:bg-dark-surface-subtle min-h-[calc(100vh-140px)] px-4 lg:px-8 py-14 focus:outline-none">
        <div className="max-w-md mx-auto bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl shadow-xs p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-secondary-container dark:bg-dark-secondary-container text-secondary dark:text-dark-secondary-text flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-primary dark:text-dark-on-surface">
            {t.dashboard.signInRequiredTitle}
          </h1>
          <p className="text-sm text-on-surface-muted dark:text-dark-on-surface-muted leading-relaxed">
            {t.dashboard.signInRequiredDesc}
          </p>
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={() => navigate('auth', { tab: 'login' })}
              className="w-full py-2.5 px-4 rounded-lg bg-secondary hover:bg-teal-hover text-white text-sm font-semibold transition-colors"
            >
              {t.dashboard.signInRequiredBtn}
            </button>
            <button
              type="button"
              onClick={() => switchTab('saved')}
              className="w-full py-2.5 px-4 rounded-lg border border-outline-strong dark:border-dark-outline-strong text-primary dark:text-dark-on-surface text-xs font-semibold hover:border-secondary transition-colors"
            >
              {t.dashboard.savedSchemes} ({savedSchemeIds.length})
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main id="main-content" tabIndex={-1} className="bg-surface-subtle dark:bg-dark-surface-subtle min-h-[calc(100vh-140px)] focus:outline-none">
      <div className="max-w-[1320px] mx-auto px-4 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-3 bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-4 shadow-xs space-y-1">
            <div className="px-3 pb-3.5 mb-2 border-b border-outline dark:border-dark-outline flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary dark:bg-dark-primary text-white font-bold text-sm flex items-center justify-center shrink-0">
                {profile.name
                  .split(/\s+/)
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((p) => p[0])
                  .join('')
                  .toUpperCase() || 'CS'}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-primary dark:text-dark-on-surface truncate">
                  {profile.name || t.dashboard.citizenMember}
                </div>
                <div className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted truncate">
                  {profile.district ? `${profile.district}, ` : ''}{translateValue(t.enums.states, profile.state)}
                </div>
              </div>
            </div>

            <button type="button" onClick={() => switchTab('overview')} className={sidebarBtnClass(tab === 'overview')}>
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              <span>{t.dashboard.overview}</span>
            </button>
            <button type="button" onClick={() => navigate('finder')} className={sidebarBtnClass(false)}>
              <User className="w-4 h-4 shrink-0" />
              <span>{t.dashboard.myProfile}</span>
            </button>
            <button type="button" onClick={() => navigate('recommendations')} className={sidebarBtnClass(false)}>
              <Compass className="w-4 h-4 shrink-0" />
              <span>{t.dashboard.recommendedSchemes}</span>
            </button>
            <button type="button" onClick={() => switchTab('saved')} className={sidebarBtnClass(tab === 'saved')}>
              <Bookmark className="w-4 h-4 shrink-0" />
              <span className="flex-1">{t.dashboard.savedSchemes}</span>
              <span className="text-xs font-bold tabular-nums text-secondary dark:text-dark-secondary-text">
                {savedSchemes.length}
              </span>
            </button>
            <button type="button" onClick={() => switchTab('history')} className={sidebarBtnClass(tab === 'history')}>
              <History className="w-4 h-4 shrink-0" />
              <span>{t.dashboard.eligibilityHistory}</span>
            </button>
            <button type="button" onClick={() => navigate('documents')} className={sidebarBtnClass(false)}>
              <FileCheck2 className="w-4 h-4 shrink-0" />
              <span>{t.dashboard.documentChecklist}</span>
            </button>
            <button type="button" onClick={() => setChatOpen(true)} className={sidebarBtnClass(false)}>
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span>{t.dashboard.aiAssistant}</span>
            </button>

            <div className="pt-2 mt-2 border-t border-outline dark:border-dark-outline">
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('auth');
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-error hover:bg-error-container/40 dark:hover:bg-dark-error-container/40 transition-colors text-left"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>{t.dashboard.logout}</span>
              </button>
            </div>
          </aside>

          {/* Main Panel */}
          <div className="lg:col-span-9 space-y-6">
            {tab === 'overview' && (
              <>
                {/* Greeting & Profile Completion */}
                <section className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5">
                  <div className="space-y-2 flex-1">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-success dark:text-dark-success-text">
                      <ShieldCheck className="w-4 h-4" />
                      <span>{t.dashboard.verifiedAccountBadge}</span>
                    </div>
                    <h1 className="text-2xl font-extrabold text-primary dark:text-dark-on-surface">
                      {t.dashboard.namaste}{firstName ? `, ${firstName}` : ''}
                    </h1>
                    <p className="text-sm text-on-surface-muted dark:text-dark-on-surface-muted">
                      {t.dashboard.welcomeSub}
                    </p>
                    <div className="pt-2 max-w-md">
                      <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                        <span className="text-on-surface-muted dark:text-dark-on-surface-muted">{t.dashboard.profileCompletion}</span>
                        <span className="text-primary dark:text-dark-on-surface tabular-nums">{completionPct}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-surface-subtle dark:bg-dark-surface-container rounded-full overflow-hidden">
                        <div
                          className="h-full bg-success dark:bg-dark-success transition-all duration-300"
                          style={{ width: `${completionPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('finder')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-secondary hover:bg-teal-hover text-white text-sm font-semibold shrink-0 whitespace-nowrap transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                    {t.dashboard.updateProfile}
                  </button>
                </section>

                {/* 3 Live KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <button
                    type="button"
                    onClick={() => navigate('recommendations')}
                    className="ss-card-hover text-left bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-5 shadow-xs"
                  >
                    <div className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
                      {t.dashboard.recommendedSchemes}
                    </div>
                    <div className="text-3xl font-extrabold text-primary dark:text-dark-on-surface mt-2 tabular-nums">
                      {recommended.length}
                    </div>
                    <div className="text-xs text-secondary dark:text-dark-secondary-text font-medium mt-1">
                      {t.dashboard.viewMatched}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTab('saved')}
                    className="ss-card-hover text-left bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-5 shadow-xs"
                  >
                    <div className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
                      {t.dashboard.savedSchemes}
                    </div>
                    <div className="text-3xl font-extrabold text-warning dark:text-accent mt-2 tabular-nums">
                      {savedSchemes.length}
                    </div>
                    <div className="text-xs text-secondary dark:text-dark-secondary-text font-medium mt-1">
                      {t.dashboard.openSaved}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('documents')}
                    className="ss-card-hover text-left bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-5 shadow-xs"
                  >
                    <div className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
                      {t.dashboard.documentsReady}
                    </div>
                    <div className="text-3xl font-extrabold text-success dark:text-dark-success-text mt-2 tabular-nums">
                      {docsSummary.ready}/{docsSummary.total}
                    </div>
                    <div className="text-xs text-secondary dark:text-dark-secondary-text font-medium mt-1">
                      {t.dashboard.continueChecklist}
                    </div>
                  </button>
                </div>

                {/* Top Recommendations + Recent Activity */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                  <section className="xl:col-span-7 bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-5 shadow-xs">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-base font-bold text-primary dark:text-dark-on-surface">
                        {t.dashboard.topRecommended}
                      </h2>
                      <button
                        type="button"
                        onClick={() => navigate('recommendations')}
                        className="text-xs font-semibold text-secondary dark:text-dark-secondary-text hover:underline"
                      >
                        {t.dashboard.viewAll}
                      </button>
                    </div>
                    <div className="space-y-3">
                      {recommended.slice(0, 3).map(({ scheme, assessment }) => (
                        <div
                          key={scheme.id}
                          className="p-4 rounded-xl bg-surface-subtle dark:bg-dark-surface-container border border-outline dark:border-dark-outline flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <div className="text-xs font-semibold text-secondary dark:text-dark-secondary-text">
                              {translateValue(t.enums.categories, scheme.category)}
                            </div>
                            <div className="text-sm font-bold text-primary dark:text-dark-on-surface mt-0.5">
                              {scheme.shortName}
                            </div>
                            <div className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted mt-0.5 tabular-nums">
                              {assessment.statusLabel} · {assessment.matchedCount}/{assessment.rows.length} {t.dashboard.rulesMatched}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => navigate('scheme-details', { schemeId: scheme.id })}
                            className="px-3.5 py-2 rounded-lg bg-primary dark:bg-dark-primary text-white text-xs font-semibold hover:bg-government-blue shrink-0 whitespace-nowrap transition-colors"
                          >
                            {t.dashboard.openDetails}
                          </button>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="xl:col-span-5 bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-5 shadow-xs">
                    <div className="flex items-center gap-2 mb-4">
                      <Activity className="w-4.5 h-4.5 text-secondary dark:text-dark-secondary-text" />
                      <h2 className="text-base font-bold text-primary dark:text-dark-on-surface">
                        {t.dashboard.recentActivity}
                      </h2>
                    </div>
                    <ul className="space-y-3">
                      {activities.slice(0, 5).map((item) => (
                        <li
                          key={item.id}
                          className="text-sm pb-3 border-b border-outline dark:border-dark-outline last:border-0 last:pb-0"
                        >
                          <p className="text-on-surface dark:text-dark-on-surface leading-snug">
                            {item.description}{' '}
                            <strong className="text-primary dark:text-dark-secondary-text">{item.highlight}</strong>
                          </p>
                          <span className="text-[11px] text-on-surface-muted dark:text-dark-on-surface-muted">
                            {item.timestamp}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>
              </>
            )}

            {tab === 'saved' && (
              <section className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                  <h1 className="text-xl font-bold text-primary dark:text-dark-on-surface">
                    {t.dashboard.savedSchemes} ({savedSchemes.length})
                  </h1>
                  <button
                    type="button"
                    onClick={() => navigate('all-schemes')}
                    className="text-xs font-semibold text-secondary dark:text-dark-secondary-text hover:underline"
                  >
                    {t.header.navAllSchemes}
                  </button>
                </div>
                {savedSchemes.length === 0 ? (
                  <div className="text-center py-10">
                    <Bookmark className="w-8 h-8 text-on-surface-muted mx-auto mb-2 opacity-60" />
                    <p className="text-sm text-on-surface-muted dark:text-dark-on-surface-muted mb-4">
                      {t.dashboard.noSavedYet}
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('all-schemes')}
                      className="px-4 py-2 rounded-lg bg-secondary hover:bg-teal-hover text-white text-sm font-semibold transition-colors"
                    >
                      {t.header.navAllSchemes}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {savedSchemes.map((s) => (
                      <div
                        key={s.id}
                        className="p-4 rounded-xl bg-surface-subtle dark:bg-dark-surface-container border border-outline dark:border-dark-outline flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-secondary dark:text-dark-secondary-text">
                            {translateValue(t.enums.categories, s.category)} · {translateValue(t.enums.states, s.state)}
                          </div>
                          <div className="text-base font-bold text-primary dark:text-dark-on-surface mt-0.5">
                            {s.name}
                          </div>
                          {s.englishName && s.englishName !== s.name && (
                            <div className="text-[11px] text-on-surface-muted dark:text-dark-on-surface-muted mt-0.5">
                              {s.englishName}
                            </div>
                          )}
                          <div className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted mt-1 line-clamp-2">
                            {s.benefitSummary}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => navigate('scheme-details', { schemeId: s.id })}
                            className="px-3.5 py-2 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-government-blue transition-colors"
                          >
                            {t.dashboard.detailsBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate('eligibility', { schemeId: s.id })}
                            className="px-3.5 py-2 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface dark:bg-dark-surface text-primary dark:text-dark-on-surface text-xs font-semibold hover:border-secondary"
                          >
                            {t.dashboard.eligibilityBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleSaveScheme(s.id)}
                            aria-label={`${t.common.delete} ${s.shortName}`}
                            className="p-2 rounded-lg border border-outline dark:border-dark-outline text-error hover:bg-error-container/40"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {tab === 'history' && (
              <section className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-6 shadow-xs">
                <h1 className="text-xl font-bold text-primary dark:text-dark-on-surface mb-4">
                  {t.dashboard.eligibilityHistory}
                </h1>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-surface-subtle dark:bg-dark-surface-container border-b border-outline dark:border-dark-outline text-xs uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
                      <tr>
                        <th className="px-4 py-3 font-semibold">{t.dashboard.colScheme}</th>
                        <th className="px-4 py-3 font-semibold">{t.dashboard.colStatus}</th>
                        <th className="px-4 py-3 font-semibold">{t.dashboard.colRulesMatched}</th>
                        <th className="px-4 py-3 font-semibold">{t.dashboard.colChecked}</th>
                        <th className="px-4 py-3 font-semibold text-right">{t.dashboard.colAction}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline dark:divide-dark-outline">
                      {eligibilityHistory.map((h) => {
                        const matchedScheme = schemesByIdMap.get(h.schemeId);
                        return (
                        <tr key={h.id}>
                          <td className="px-4 py-3.5 font-semibold text-primary dark:text-dark-on-surface">
                            {matchedScheme?.shortName || matchedScheme?.name || h.schemeName}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            {(() => {
                              const normStatus = normalizeEligibilityStatus(h.status);
                              return (
                                <span
                                  className={`inline-flex items-center gap-1 text-xs font-semibold ${
                                    normStatus === 'eligible'
                                      ? 'text-success dark:text-dark-success-text'
                                      : normStatus === 'potential'
                                        ? 'text-warning dark:text-accent'
                                        : 'text-error'
                                  }`}
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  {getEligibilityStatusLabel(normStatus, language)}
                                </span>
                              );
                            })()}
                          </td>
                          <td className="px-4 py-3.5 tabular-nums text-on-surface dark:text-dark-on-surface">
                            {h.matchedCount}/{h.totalRules}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-on-surface-muted dark:text-dark-on-surface-muted whitespace-nowrap">
                            {h.checkedAt}
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => navigate('eligibility', { schemeId: h.schemeId })}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-secondary dark:text-dark-secondary-text hover:underline"
                            >
                              <ClipboardCheck className="w-3.5 h-3.5" />
                              {t.dashboard.recheck}
                            </button>
                          </td>
                        </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
