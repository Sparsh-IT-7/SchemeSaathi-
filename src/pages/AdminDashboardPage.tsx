import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Database,
  Download,
  Edit3,
  LayoutDashboard,
  Moon,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';
import { SCHEME_CATEGORIES } from '../data/schemes';
import { translateValue } from '../i18n/translations';
import { Language, Scheme, SchemeCategory } from '../types';

type AdminTab = 'dashboard' | 'manage' | 'add' | 'rules' | 'verify' | 'analytics';

const WEEKLY_DATA = [
  { day: 'Mon', count: 310 },
  { day: 'Tue', count: 420 },
  { day: 'Wed', count: 385 },
  { day: 'Thu', count: 510 },
  { day: 'Fri', count: 495 },
  { day: 'Sat', count: 290 },
  { day: 'Sun', count: 245 },
];

export function AdminDashboardPage() {
  const {
    schemes,
    datasetMeta,
    supabaseConnected,
    supabaseAuthReachable,
    supabaseTableExists,
    supabaseProjectRef,
    supabaseSchemesCount,
    supabaseVerifiedCount,
    supabaseErrorCode,
    supabaseNotice,
    dataSource,
    refreshSupabaseStatus,
    addScheme,
    updateSchemeLinks,
    importSchemesCsv,
    toggleSchemeActive,
    toggleSchemeVerified,
    deleteScheme,
    authSession,
    language,
    setLanguage,
    theme,
    toggleTheme,
    navigate,
    t,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<SchemeCategory>('Education & Scholarships');
  const [newDept, setNewDept] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newAppUrl, setNewAppUrl] = useState('');
  const [formMsg, setFormMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [importing, setImporting] = useState(false);
  const [editingScheme, setEditingScheme] = useState<Scheme | null>(null);
  const [editOfficialUrl, setEditOfficialUrl] = useState('');
  const [editAppUrl, setEditAppUrl] = useState('');
  const [editGuidelineUrl, setEditGuidelineUrl] = useState('');
  const [editVerification, setEditVerification] = useState<'Verified' | 'Pending'>('Pending');
  const [savingEdit, setSavingEdit] = useState(false);
  const [refreshingHealth, setRefreshingHealth] = useState(false);
  const csvInputRef = useRef<HTMLInputElement>(null);

  const stats = useMemo(() => {
    const active = schemes.filter((s) => s.active).length;
    const useSupabaseMetrics = dataSource === 'supabase' && (supabaseSchemesCount ?? 0) > 0;
    const total = useSupabaseMetrics
      ? supabaseSchemesCount!
      : datasetMeta?.importedCount ?? schemes.length;
    const verified = useSupabaseMetrics
      ? supabaseVerifiedCount ?? datasetMeta?.verifiedOfficialCount ?? schemes.filter((s) => s.verificationStatus === 'Verified').length
      : datasetMeta?.verifiedOfficialCount ?? datasetMeta?.withOfficialUrlCount ?? schemes.filter((s) => s.verificationStatus === 'Verified').length;
    const withOfficialUrl =
      datasetMeta?.verifiedOfficialCount ??
      datasetMeta?.withOfficialUrlCount ??
      schemes.filter((s) => Boolean(s.officialUrl)).length;
    const withAppUrl =
      datasetMeta?.verifiedApplicationCount ??
      datasetMeta?.withApplyUrlCount ??
      schemes.filter((s) => Boolean(s.applicationUrl)).length;
    const manualReview =
      datasetMeta?.manualReviewCount ??
      schemes.filter(
        (s) => s.officialUrlStatus === 'NEEDS_MANUAL_REVIEW' || s.applicationUrlStatus === 'NEEDS_MANUAL_REVIEW',
      ).length;
    const pending = Math.max(0, total - verified);
    return { total, active, pending, verified, withOfficialUrl, withAppUrl, manualReview };
  }, [schemes, datasetMeta, dataSource, supabaseSchemesCount, supabaseVerifiedCount]);

  const openEditUrls = (s: Scheme) => {
    setEditingScheme(s);
    setEditOfficialUrl(s.officialUrl || '');
    setEditAppUrl(s.applicationUrl || '');
    setEditGuidelineUrl(s.guidelineUrl || '');
    setEditVerification(s.verificationStatus);
  };

  const handleSaveUrls = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingScheme) return;
    setSavingEdit(true);
    const result = await updateSchemeLinks(editingScheme.id, {
      officialUrl: editOfficialUrl.trim() || null,
      applicationUrl: editAppUrl.trim() || null,
      guidelineUrl: editGuidelineUrl.trim() || null,
      verificationStatus: editVerification,
    });
    setSavingEdit(false);
    if (!result.ok) {
      setFormMsg({ type: 'err', text: result.error || t.admin.errUpdateUrls });
      return;
    }
    setEditingScheme(null);
    setFormMsg({
      type: 'ok',
      text: `${t.admin.okUpdatedUrlsPrefix} ${editingScheme.shortName} ${t.admin.okUpdatedUrlsSuffix}`.trim(),
    });
    window.setTimeout(() => setFormMsg(null), 4000);
  };

  const handleRefreshHealth = async () => {
    setRefreshingHealth(true);
    await refreshSupabaseStatus();
    setRefreshingHealth(false);
  };

  const categoryCounts = useMemo(() => {
    const metaCounts = datasetMeta?.facets?.categoryCounts;
    return SCHEME_CATEGORIES.map((cat) => ({
      name: translateValue(t.enums.categories, cat.name),
      count:
        metaCounts && typeof metaCounts[cat.name] === 'number'
          ? metaCounts[cat.name]
          : schemes.filter((s) => s.category === cat.name).length,
    }));
  }, [schemes, datasetMeta, t.enums.categories]);

  const maxCatCount = Math.max(1, ...categoryCounts.map((c) => c.count));
  const maxWeekly = Math.max(...WEEKLY_DATA.map((d) => d.count));

  const handleAddScheme = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newUrl.trim()) {
      setFormMsg({ type: 'err', text: t.admin.errMissingFields });
      return;
    }
    const normalizedOfficial = newUrl.trim().startsWith('http') ? newUrl.trim() : `https://${newUrl.trim()}`;
    const normalizedApp = newAppUrl.trim()
      ? newAppUrl.trim().startsWith('http')
        ? newAppUrl.trim()
        : `https://${newAppUrl.trim()}`
      : undefined;
    const result = await addScheme({
      name: newName.trim(),
      category: newCategory,
      department: newDept.trim() || undefined,
      officialPortalUrl: normalizedOfficial,
      officialUrl: normalizedOfficial,
      applicationUrl: normalizedApp,
    });
    if (!result.ok) {
      setFormMsg({ type: 'err', text: result.error || t.admin.errMissingFields });
      return;
    }
    setNewName('');
    setNewDept('');
    setNewUrl('');
    setNewAppUrl('');
    setShowAddForm(false);
    setFormMsg({ type: 'ok', text: t.admin.okSchemeAdded });
    window.setTimeout(() => setFormMsg(null), 3500);
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImporting(true);
    const result = await importSchemesCsv(file);
    setImporting(false);
    if (!result.ok) {
      setFormMsg({ type: 'err', text: result.error || t.admin.errMissingFields });
      return;
    }
    const importedCount = result.imported ?? 0;
    const failedCount = result.failed ?? 0;
    const okMsg =
      language === 'hi'
        ? `${importedCount} योजना(एँ) आयात की गईं${failedCount ? ` (${failedCount} छोड़ी गईं)` : ''}।`
        : language === 'mr'
          ? `${importedCount} योजना आयात केल्या गेल्या${failedCount ? ` (${failedCount} वगळल्या)` : ''}.`
          : `Imported ${importedCount} scheme(s)${failedCount ? ` (${failedCount} skipped)` : ''}.`;
    setFormMsg({ type: 'ok', text: okMsg });
    window.setTimeout(() => setFormMsg(null), 4500);
  };

  const navBtn = (active: boolean) =>
    `w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors text-left ${
      active
        ? 'bg-primary text-white font-semibold'
        : 'text-on-surface-muted dark:text-dark-on-surface-muted hover:bg-surface-subtle dark:hover:bg-dark-surface-container hover:text-primary dark:hover:text-dark-on-surface'
    }`;

  return (
    <div className="min-h-screen bg-surface-subtle dark:bg-dark-surface-subtle flex flex-col">
      {/* Dedicated Deep Navy Admin Header */}
      <header className="bg-navy-deep text-white sticky top-0 z-40 shadow-xs">
        <div className="ss-tricolor-hairline h-[3px] w-full" aria-hidden="true" />
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo size={36} />
            <div className="min-w-0">
              <div className="font-bold text-base sm:text-lg leading-tight truncate">
                {t.admin.title}
              </div>
              <div className="text-[11px] text-white/75 truncate">
                {t.admin.subtitle}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              aria-label={t.header.selectLanguage}
              className="bg-white/10 text-white border border-white/20 rounded-md px-2 py-1.5 text-xs cursor-pointer"
            >
              <option value="en" className="text-on-surface bg-surface">English</option>
              <option value="hi" className="text-on-surface bg-surface">हिंदी</option>
              <option value="mr" className="text-on-surface bg-surface">मराठी</option>
            </select>
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
              aria-label={theme === 'dark' ? t.header.toggleThemeLight : t.header.toggleThemeDark}
            >
              {theme === 'dark' ? <Sun className="w-4.5 h-4.5 text-accent" /> : <Moon className="w-4.5 h-4.5" />}
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-secondary hover:bg-teal-hover text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.admin.viewCitizenPortal}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Admin Sidebar */}
        <aside className="lg:col-span-3 xl:col-span-2 bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-3 shadow-xs space-y-1">
          <button type="button" onClick={() => setTab('dashboard')} className={navBtn(tab === 'dashboard')}>
            <LayoutDashboard className="w-4 h-4 shrink-0" />
            <span>{t.admin.navDashboard}</span>
          </button>
          <button type="button" onClick={() => setTab('manage')} className={navBtn(tab === 'manage')}>
            <Database className="w-4 h-4 shrink-0" />
            <span>{t.admin.navManage}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('manage');
              setShowAddForm(true);
            }}
            className={navBtn(tab === 'add')}
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{t.admin.navAdd}</span>
          </button>
          <button type="button" onClick={() => setTab('rules')} className={navBtn(tab === 'rules')}>
            <ClipboardList className="w-4 h-4 shrink-0" />
            <span>{t.admin.navRules}</span>
          </button>
          <button type="button" onClick={() => setTab('verify')} className={navBtn(tab === 'verify')}>
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{t.admin.navVerify}</span>
          </button>
          <button type="button" onClick={() => setTab('analytics')} className={navBtn(tab === 'analytics')}>
            <BarChart3 className="w-4 h-4 shrink-0" />
            <span>{t.admin.navAnalytics}</span>
          </button>
        </aside>

        {/* Main Admin Content */}
        <main className="lg:col-span-9 xl:col-span-10 space-y-6">
          {authSession.role !== 'admin' && (
            <div className="p-4 rounded-xl bg-warning-container dark:bg-dark-warning-container border border-warning/35 text-on-warning-container dark:text-dark-on-warning-container text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span>{t.admin.adminRequiredBanner}</span>
              <button
                type="button"
                onClick={() => navigate('auth', { tab: 'admin' })}
                className="px-3.5 py-2 rounded-lg bg-primary text-white text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-government-blue transition-colors"
              >
                {t.admin.signInAsAdmin}
              </button>
            </div>
          )}

          {formMsg && (
            <div
              role="status"
              className={`p-3.5 rounded-xl border text-sm font-medium flex items-center justify-between gap-2 ${
                formMsg.type === 'err'
                  ? 'bg-error-container dark:bg-dark-error-container border-error/35 text-on-error-container dark:text-dark-on-error-container'
                  : 'bg-success-container dark:bg-dark-success-container border-success/35 text-on-success-container dark:text-dark-on-success-container'
              }`}
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {formMsg.text}
              </span>
              <button type="button" onClick={() => setFormMsg(null)} aria-label={t.common.dismiss}>
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Live Supabase Connection Card */}
          <section className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-4 sm:p-5 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Database className="w-4 h-4 text-secondary dark:text-dark-secondary-text" />
                  <h2 className="text-sm font-bold text-primary dark:text-dark-on-surface">
                    {t.admin.supabaseCardTitle}
                  </h2>
                  <span aria-hidden="true" className="text-outline-strong">·</span>
                  <span className="font-mono text-on-surface-muted dark:text-dark-on-surface-muted">
                    {supabaseProjectRef || t.admin.notConfigured}
                  </span>
                  <span aria-hidden="true" className="text-outline-strong">·</span>
                  <span
                    className={`font-semibold ${
                      supabaseConnected
                        ? 'text-success dark:text-dark-success-text'
                        : 'text-warning dark:text-accent'
                    }`}
                  >
                    {supabaseConnected ? t.admin.connectedReady : supabaseErrorCode || t.admin.setupRequired}
                  </span>
                </div>
                <p className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted">
                  {t.admin.authApiLabel}: <strong>{supabaseAuthReachable ? t.admin.reachable : t.admin.unavailable}</strong> · {t.admin.tableLabel}{' '}
                  <span className="font-mono">public.schemes</span>:{' '}
                  <strong>{supabaseTableExists ? t.admin.exists : t.admin.notCreatedYet}</strong> · {t.admin.activeReadSource}:{' '}
                  <strong className="font-mono">{dataSource}</strong>
                  {supabaseNotice ? ` — ${supabaseNotice}` : ''}
                </p>
              </div>
              <button
                type="button"
                disabled={refreshingHealth}
                onClick={() => void handleRefreshHealth()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-outline-strong dark:border-dark-outline-strong text-xs font-semibold text-primary dark:text-dark-on-surface hover:border-secondary shrink-0 disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshingHealth ? 'animate-spin' : ''}`} />
                {t.admin.recheckBtn}
              </button>
            </div>
          </section>

          {/* 5 Real KPI Stats */}
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
            <div className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-4 shadow-xs">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
                {t.admin.kpiTotal}
              </div>
              <div className="text-2xl font-extrabold text-primary dark:text-dark-on-surface mt-1 tabular-nums">
                {stats.total.toLocaleString()}
              </div>
            </div>
            <div className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-4 shadow-xs">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
                {t.admin.verifiedUrlsKpi}
              </div>
              <div className="text-2xl font-extrabold text-success dark:text-dark-success-text mt-1 tabular-nums">
                {stats.verified.toLocaleString()}
              </div>
            </div>
            <div className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-4 shadow-xs">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
                {t.admin.kpiPending}
              </div>
              <div className="text-2xl font-extrabold text-warning dark:text-accent mt-1 tabular-nums">
                {stats.pending.toLocaleString()}
              </div>
              {stats.manualReview > 0 && (
                <div className="text-[10px] text-on-surface-muted dark:text-dark-on-surface-muted mt-0.5 tabular-nums">
                  {stats.manualReview} {t.admin.manualReviewSuffix}
                </div>
              )}
            </div>
            <div className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-4 shadow-xs">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
                {t.admin.officialUrlsVerifiedKpi}
              </div>
              <div className="text-2xl font-extrabold text-secondary dark:text-dark-secondary-text mt-1 tabular-nums">
                {stats.withOfficialUrl.toLocaleString()}
              </div>
            </div>
            <div className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-4 shadow-xs col-span-2 md:col-span-1">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
                {t.admin.applyPortalsVerifiedKpi}
              </div>
              <div className="text-2xl font-extrabold text-primary dark:text-dark-on-surface mt-1 tabular-nums">
                {stats.withAppUrl.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Charts Row */}
          {(tab === 'dashboard' || tab === 'analytics') && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <section className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-5 shadow-xs">
                <h2 className="text-base font-bold text-primary dark:text-dark-on-surface mb-4">
                  {t.admin.schemesByCategory}
                </h2>
                <div className="space-y-3">
                  {categoryCounts.map((c) => {
                    const pct = Math.max(4, Math.round((c.count / maxCatCount) * 100));
                    return (
                      <div key={c.name} className="space-y-1">
                        <div className="flex items-center justify-between text-xs gap-2">
                          <span className="font-medium text-on-surface dark:text-dark-on-surface truncate">{c.name}</span>
                          <span className="font-bold text-primary dark:text-dark-secondary-text tabular-nums shrink-0">
                            {c.count}
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-surface-subtle dark:bg-dark-surface-container rounded-full overflow-hidden">
                          <div
                            className="h-full bg-secondary dark:bg-dark-secondary-text rounded-full transition-all"
                            style={{ width: c.count === 0 ? '2%' : `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-5 shadow-xs flex flex-col">
                <h2 className="text-base font-bold text-primary dark:text-dark-on-surface mb-4">
                  {t.admin.weeklyActivity}
                </h2>
                <div className="flex-1 flex items-end justify-between gap-2.5 pt-6 min-h-[210px]">
                  {WEEKLY_DATA.map((d) => {
                    const hPct = Math.round((d.count / maxWeekly) * 100);
                    return (
                      <div key={d.day} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                        <span className="text-[11px] font-semibold text-on-surface-muted dark:text-dark-on-surface-muted tabular-nums">
                          {d.count}
                        </span>
                        <div className="w-full bg-surface-subtle dark:bg-dark-surface-container rounded-t-md h-36 flex items-end overflow-hidden">
                          <div
                            className="w-full bg-primary dark:bg-dark-primary hover:bg-secondary transition-colors rounded-t-md"
                            style={{ height: `${hPct}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-on-surface dark:text-dark-on-surface">
                          {translateValue(t.enums.days, d.day)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {/* Eligibility Rules Quick View */}
          {tab === 'rules' && (
            <section className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-5 shadow-xs">
              <h2 className="text-base font-bold text-primary dark:text-dark-on-surface mb-3">
                {t.admin.ruleMatrixTitle}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {schemes.map((s) => (
                  <div
                    key={s.id}
                    className="p-3.5 rounded-xl bg-surface-subtle dark:bg-dark-surface-container border border-outline dark:border-dark-outline"
                  >
                    <div className="font-bold text-primary dark:text-dark-on-surface text-sm">{s.shortName}</div>
                    <div className="text-on-surface-muted dark:text-dark-on-surface-muted mt-1 tabular-nums">
                      {t.finder.ageLabel}: {s.ageMin}–{s.ageMax} · {t.admin.colState}: {translateValue(t.enums.states, s.state)} · {t.finder.incomeCategoryLabel}: {s.incomeFilter} · {t.finder.highestEduLabel}: {s.educationFilter}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Manage Government Schemes Table */}
          <section className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-outline dark:border-dark-outline flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-primary dark:text-dark-on-surface">
                  {tab === 'verify' ? t.admin.verifyQueueTitle : t.admin.manageSchemesTitle}
                </h2>
                <p className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted">
                  {t.admin.syncNote}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <input
                  ref={csvInputRef}
                  type="file"
                  accept=".csv,.json,text/csv,application/json"
                  onChange={(e) => void handleCsvUpload(e)}
                  className="hidden"
                />
                <a
                  href="/api/admin/schemes/csv-template"
                  download="schemesaathi_schemes_template.csv"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-outline-strong dark:border-dark-outline-strong text-primary dark:text-dark-on-surface text-xs font-semibold hover:border-secondary whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  {t.admin.csvTemplate}
                </a>
                <button
                  type="button"
                  disabled={importing}
                  onClick={() => csvInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-secondary text-secondary dark:text-dark-secondary-text text-xs font-semibold hover:bg-secondary-container/40 whitespace-nowrap disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {importing ? t.admin.importing : t.admin.importCsv}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-secondary hover:bg-teal-hover text-white text-xs font-semibold whitespace-nowrap transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  {showAddForm ? t.admin.closeForm : t.admin.addScheme}
                </button>
              </div>
            </div>

            {/* Inline Add Scheme Form */}
            {showAddForm && (
              <form
                onSubmit={(e) => void handleAddScheme(e)}
                className="p-5 bg-surface-subtle dark:bg-dark-surface-container border-b border-outline dark:border-dark-outline grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
              >
                <div>
                  <label className="block text-xs font-semibold text-on-surface dark:text-dark-on-surface mb-1">
                    {t.admin.schemeNameLabel}
                  </label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="PM Surya Ghar Muft Bijli"
                    className="w-full px-3 py-2 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface dark:bg-dark-surface text-sm text-on-surface dark:text-dark-on-surface"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface dark:text-dark-on-surface mb-1">
                    {t.admin.categoryLabel}
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as SchemeCategory)}
                    className="w-full px-3 py-2 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface dark:bg-dark-surface text-sm text-on-surface dark:text-dark-on-surface"
                  >
                    {SCHEME_CATEGORIES.map((c) => (
                      <option key={c.name} value={c.name}>
                        {translateValue(t.enums.categories, c.name)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface dark:text-dark-on-surface mb-1">
                    {t.admin.officialUrlInputLabel}
                  </label>
                  <input
                    type="text"
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    placeholder="https://pmsuryaghar.gov.in"
                    className="w-full px-3 py-2 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface dark:bg-dark-surface text-sm text-on-surface dark:text-dark-on-surface"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface dark:text-dark-on-surface mb-1">
                    {t.admin.appUrlInputLabel} ({t.common.optional})
                  </label>
                  <input
                    type="text"
                    value={newAppUrl}
                    onChange={(e) => setNewAppUrl(e.target.value)}
                    placeholder={t.admin.appUrlPlaceholder}
                    className="w-full px-3 py-2 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface dark:bg-dark-surface text-sm text-on-surface dark:text-dark-on-surface"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 rounded-lg bg-success text-white text-sm font-semibold hover:opacity-95"
                  >
                    {t.admin.saveBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-3 py-2 rounded-lg border border-outline-strong dark:border-dark-outline-strong text-sm text-on-surface dark:text-dark-on-surface"
                  >
                    {t.admin.cancelBtn}
                  </button>
                </div>
              </form>
            )}

            {/* Inline Edit Official / Application URLs Form */}
            {editingScheme && (
              <form
                onSubmit={(e) => void handleSaveUrls(e)}
                className="p-5 bg-secondary-container/30 dark:bg-dark-secondary-container/25 border-b border-outline dark:border-dark-outline space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-bold text-primary dark:text-dark-on-surface">
                    {t.admin.editUrlsTitle} <span className="font-semibold">{editingScheme.shortName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingScheme(null)}
                    aria-label={t.admin.closeEditorAria}
                    className="text-on-surface-muted hover:text-primary"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
                  <div>
                    <label className="block text-xs font-semibold mb-1">{t.admin.officialUrlInputLabel}</label>
                    <input
                      type="text"
                      value={editOfficialUrl}
                      onChange={(e) => setEditOfficialUrl(e.target.value)}
                      placeholder={t.admin.officialUrlPlaceholder}
                      className="w-full px-3 py-2 rounded-lg border border-outline-strong bg-surface dark:bg-dark-surface text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">{t.admin.appUrlInputLabel}</label>
                    <input
                      type="text"
                      value={editAppUrl}
                      onChange={(e) => setEditAppUrl(e.target.value)}
                      placeholder={t.admin.appUrlPortalPlaceholder}
                      className="w-full px-3 py-2 rounded-lg border border-outline-strong bg-surface dark:bg-dark-surface text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">{t.admin.guidelineUrlLabel}</label>
                    <input
                      type="text"
                      value={editGuidelineUrl}
                      onChange={(e) => setEditGuidelineUrl(e.target.value)}
                      placeholder="https://.../guideline.pdf"
                      className="w-full px-3 py-2 rounded-lg border border-outline-strong bg-surface dark:bg-dark-surface text-xs"
                    />
                  </div>
                  <div className="flex gap-2 items-end">
                    <div className="flex-1">
                      <label className="block text-xs font-semibold mb-1">{t.admin.statusLabel}</label>
                      <select
                        value={editVerification}
                        onChange={(e) => setEditVerification(e.target.value as 'Verified' | 'Pending')}
                        className="w-full px-3 py-2 rounded-lg border border-outline-strong bg-surface dark:bg-dark-surface text-xs"
                      >
                        <option value="Pending">{t.enums.verification.Pending}</option>
                        <option value="Verified">{t.enums.verification.Verified}</option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      disabled={savingEdit}
                      className="px-4 py-2 rounded-lg bg-secondary hover:bg-teal-hover text-white text-xs font-semibold disabled:opacity-50"
                    >
                      {savingEdit ? t.admin.saving : t.admin.saveBtn}
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-subtle dark:bg-dark-surface-container border-b border-outline dark:border-dark-outline text-xs uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
                  <tr>
                    <th className="px-5 py-3 font-semibold">{t.admin.colName}</th>
                    <th className="px-5 py-3 font-semibold">{t.admin.colCategory}</th>
                    <th className="px-5 py-3 font-semibold">{t.admin.colState}</th>
                    <th className="px-5 py-3 font-semibold">{t.admin.colVerification}</th>
                    <th className="px-5 py-3 font-semibold">{t.admin.colStatus}</th>
                    <th className="px-5 py-3 font-semibold text-right">{t.admin.colActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline dark:divide-dark-outline">
                  {(tab === 'verify'
                    ? [...schemes].sort((a) => (a.verificationStatus === 'Pending' ? -1 : 1))
                    : schemes
                  ).map((s) => (
                    <tr key={s.id} className="hover:bg-surface-subtle/50 dark:hover:bg-dark-surface-container/40">
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-primary dark:text-dark-on-surface">{s.shortName}</div>
                        <div className="text-[11px] font-mono text-on-surface-muted dark:text-dark-on-surface-muted">
                          {s.officialUrl ? s.officialDomain : s.officialUrlStatus || t.admin.officialUrlPendingMeta}
                          {s.applicationUrl
                            ? ` · ${t.admin.applyPortalVerifiedMeta}`
                            : s.applicationUrlStatus && s.applicationUrlStatus !== 'PENDING_RESEARCH'
                              ? ` · ${t.admin.applyStatusPrefix} ${s.applicationUrlStatus}`
                              : ''}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-on-surface-muted dark:text-dark-on-surface-muted">
                        {translateValue(t.enums.categories, s.category)}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-on-surface dark:text-dark-on-surface whitespace-nowrap">
                        {translateValue(t.enums.states, s.state)}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => toggleSchemeVerified(s.id)}
                          className={`text-xs font-semibold px-2.5 py-1 rounded-lg border transition-colors ${
                            s.verificationStatus === 'Verified'
                              ? 'bg-success-container dark:bg-dark-success-container text-on-success-container dark:text-dark-on-success-container border-success/30'
                              : 'bg-warning-container dark:bg-dark-warning-container text-on-warning-container dark:text-dark-on-warning-container border-warning/30'
                          }`}
                        >
                          {translateValue(t.enums.verification, s.verificationStatus)}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => toggleSchemeActive(s.id)}
                          className={`text-xs font-semibold px-2.5 py-1 rounded-lg border transition-colors ${
                            s.active
                              ? 'bg-secondary-container dark:bg-dark-secondary-container text-primary dark:text-dark-on-secondary-container border-secondary/30'
                              : 'bg-surface-container dark:bg-dark-surface-container text-on-surface-muted dark:text-dark-on-surface-muted border-outline dark:border-dark-outline'
                          }`}
                        >
                          {s.active ? t.common.active : t.common.inactive}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditUrls(s)}
                            aria-label={`${t.admin.editUrlsForAria} ${s.shortName}`}
                            className="p-1.5 rounded-lg text-secondary hover:bg-secondary-container/50 transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteScheme(s.id)}
                            aria-label={`${t.common.delete} ${s.shortName}`}
                            className="p-1.5 rounded-lg text-error hover:bg-error-container/50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
