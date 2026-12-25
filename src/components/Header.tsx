import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bell,
  Bookmark,
  CheckCheck,
  ChevronDown,
  HelpCircle,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Settings,
  Shield,
  Sun,
  User,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useApp } from '../context/AppContext';
import { Language, RoutePage } from '../types';

interface HeaderProps {
  variant?: 'default' | 'citizen';
}

type PopupKey = 'notifications' | 'settings' | 'help' | 'profile' | null;

export function Header({ variant = 'default' }: HeaderProps) {
  const {
    route,
    navigate,
    theme,
    setTheme,
    toggleTheme,
    themeToast,
    dismissThemeToast,
    language,
    setLanguage,
    t,
    fontScale,
    adjustFontScale,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    savedSchemeIds,
    authSession,
    accessToken,
    logout,
    setChatOpen,
  } = useApp();

  const [openPopup, setOpenPopup] = useState<PopupKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenPopup(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenPopup(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const togglePopup = (key: PopupKey) => {
    setOpenPopup((prev) => (prev === key ? null : key));
  };

  // Clean 6 navigation links in main bar (with Help in utility bar per user preference)
  const navItems: {
    id: string;
    label: string;
    page: RoutePage;
    section?: string;
    tab?: string;
    badge?: number;
    active: boolean;
  }[] = [
    {
      id: 'home',
      label: t.header.navHome,
      page: 'home',
      active: route.page === 'home' && !route.section,
    },
    {
      id: 'all-schemes',
      label: t.header.navAllSchemes,
      page: 'all-schemes',
      active: route.page === 'all-schemes' || route.page === 'scheme-details',
    },
    {
      id: 'finder',
      label: t.header.navEligibilityFinder,
      page: 'finder',
      active:
        route.page === 'finder' ||
        route.page === 'recommendations' ||
        route.page === 'eligibility',
    },
    {
      id: 'categories',
      label: t.header.navCategories,
      page: 'home',
      section: 'categories',
      active: route.page === 'home' && route.section === 'categories',
    },
    {
      id: 'saved',
      label: t.header.navSavedSchemes,
      page: 'dashboard',
      tab: 'saved',
      badge: savedSchemeIds.length > 0 ? savedSchemeIds.length : undefined,
      active: route.page === 'dashboard' && route.tab === 'saved',
    },
    {
      id: 'about',
      label: t.header.navAbout,
      page: 'home',
      section: 'about',
      active: route.page === 'home' && route.section === 'about',
    },
  ];

  const handleNavClick = (page: RoutePage, opts?: { section?: string; tab?: string }) => {
    setMobileOpen(false);
    setOpenPopup(null);
    navigate(page, opts);
  };

  const handleSkipToMain = () => {
    const mainEl = document.getElementById('main-content');
    if (mainEl) {
      mainEl.focus();
      mainEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const localizedNotifications = notifications.map((n) => {
    const tr = t.notifications.find((item) => item.id === n.id);
    return tr ? { ...n, title: tr.title, description: tr.description } : n;
  });

  const isSignedIn = Boolean(accessToken && authSession.role !== 'guest');

  return (
    <div ref={headerRef} className="relative z-40">
      {/* Row 1: Deep Navy Institutional Utility Bar */}
      <div className="bg-[#0B2136] text-[#D9E5EE] text-xs border-b border-white/10">
        <div className="ss-tricolor-hairline h-[2.5px] w-full" aria-hidden="true" />
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8 h-9 flex items-center justify-between gap-4">
          {/* Left: Portal context & Accessibility */}
          <div className="flex items-center gap-4 min-w-0">
            <span className="hidden lg:inline-flex items-center text-[11px] font-medium text-white/90 whitespace-nowrap">
              {t.header.portalContextBadge}
            </span>
            <button
              type="button"
              onClick={handleSkipToMain}
              className="hover:text-white hover:underline transition-colors whitespace-nowrap shrink-0 hidden sm:inline"
            >
              {t.header.skipToMain}
            </button>
            <button
              type="button"
              onClick={() => togglePopup('settings')}
              className="hover:text-white hover:underline transition-colors whitespace-nowrap shrink-0 hidden md:inline"
            >
              {t.header.accessibility}
            </button>
          </div>

          {/* Right: Font Scale, Help, Contact, Notifications & Language */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Font scale */}
            <div
              className="hidden md:flex items-center gap-1 pr-3 border-r border-white/15"
              aria-label={t.header.fontScale}
            >
              <button
                type="button"
                onClick={() => adjustFontScale(-1)}
                className="px-1.5 py-0.5 rounded border border-white/20 hover:bg-white/10 text-white text-[11px] font-medium transition-colors"
                title={t.header.decreaseFont}
                aria-label={t.header.decreaseFont}
              >
                A-
              </button>
              <button
                type="button"
                onClick={() => adjustFontScale(0)}
                className="px-1.5 py-0.5 rounded border border-white/20 hover:bg-white/10 text-white text-[11px] font-semibold transition-colors"
                title={t.header.resetFont}
                aria-label={t.header.resetFont}
              >
                A
              </button>
              <button
                type="button"
                onClick={() => adjustFontScale(1)}
                className="px-1.5 py-0.5 rounded border border-white/20 hover:bg-white/10 text-white text-[11px] font-semibold transition-colors"
                title={t.header.increaseFont}
                aria-label={t.header.increaseFont}
              >
                A+
              </button>
            </div>

            {/* Help & Support in Utility Bar */}
            <div className="relative">
              <button
                type="button"
                onClick={() => togglePopup('help')}
                className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-white/10 text-white/90 hover:text-white transition-colors whitespace-nowrap"
                aria-expanded={openPopup === 'help'}
              >
                <HelpCircle className="w-3.5 h-3.5 text-[#F4A340]" />
                <span>{t.header.helpCentre}</span>
              </button>
              {openPopup === 'help' && (
                <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-dark-surface border border-[#E2E8F0] dark:border-dark-outline rounded-2xl shadow-xl p-4 z-50 space-y-3 text-[#1F2937] dark:text-dark-on-surface">
                  <div className="text-sm font-bold text-[#12365A] dark:text-dark-on-surface">
                    {t.header.citizenSupport}
                  </div>
                  <p className="text-xs text-[#64748B] dark:text-dark-on-surface-muted leading-relaxed">
                    {t.header.helplineLabel}: <strong className="text-[#12365A] dark:text-dark-on-surface">1800-11-XXXX</strong>
                    <br />
                    {t.header.hoursLabel}
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenPopup(null);
                        navigate('home', { section: 'faq' });
                      }}
                      className="px-2.5 py-2 rounded-lg border border-[#E2E8F0] dark:border-dark-outline font-semibold hover:border-[#0F766E] hover:text-[#0F766E] transition-colors"
                    >
                      {t.footer.faq}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenPopup(null);
                        navigate('guidance');
                      }}
                      className="px-2.5 py-2 rounded-lg border border-[#E2E8F0] dark:border-dark-outline font-semibold hover:border-[#0F766E] hover:text-[#0F766E] transition-colors"
                    >
                      {t.header.navGuidance}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenPopup(null);
                      setChatOpen(true);
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-[#0F766E] text-white text-xs font-semibold hover:bg-[#0B5D56] transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    {t.header.askAiAssistant}
                  </button>
                </div>
              )}
            </div>

            {/* Settings popup trigger */}
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => togglePopup('settings')}
                className="p-1.5 rounded hover:bg-white/10 text-white/85 hover:text-white transition-colors"
                aria-label={t.header.displaySettings}
                aria-expanded={openPopup === 'settings'}
              >
                <Settings className="w-3.5 h-3.5" />
              </button>
              {openPopup === 'settings' && (
                <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-dark-surface border border-[#E2E8F0] dark:border-dark-outline rounded-2xl shadow-xl p-4 z-50 space-y-4 text-[#1F2937] dark:text-dark-on-surface">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-dark-on-surface-muted mb-2">
                      {t.header.appearance}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setTheme('light', true)}
                        className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                          theme === 'light'
                            ? 'bg-[#12365A] text-white border-[#12365A]'
                            : 'border-[#E2E8F0] dark:border-dark-outline text-[#1F2937] dark:text-dark-on-surface hover:bg-[#F4F6F8] dark:hover:bg-dark-surface-container'
                        }`}
                      >
                        <Sun className="w-3.5 h-3.5" /> {t.header.light}
                      </button>
                      <button
                        type="button"
                        onClick={() => setTheme('dark', true)}
                        className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                          theme === 'dark'
                            ? 'bg-[#0F766E] text-white border-[#0F766E]'
                            : 'border-[#E2E8F0] dark:border-dark-outline text-[#1F2937] dark:text-dark-on-surface hover:bg-[#F4F6F8] dark:hover:bg-dark-surface-container'
                        }`}
                      >
                        <Moon className="w-3.5 h-3.5" /> {t.header.dark}
                      </button>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-dark-on-surface-muted mb-2">
                      <span>{t.header.fontScale}</span>
                      <span className="tabular-nums text-[#12365A] dark:text-dark-on-surface">{fontScale}%</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => adjustFontScale(-1)}
                        className="px-2 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-dark-outline text-xs font-medium hover:bg-[#F4F6F8] dark:hover:bg-dark-surface-container"
                      >
                        A-
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustFontScale(0)}
                        className="px-2 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-dark-outline text-xs font-medium hover:bg-[#F4F6F8] dark:hover:bg-dark-surface-container"
                      >
                        {t.header.reset}
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustFontScale(1)}
                        className="px-2 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-dark-outline text-xs font-medium hover:bg-[#F4F6F8] dark:hover:bg-dark-surface-container"
                      >
                        A+
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => togglePopup('notifications')}
                className="relative p-1.5 rounded hover:bg-white/10 text-white/85 hover:text-white transition-colors"
                aria-label={t.header.notifications}
                aria-expanded={openPopup === 'notifications'}
              >
                <Bell className="w-3.5 h-3.5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-3.5 px-1 rounded-full bg-[#F4A340] text-[#0B2136] text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>
              {openPopup === 'notifications' && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-dark-surface border border-[#E2E8F0] dark:border-dark-outline rounded-2xl shadow-xl overflow-hidden z-50 text-[#1F2937] dark:text-dark-on-surface">
                  <div className="px-4 py-3 border-b border-[#E2E8F0] dark:border-dark-outline flex items-center justify-between">
                    <span className="font-semibold text-sm text-[#12365A] dark:text-dark-on-surface">
                      {t.header.notifications}
                    </span>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-xs font-semibold text-[#0F766E] dark:text-dark-secondary-text hover:underline inline-flex items-center gap-1"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      {t.header.markAllRead}
                    </button>
                  </div>
                  <div className="divide-y divide-[#E2E8F0] dark:divide-dark-outline max-h-72 overflow-y-auto">
                    {localizedNotifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          setOpenPopup(null);
                          window.location.hash = n.targetRoute;
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-[#F4F6F8] dark:hover:bg-dark-surface-container transition-colors ${
                          !n.read ? 'bg-[#E6F4F2]/60 dark:bg-dark-secondary-container/40' : ''
                        }`}
                      >
                        <div className="text-sm font-semibold text-[#12365A] dark:text-dark-on-surface">
                          {n.title}
                        </div>
                        <div className="text-xs text-[#64748B] dark:text-dark-on-surface-muted mt-0.5">
                          {n.description}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Inline Language selector */}
            <label className="sr-only" htmlFor="utility-lang-select">
              {t.header.selectLanguage}
            </label>
            <select
              id="utility-lang-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="bg-white/10 text-white border border-white/20 rounded-md px-2 py-0.5 text-xs font-medium focus:outline-none focus:border-[#F4A340] cursor-pointer"
            >
              <option value="en" className="text-[#1F2937] bg-white">English</option>
              <option value="hi" className="text-[#1F2937] bg-white">हिंदी</option>
              <option value="mr" className="text-[#1F2937] bg-white">मराठी</option>
            </select>
          </div>
        </div>
      </div>

      {/* Row 2: Crisp White Sticky Main Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-dark-surface/95 backdrop-blur-md border-b border-[#E2E8F0] dark:border-dark-outline shadow-[0_4px_20px_-14px_rgba(18,54,90,0.12)]">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8 h-[72px] flex items-center justify-between gap-4">
          {/* Brand Lockup */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2.5 text-left shrink-0"
          >
            <BrandLogo size={38} />
            <div className="leading-tight whitespace-nowrap">
              <div className="font-extrabold text-[18px] text-[#12365A] dark:text-dark-on-surface tracking-tight">
                Scheme<span className="text-[#0F766E] dark:text-dark-secondary-text">Saathi</span>
              </div>
              <div className="text-[9.5px] font-semibold text-[#64748B] dark:text-dark-on-surface-muted tracking-[0.07em] uppercase">
                {variant === 'citizen' ? t.header.citizenPortalTagline : t.auth.brandTagline}
              </div>
            </div>
          </button>

          {/* Centered Clean 6-Link Desktop Navigation */}
          <nav
            className={`${
              fontScale > 100 ? 'hidden xl:flex' : 'hidden lg:flex'
            } items-center justify-center gap-4 min-[1200px]:gap-6 flex-1 min-w-0`}
            aria-label={t.header.primaryNavAria}
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.page, { section: item.section, tab: item.tab })}
                className={`relative py-2.5 text-[13px] min-[1200px]:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors inline-flex items-center gap-1.5 border-b-2 ${
                  item.active
                    ? 'border-[#0F766E] text-[#0F766E] dark:border-dark-secondary-text dark:text-dark-secondary-text'
                    : 'border-transparent text-[#334155] dark:text-dark-on-surface-muted hover:text-[#12365A] hover:border-[#CBD5E1] dark:hover:text-white dark:hover:border-dark-outline-strong'
                }`}
              >
                <span>{item.label}</span>
                {typeof item.badge === 'number' && (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold bg-[#0F766E] text-white tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Right Action Controls: Cleanly Aligned, Zero Overlap */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Dark Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="w-9 h-9 flex items-center justify-center rounded-lg border border-[#E2E8F0] dark:border-dark-outline text-[#475569] dark:text-dark-on-surface-muted hover:text-[#12365A] dark:hover:text-white hover:bg-[#F4F6F8] dark:hover:bg-dark-surface-container transition-colors shrink-0"
              aria-label={theme === 'dark' ? t.header.toggleThemeLight : t.header.toggleThemeDark}
              title={theme === 'dark' ? t.header.toggleThemeLight : t.header.toggleThemeDark}
            >
              {theme === 'dark' ? (
                <Sun className="w-[17px] h-[17px] text-[#F4A340]" />
              ) : (
                <Moon className="w-[17px] h-[17px]" />
              )}
            </button>

            {isSignedIn ? (
              <div className="relative flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => togglePopup('profile')}
                  className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl border border-[#E2E8F0] dark:border-dark-outline hover:bg-[#F4F6F8] dark:hover:bg-dark-surface-container transition-colors"
                  aria-label={t.header.accountMenu}
                  aria-expanded={openPopup === 'profile'}
                >
                  <span className="w-7 h-7 rounded-lg bg-[#12365A] dark:bg-dark-primary text-white text-xs font-bold flex items-center justify-center leading-none">
                    {authSession.initials}
                  </span>
                  <span className="hidden sm:inline text-xs font-semibold text-[#12365A] dark:text-dark-on-surface max-w-[110px] truncate">
                    {authSession.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#64748B] dark:text-dark-on-surface-muted" />
                </button>
                {openPopup === 'profile' && (
                  <div className="absolute right-0 top-full mt-2 w-60 bg-white dark:bg-dark-surface border border-[#E2E8F0] dark:border-dark-outline rounded-2xl shadow-xl overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-[#E2E8F0] dark:border-dark-outline bg-[#F8FAFC] dark:bg-dark-surface-container">
                      <div className="text-sm font-bold text-[#12365A] dark:text-dark-on-surface truncate">
                        {authSession.name}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-dark-on-surface-muted truncate">
                        {authSession.email || authSession.location}
                      </div>
                    </div>
                    <div className="p-1.5 space-y-0.5 text-sm">
                      <button
                        type="button"
                        onClick={() => handleNavClick('dashboard')}
                        className="w-full text-left px-3 py-2 rounded-xl flex items-center gap-2 text-[#1F2937] dark:text-dark-on-surface hover:bg-[#F4F6F8] dark:hover:bg-dark-surface-container"
                      >
                        <User className="w-4 h-4 text-[#0F766E] dark:text-dark-secondary-text" />
                        {t.header.citizenDashboard}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNavClick('dashboard', { tab: 'saved' })}
                        className="w-full text-left px-3 py-2 rounded-xl flex items-center gap-2 text-[#1F2937] dark:text-dark-on-surface hover:bg-[#F4F6F8] dark:hover:bg-dark-surface-container"
                      >
                        <Bookmark className="w-4 h-4 text-[#138A55] dark:text-dark-success-text" />
                        {t.header.navSavedSchemes} ({savedSchemeIds.length})
                      </button>
                      {authSession.role === 'admin' && (
                        <button
                          type="button"
                          onClick={() => handleNavClick('admin')}
                          className="w-full text-left px-3 py-2 rounded-xl flex items-center gap-2 text-[#1F2937] dark:text-dark-on-surface hover:bg-[#F4F6F8] dark:hover:bg-dark-surface-container"
                        >
                          <Shield className="w-4 h-4 text-[#F4A340]" />
                          {t.header.adminConsole}
                        </button>
                      )}
                      <div className="border-t border-[#E2E8F0] dark:border-dark-outline my-1" />
                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          handleNavClick('auth');
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl flex items-center gap-2 text-error hover:bg-error-container/50 dark:hover:bg-dark-error-container/40"
                      >
                        <LogOut className="w-4 h-4" />
                        {t.header.logout}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => navigate('auth', { tab: 'login' })}
                  className="px-3.5 py-2 rounded-xl text-[13px] font-semibold border border-[#CBD5E1] dark:border-dark-outline-strong text-[#12365A] dark:text-dark-on-surface hover:border-[#0F766E] hover:text-[#0F766E] dark:hover:border-dark-secondary-text whitespace-nowrap transition-colors"
                >
                  {t.header.signIn}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('finder')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[13px] font-bold bg-[#0F766E] hover:bg-[#0B5D56] text-white shadow-[0_6px_16px_-8px_rgba(15,118,110,0.65)] whitespace-nowrap transition-colors"
                >
                  <span>{t.header.getStarted}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className={`${
                fontScale > 100 ? 'xl:hidden' : 'lg:hidden'
              } w-9 h-9 flex items-center justify-center rounded-lg border border-[#E2E8F0] dark:border-dark-outline text-[#12365A] dark:text-dark-on-surface hover:bg-[#F4F6F8] dark:hover:bg-dark-surface-container shrink-0`}
              aria-label={t.header.toggleNav}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Navigation Drawer */}
        {mobileOpen && (
          <div
            className={`${
              fontScale > 100 ? 'xl:hidden' : 'lg:hidden'
            } border-t border-[#E2E8F0] dark:border-dark-outline bg-white dark:bg-dark-surface px-4 py-4 space-y-1.5 shadow-lg`}
          >
            {navItems.map((item) => (
              <button
                key={`mob-${item.id}`}
                type="button"
                onClick={() => handleNavClick(item.page, { section: item.section, tab: item.tab })}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-between transition-colors ${
                  item.active
                    ? 'bg-[#E6F4F2] dark:bg-dark-secondary-container text-[#0F766E] dark:text-dark-secondary-text'
                    : 'text-[#1F2937] dark:text-dark-on-surface hover:bg-[#F4F6F8] dark:hover:bg-dark-surface-container'
                }`}
              >
                <span>{item.label}</span>
                {typeof item.badge === 'number' && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[#0F766E] text-white tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}

            <div className="pt-3 mt-2 border-t border-[#E2E8F0] dark:border-dark-outline grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleNavClick('dashboard')}
                className="px-3 py-2.5 rounded-xl text-xs font-semibold border border-[#E2E8F0] dark:border-dark-outline text-[#12365A] dark:text-dark-on-surface hover:bg-[#F4F6F8]"
              >
                {t.header.citizenDashboard}
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('admin')}
                className="px-3 py-2.5 rounded-xl text-xs font-semibold border border-[#E2E8F0] dark:border-dark-outline text-[#12365A] dark:text-dark-on-surface hover:bg-[#F4F6F8]"
              >
                {t.header.adminConsole}
              </button>
              {isSignedIn ? (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    handleNavClick('auth');
                  }}
                  className="col-span-2 px-3 py-2.5 rounded-xl text-sm font-bold border border-error/30 text-error hover:bg-error-container/40"
                >
                  {t.header.logout}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleNavClick('auth')}
                  className="col-span-2 px-3 py-2.5 rounded-xl text-sm font-bold bg-[#0F766E] text-white hover:bg-[#0B5D56] transition-colors"
                >
                  {t.header.signInRegister}
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Theme Toast */}
      {themeToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#12365A] text-white border border-white/15 shadow-lg text-sm font-medium flex items-center gap-3"
        >
          <span>{themeToast}</span>
          <button
            type="button"
            onClick={dismissThemeToast}
            className="text-white/75 hover:text-white"
            aria-label={t.common.dismiss}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
