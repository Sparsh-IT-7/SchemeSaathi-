import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';
import { Language } from '../types';

type AuthMode = 'login' | 'register' | 'admin-login' | 'forgot' | 'otp';

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPwd?: string;
  otp?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function CivicPortalIllustration() {
  return (
    <svg
      viewBox="0 0 420 210"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-[400px] h-auto"
      aria-hidden="true"
    >
      {/* Subtle architectural backdrop frame */}
      <rect x="8" y="12" width="404" height="186" rx="18" fill="#0B2136" fillOpacity="0.45" stroke="#8FE0CA" strokeOpacity="0.22" />

      {/* Main citizen scheme summary card */}
      <rect x="28" y="30" width="248" height="150" rx="14" fill="#FFFFFF" />
      <rect x="44" y="46" width="84" height="12" rx="6" fill="#DFF4EF" />
      <rect x="52" y="50" width="68" height="4" rx="2" fill="#0F887B" />

      <rect x="44" y="72" width="168" height="11" rx="4" fill="#102B46" />
      <rect x="44" y="90" width="204" height="6" rx="3" fill="#CBD7E2" />
      <rect x="44" y="102" width="156" height="6" rx="3" fill="#CBD7E2" />

      {/* Structured checklist rows */}
      <circle cx="52" cy="126" r="7" fill="#EAF7F4" />
      <path d="M48.5 126L51 128.5L55.5 123.5" stroke="#0F887B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="66" y="123" width="112" height="6" rx="3" fill="#42586E" />

      <circle cx="52" cy="146" r="7" fill="#EAF7F4" />
      <path d="M48.5 146L51 148.5L55.5 143.5" stroke="#0F887B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="66" y="143" width="140" height="6" rx="3" fill="#42586E" />

      <rect x="44" y="160" width="96" height="10" rx="5" fill="#0F887B" />

      {/* Secondary verified portal card */}
      <rect x="256" y="56" width="136" height="110" rx="14" fill="#173E5B" stroke="#8FE0CA" strokeOpacity="0.4" strokeWidth="1.2" />
      <circle cx="324" cy="92" r="20" fill="#0F887B" fillOpacity="0.28" stroke="#8FE0CA" strokeWidth="1.4" />
      <path
        d="M324 80L333.5 83.6V90.8C333.5 96.5 329.5 100.7 324 102.6C318.5 100.7 314.5 96.5 314.5 90.8V83.6L324 80Z"
        fill="#0F887B"
        stroke="#FFFFFF"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M320.2 91.5L322.8 94.1L328.2 88.7" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />

      <rect x="278" y="124" width="92" height="7" rx="3.5" fill="#FFFFFF" fillOpacity="0.92" />
      <rect x="288" y="138" width="72" height="5" rx="2.5" fill="#8FE0CA" fillOpacity="0.65" />
      <rect x="296" y="150" width="56" height="5" rx="2.5" fill="#CBD7E2" fillOpacity="0.45" />
    </svg>
  );
}

export function AuthPage() {
  const {
    route,
    navigate,
    language,
    setLanguage,
    theme,
    toggleTheme,
    loginWithPassword,
    registerCitizen,
    verifyOtpChallenge,
    resendOtpChallenge,
    requestPasswordReset,
    logout,
    t,
  } = useApp();

  const [mode, setMode] = useState<AuthMode>(() => {
    if (route.tab === 'register') return 'register';
    if (route.tab === 'admin') return 'admin-login';
    return 'login';
  });
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const [challengeId, setChallengeId] = useState('');
  const [otpPurpose, setOtpPurpose] = useState<'signup' | 'login'>('login');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpExpiresLeft, setOtpExpiresLeft] = useState(0);
  const [resendCooldownLeft, setResendCooldownLeft] = useState(0);
  const [lastCredentialMode, setLastCredentialMode] = useState<'login' | 'register' | 'admin-login'>('login');

  useEffect(() => {
    if (route.tab === 'register') setMode('register');
    else if (route.tab === 'admin') setMode('admin-login');
    else if (route.tab === 'login') setMode('login');
  }, [route.tab]);

  useEffect(() => {
    if (mode !== 'otp') return;
    const timer = window.setInterval(() => {
      setOtpExpiresLeft((prev) => (prev > 0 ? prev - 1 : 0));
      setResendCooldownLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode]);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setFeedback(null);
    setFieldErrors({});
  };

  const enterOtpStep = (params: {
    challengeId: string;
    purpose: 'signup' | 'login';
    maskedEmail?: string;
    expiresInSeconds?: number;
    resendCooldownSeconds?: number;
    message?: string;
  }) => {
    setChallengeId(params.challengeId);
    setOtpPurpose(params.purpose);
    setMaskedEmail(params.maskedEmail || email.trim());
    setOtpCode('');
    setFieldErrors({});
    setOtpExpiresLeft(params.expiresInSeconds ?? 300);
    setResendCooldownLeft(params.resendCooldownSeconds ?? 30);
    setMode('otp');
    if (params.message) {
      setFeedback({ type: 'success', text: params.message });
    } else {
      setFeedback(null);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    const nextErrors: FieldErrors = {};

    if (!cleanEmail || !EMAIL_PATTERN.test(cleanEmail)) {
      nextErrors.email = t.auth.errValidEmail;
    }
    if (!password) {
      nextErrors.password = t.auth.errPasswordRequired;
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setFeedback({ type: 'error', text: t.auth.errEmailPwd });
      return;
    }

    setLastCredentialMode(mode === 'admin-login' ? 'admin-login' : 'login');
    setFieldErrors({});
    setSubmitting(true);
    setFeedback(null);
    const res = await loginWithPassword(cleanEmail, password);
    setSubmitting(false);

    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error || t.auth.errEmailPwd });
      return;
    }

    if (res.otpRequired && res.challengeId) {
      enterOtpStep({
        challengeId: res.challengeId,
        purpose: 'login',
        maskedEmail: res.maskedEmail,
        expiresInSeconds: res.expiresInSeconds,
        resendCooldownSeconds: res.resendCooldownSeconds,
        message: res.message,
      });
      return;
    }

    navigate(res.role === 'admin' ? 'admin' : 'dashboard');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const nextErrors: FieldErrors = {};

    if (!cleanName || cleanName.length < 2) {
      nextErrors.name = t.auth.errNameRequired;
    }
    if (!cleanEmail || !EMAIL_PATTERN.test(cleanEmail)) {
      nextErrors.email = t.auth.errValidEmail;
    }
    if (password.length < 6) {
      nextErrors.password = t.auth.errPasswordMin;
    }
    if (password !== confirmPwd) {
      nextErrors.confirmPwd = t.auth.errPwdMismatch;
    } else if (!confirmPwd) {
      nextErrors.confirmPwd = t.auth.reenterPlaceholder;
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      const multipleMissing = !cleanName && !cleanEmail && !password;
      setFeedback({
        type: 'error',
        text: multipleMissing
          ? t.auth.errRegisterFields
          : nextErrors.name || nextErrors.email || nextErrors.password || nextErrors.confirmPwd || t.auth.errRegisterFields,
      });
      return;
    }

    setLastCredentialMode('register');
    setFieldErrors({});
    setSubmitting(true);
    setFeedback(null);
    const res = await registerCitizen(cleanName, cleanEmail, password);
    setSubmitting(false);

    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error || t.auth.errRegisterFields });
      return;
    }

    if (res.otpRequired && res.challengeId) {
      enterOtpStep({
        challengeId: res.challengeId,
        purpose: 'signup',
        maskedEmail: res.maskedEmail,
        expiresInSeconds: res.expiresInSeconds,
        resendCooldownSeconds: res.resendCooldownSeconds,
        message: res.message,
      });
      return;
    }

    if (res.emailConfirmationRequired) {
      setFeedback({
        type: 'success',
        text: res.message || t.auth.portalSubtitle,
      });
      setMode('login');
      return;
    }
    navigate('finder');
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = otpCode.replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setFieldErrors({ otp: t.auth.errOtpLength });
      setFeedback({ type: 'error', text: t.auth.errOtpLength });
      return;
    }
    setFieldErrors({});
    setSubmitting(true);
    setFeedback(null);
    const res = await verifyOtpChallenge({
      challengeId,
      email: email.trim(),
      otp: cleaned,
      purpose: otpPurpose,
    });
    setSubmitting(false);

    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error || t.auth.errOtpVerifyInvalid });
      return;
    }

    if (res.emailConfirmationRequired || res.requiresManualSignIn) {
      setFeedback({
        type: 'success',
        text: res.message || t.auth.otpSentSuccess,
      });
      setOtpCode('');
      setChallengeId('');
      setMode('login');
      return;
    }

    if (otpPurpose === 'signup') {
      navigate('finder');
    } else {
      navigate(res.role === 'admin' ? 'admin' : 'dashboard');
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldownLeft > 0 || resending || !challengeId) return;
    setResending(true);
    setFeedback(null);
    const res = await resendOtpChallenge({
      challengeId,
      email: email.trim(),
      purpose: otpPurpose,
    });
    setResending(false);

    if (!res.ok) {
      if (typeof res.retryAfterSeconds === 'number' && res.retryAfterSeconds > 0) {
        setResendCooldownLeft(res.retryAfterSeconds);
      }
      setFeedback({ type: 'error', text: res.error || t.auth.errResendOtp });
      return;
    }

    setOtpCode('');
    setFieldErrors({});
    setOtpExpiresLeft(res.expiresInSeconds ?? 300);
    setResendCooldownLeft(res.resendCooldownSeconds ?? 30);
    setFeedback({
      type: 'success',
      text: res.message || `${t.auth.otpResentPrefix} ${maskedEmail || email.trim()}.`,
    });
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !EMAIL_PATTERN.test(cleanEmail)) {
      setFieldErrors({ email: t.auth.errValidEmail });
      setFeedback({ type: 'error', text: t.auth.errForgotEmail });
      return;
    }
    setFieldErrors({});
    setSubmitting(true);
    setFeedback(null);
    const res = await requestPasswordReset(cleanEmail);
    setSubmitting(false);
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error || t.auth.errForgotEmail });
      return;
    }
    setFeedback({
      type: 'success',
      text: res.message || t.auth.resetSubtitle,
    });
  };

  const inputBaseClass = (hasError?: string) =>
    `w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-sm bg-[#F9FBFC] dark:bg-dark-surface-container text-[#182A3B] dark:text-dark-on-surface placeholder:text-[#8495A5] dark:placeholder:text-dark-on-surface-muted transition-all duration-150 focus:outline-none focus:bg-white dark:focus:bg-dark-surface ${
      hasError
        ? 'border-[#B42318] focus:ring-2 focus:ring-[#B42318]/20'
        : 'border-[#D5E0E8] dark:border-dark-outline-strong hover:border-[#9EB5C4] focus:border-[#0F887B] focus:ring-2 focus:ring-[#0F887B]/20'
    }`;

  const passwordInputClass = (hasError?: string) =>
    `w-full pl-10 pr-11 py-2.5 rounded-xl border text-sm bg-[#F9FBFC] dark:bg-dark-surface-container text-[#182A3B] dark:text-dark-on-surface placeholder:text-[#8495A5] dark:placeholder:text-dark-on-surface-muted transition-all duration-150 focus:outline-none focus:bg-white dark:focus:bg-dark-surface ${
      hasError
        ? 'border-[#B42318] focus:ring-2 focus:ring-[#B42318]/20'
        : 'border-[#D5E0E8] dark:border-dark-outline-strong hover:border-[#9EB5C4] focus:border-[#0F887B] focus:ring-2 focus:ring-[#0F887B]/20'
    }`;

  const cardHeading =
    mode === 'register'
      ? t.auth.cardRegisterTitle
      : mode === 'admin-login'
        ? t.auth.adminTitle
        : mode === 'forgot'
          ? t.auth.resetTitle
          : mode === 'otp'
            ? t.auth.otpTitle
            : t.auth.cardLoginTitle;

  const cardSubtitle =
    mode === 'register'
      ? t.auth.cardRegisterSubtitle
      : mode === 'admin-login'
        ? t.auth.adminSubtitle
        : mode === 'forgot'
          ? t.auth.resetSubtitle
          : mode === 'otp'
            ? `${t.auth.otpSubtitlePrefix} ${maskedEmail}`
            : t.auth.portalSubtitle;

  return (
    <div className="min-h-screen bg-[#F6F8FA] dark:bg-dark-surface-subtle flex flex-col">
      {/* Top Utility Navigation Bar */}
      <header className="bg-[#0B2136] text-white border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8 h-12 flex items-center justify-between gap-4 text-xs">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="inline-flex items-center gap-1.5 text-[#D9E5EE] hover:text-[#8FE0CA] transition-colors font-medium whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.auth.backToHome}</span>
          </button>

          <div className="flex items-center gap-3 shrink-0">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              aria-label={t.header.selectLanguage}
              className="bg-white/10 hover:bg-white/15 text-white border border-white/20 rounded-md px-2.5 py-1 text-xs cursor-pointer transition-colors"
            >
              <option value="en" className="text-on-surface bg-surface">English</option>
              <option value="hi" className="text-on-surface bg-surface">हिंदी</option>
              <option value="mr" className="text-on-surface bg-surface">मराठी</option>
            </select>
            <button
              type="button"
              onClick={toggleTheme}
              className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 transition-colors"
              aria-label={theme === 'dark' ? t.header.toggleThemeLight : t.header.toggleThemeDark}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-[#8FE0CA]" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Split-Screen Main Area */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* Desktop Left Panel: Branding, Illustration & Value Summary */}
        <section
          aria-label={t.auth.portalOverviewAria}
          className="hidden lg:flex lg:col-span-6 relative overflow-hidden bg-gradient-to-br from-[#102B46] via-[#153D59] to-[#0C6D69] text-white px-10 xl:px-16 py-12 flex-col justify-between"
        >
          {/* Subtle architectural circle rings */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-28 -top-36 w-[460px] h-[460px] rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 -bottom-32 w-[360px] h-[360px] rounded-full bg-[#8FE0CA]/10 blur-2xl"
          />

          <div className="relative z-10 max-w-xl space-y-7">
            {/* Brand Lockup */}
            <div className="flex items-center gap-3.5">
              <BrandLogo size={46} className="shrink-0 shadow-md" />
              <div>
                <div className="text-xl font-extrabold tracking-tight text-white leading-tight">
                  SchemeSaathi
                </div>
                <div className="text-xs text-[#A9E4D7] font-medium tracking-wide mt-0.5">
                  {t.auth.brandTagline}
                </div>
              </div>
            </div>

            {/* Welcome Heading & Description */}
            <div className="space-y-3">
              <h1 className="text-3xl xl:text-4xl font-extrabold tracking-tight text-white leading-tight text-balance">
                {t.auth.welcomeHeading}
              </h1>
              <p className="text-sm xl:text-base text-[#D1E2E9] leading-relaxed max-w-lg">
                {t.auth.welcomeDescription}
              </p>
            </div>

            {/* Custom Civic Vector Illustration */}
            <div className="pt-1">
              <CivicPortalIllustration />
            </div>

            {/* Key Value Highlights */}
            <ul className="space-y-3.5 pt-1">
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-md bg-[#0F887B]/35 border border-[#8FE0CA]/35 text-[#8FE0CA] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                </span>
                <div>
                  <div className="text-sm font-semibold text-white">{t.auth.highlight1Title}</div>
                  <div className="text-xs text-[#C4D7E2] leading-relaxed">{t.auth.highlight1Desc}</div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-md bg-[#0F887B]/35 border border-[#8FE0CA]/35 text-[#8FE0CA] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                </span>
                <div>
                  <div className="text-sm font-semibold text-white">{t.auth.highlight2Title}</div>
                  <div className="text-xs text-[#C4D7E2] leading-relaxed">{t.auth.highlight2Desc}</div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-md bg-[#0F887B]/35 border border-[#8FE0CA]/35 text-[#8FE0CA] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                </span>
                <div>
                  <div className="text-sm font-semibold text-white">{t.auth.highlight3Title}</div>
                  <div className="text-xs text-[#C4D7E2] leading-relaxed">{t.auth.highlight3Desc}</div>
                </div>
              </li>
            </ul>
          </div>

          <div className="relative z-10 pt-8 mt-8 border-t border-white/15 flex items-center justify-between text-xs text-[#B9CEDB]">
            <span>{t.auth.footerPortalTitle}</span>
            <span>{t.footer.copyright}</span>
          </div>
        </section>

        {/* Right Panel: Clean Authentication Card (Single Column on Mobile) */}
        <section className="lg:col-span-6 flex flex-col items-center justify-center px-4 sm:px-8 py-8 lg:py-12">
          {/* Compact Mobile Brand Banner */}
          <div className="lg:hidden flex flex-col items-center text-center mb-5 max-w-[440px]">
            <div className="inline-flex items-center gap-2.5 mb-2">
              <BrandLogo size={40} className="shrink-0" />
              <div className="text-left">
                <div className="text-lg font-extrabold tracking-tight text-[#102B46] dark:text-white leading-none">
                  SchemeSaathi
                </div>
                <div className="text-[11px] font-medium text-[#0F887B] dark:text-[#8FE0CA] mt-1">
                  {t.auth.brandTagline}
                </div>
              </div>
            </div>
            <h1 className="text-xl font-bold text-[#102B46] dark:text-white text-balance">
              {t.auth.welcomeHeading}
            </h1>
          </div>

          <div className="w-full max-w-[460px] bg-white dark:bg-dark-surface border border-[#E4EAF0] dark:border-dark-outline rounded-2xl shadow-[0_18px_50px_rgba(16,43,70,0.08)] dark:shadow-xl p-6 sm:p-8 space-y-5">
            {/* Card Header */}
            <div className="space-y-1">
              {mode === 'admin-login' && (
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#102B46] dark:text-[#8FE0CA] mb-1">
                  <ShieldCheck className="w-4 h-4 text-[#0F887B] dark:text-[#8FE0CA]" />
                  <span>{t.auth.registryBadge}</span>
                </div>
              )}
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#102B46] dark:text-dark-on-surface">
                {cardHeading}
              </h2>
              <p className="text-xs sm:text-sm text-[#647487] dark:text-dark-on-surface-muted leading-relaxed">
                {cardSubtitle}
              </p>
            </div>

            {/* Login & Sign Up Tabs */}
            {(mode === 'login' || mode === 'register') && (
              <div
                role="tablist"
                aria-label={t.auth.authModeAria}
                className="grid grid-cols-2 p-1 rounded-xl bg-[#EEF3F6] dark:bg-dark-surface-container border border-[#E4EAF0] dark:border-dark-outline"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  onClick={() => switchMode('login')}
                  className={`py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
                    mode === 'login'
                      ? 'bg-white dark:bg-dark-surface text-[#102B46] dark:text-white shadow-xs'
                      : 'text-[#5A6D7E] dark:text-dark-on-surface-muted hover:text-[#102B46] dark:hover:text-white'
                  }`}
                >
                  {t.auth.signIn}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  onClick={() => switchMode('register')}
                  className={`py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
                    mode === 'register'
                      ? 'bg-white dark:bg-dark-surface text-[#102B46] dark:text-white shadow-xs'
                      : 'text-[#5A6D7E] dark:text-dark-on-surface-muted hover:text-[#102B46] dark:hover:text-white'
                  }`}
                >
                  {t.auth.register}
                </button>
              </div>
            )}

            {/* Alert / Status Banner */}
            {feedback && (
              <div
                role="alert"
                className={`p-3.5 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 ${
                  feedback.type === 'error'
                    ? 'bg-error-container dark:bg-dark-error-container border-error/35 text-on-error-container dark:text-dark-on-error-container'
                    : 'bg-[#EAF7F4] dark:bg-dark-success-container border-[#0F887B]/35 text-[#0B5D54] dark:text-dark-on-success-container'
                }`}
              >
                {feedback.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            {/* Citizen Login & Admin Login Form */}
            {(mode === 'login' || mode === 'admin-login') && (
              <form onSubmit={(e) => void handleLogin(e)} noValidate className="space-y-4">
                <div>
                  <label htmlFor="auth-email" className="block text-xs font-semibold text-[#233B50] dark:text-dark-on-surface mb-1.5">
                    {t.auth.emailLabel}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#738496] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'auth-email-err' : undefined}
                      placeholder={t.auth.emailPlaceholder}
                      className={inputBaseClass(fieldErrors.email)}
                    />
                  </div>
                  {fieldErrors.email && (
                    <p id="auth-email-err" className="text-xs text-[#B42318] dark:text-red-400 mt-1.5">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="auth-pwd" className="block text-xs font-semibold text-[#233B50] dark:text-dark-on-surface">
                      {t.auth.passwordLabel}
                    </label>
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-xs font-semibold text-[#0F887B] dark:text-[#8FE0CA] hover:text-[#0B746A] hover:underline"
                    >
                      {t.auth.forgotPassword}
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#738496] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-pwd"
                      type={showPwd ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
                      }}
                      aria-invalid={Boolean(fieldErrors.password)}
                      aria-describedby={fieldErrors.password ? 'auth-pwd-err' : undefined}
                      placeholder={t.auth.passwordPlaceholder}
                      className={passwordInputClass(fieldErrors.password)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd((p) => !p)}
                      aria-label={showPwd ? t.auth.hidePassword : t.auth.showPassword}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#647487] hover:text-[#102B46] dark:hover:text-white transition-colors"
                    >
                      {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p id="auth-pwd-err" className="text-xs text-[#B42318] dark:text-red-400 mt-1.5">
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className={`w-full py-3 px-4 rounded-xl text-white text-sm font-semibold transition-all duration-150 disabled:opacity-55 inline-flex items-center justify-center gap-2 ${
                    mode === 'admin-login'
                      ? 'bg-[#102B46] hover:bg-[#173E5B] shadow-[0_8px_20px_rgba(16,43,70,0.22)] hover:-translate-y-0.5'
                      : 'bg-[#0F887B] hover:bg-[#0B746A] shadow-[0_8px_20px_rgba(15,136,123,0.22)] hover:-translate-y-0.5'
                  }`}
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{mode === 'admin-login' ? t.auth.adminLoginBtn : t.auth.signInBtn}</span>
                  {!submitting && <ArrowRight className="w-4 h-4" />}
                </button>
              </form>
            )}

            {/* Sign Up Form */}
            {mode === 'register' && (
              <form onSubmit={(e) => void handleRegister(e)} noValidate className="space-y-3.5">
                <div>
                  <label htmlFor="reg-name" className="block text-xs font-semibold text-[#233B50] dark:text-dark-on-surface mb-1.5">
                    {t.auth.fullNameLabel}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#738496] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      aria-invalid={Boolean(fieldErrors.name)}
                      aria-describedby={fieldErrors.name ? 'reg-name-err' : undefined}
                      placeholder={t.auth.fullNamePlaceholder}
                      className={inputBaseClass(fieldErrors.name)}
                    />
                  </div>
                  {fieldErrors.name && (
                    <p id="reg-name-err" className="text-xs text-[#B42318] dark:text-red-400 mt-1">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-email" className="block text-xs font-semibold text-[#233B50] dark:text-dark-on-surface mb-1.5">
                    {t.auth.emailLabel}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#738496] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'reg-email-err' : undefined}
                      placeholder={t.auth.emailPlaceholder}
                      className={inputBaseClass(fieldErrors.email)}
                    />
                  </div>
                  {fieldErrors.email && (
                    <p id="reg-email-err" className="text-xs text-[#B42318] dark:text-red-400 mt-1">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-pwd" className="block text-xs font-semibold text-[#233B50] dark:text-dark-on-surface mb-1.5">
                    {t.auth.createPasswordLabel}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#738496] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-pwd"
                      type={showPwd ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
                      }}
                      aria-invalid={Boolean(fieldErrors.password)}
                      aria-describedby={fieldErrors.password ? 'reg-pwd-err' : undefined}
                      placeholder={t.auth.minCharsPlaceholder}
                      className={passwordInputClass(fieldErrors.password)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd((p) => !p)}
                      aria-label={showPwd ? t.auth.hidePassword : t.auth.showPassword}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#647487] hover:text-[#102B46] dark:hover:text-white transition-colors"
                    >
                      {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p id="reg-pwd-err" className="text-xs text-[#B42318] dark:text-red-400 mt-1">
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-confirm" className="block text-xs font-semibold text-[#233B50] dark:text-dark-on-surface mb-1.5">
                    {t.auth.confirmPasswordLabel}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#738496] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-confirm"
                      type={showConfirmPwd ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPwd}
                      onChange={(e) => {
                        setConfirmPwd(e.target.value);
                        if (fieldErrors.confirmPwd) setFieldErrors((prev) => ({ ...prev, confirmPwd: undefined }));
                      }}
                      aria-invalid={Boolean(fieldErrors.confirmPwd)}
                      aria-describedby={fieldErrors.confirmPwd ? 'reg-confirm-err' : undefined}
                      placeholder={t.auth.reenterPlaceholder}
                      className={passwordInputClass(fieldErrors.confirmPwd)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPwd((p) => !p)}
                      aria-label={showConfirmPwd ? t.auth.hidePassword : t.auth.showPassword}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#647487] hover:text-[#102B46] dark:hover:text-white transition-colors"
                    >
                      {showConfirmPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {fieldErrors.confirmPwd && (
                    <p id="reg-confirm-err" className="text-xs text-[#B42318] dark:text-red-400 mt-1">
                      {fieldErrors.confirmPwd}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-4 rounded-xl bg-[#0F887B] hover:bg-[#0B746A] text-white text-sm font-semibold shadow-[0_8px_20px_rgba(15,136,123,0.22)] hover:-translate-y-0.5 transition-all duration-150 disabled:opacity-55 inline-flex items-center justify-center gap-2 mt-1"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{t.auth.createAccountBtn}</span>
                  {!submitting && <ArrowRight className="w-4 h-4" />}
                </button>
              </form>
            )}

            {/* Email OTP Verification Form */}
            {mode === 'otp' && (
              <form onSubmit={(e) => void handleVerifyOtp(e)} noValidate className="space-y-4">
                <div className="p-3.5 rounded-xl bg-[#F4F8FA] dark:bg-dark-surface-container border border-[#DCE6ED] dark:border-dark-outline flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-[#405368] dark:text-dark-on-surface-muted">
                    <Clock className="w-4 h-4 text-[#0F887B] dark:text-[#8FE0CA] shrink-0" />
                    {otpExpiresLeft > 0 ? (
                      <span className="tabular-nums">
                        {t.auth.otpExpiresIn}{' '}
                        <strong className="text-[#102B46] dark:text-white">{formatCountdown(otpExpiresLeft)}</strong>
                      </span>
                    ) : (
                      <span className="text-[#B42318] font-semibold">{t.auth.otpExpiredNotice}</span>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="auth-otp-input" className="block text-xs font-semibold text-[#233B50] dark:text-dark-on-surface mb-1.5">
                    {t.auth.otpInputLabel}
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-[#738496] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-otp-input"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => {
                        setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                        if (fieldErrors.otp) setFieldErrors((prev) => ({ ...prev, otp: undefined }));
                      }}
                      placeholder={t.auth.otpInputPlaceholder}
                      className="w-full pl-10 pr-10 py-3 rounded-xl border border-[#D5E0E8] dark:border-dark-outline-strong bg-[#F9FBFC] dark:bg-dark-surface-container text-base font-mono tracking-[0.35em] placeholder:font-sans placeholder:text-sm placeholder:tracking-normal text-center text-[#102B46] dark:text-dark-on-surface focus:outline-none focus:bg-white focus:border-[#0F887B] focus:ring-2 focus:ring-[#0F887B]/20"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || otpCode.length !== 6 || otpExpiresLeft <= 0}
                  className="w-full py-3 px-4 rounded-xl bg-[#0F887B] hover:bg-[#0B746A] text-white text-sm font-semibold shadow-[0_8px_20px_rgba(15,136,123,0.22)] transition-all duration-150 disabled:opacity-55 inline-flex items-center justify-center gap-2"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{t.auth.verifyOtpBtn}</span>
                </button>

                <div className="flex items-center justify-between gap-2 text-xs pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMode(lastCredentialMode);
                      setOtpCode('');
                      setChallengeId('');
                      setFeedback(null);
                      setFieldErrors({});
                    }}
                    className="font-semibold text-[#5A6D7E] dark:text-dark-on-surface-muted hover:text-[#102B46] dark:hover:text-white"
                  >
                    {t.auth.changeDetailsBtn}
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleResendOtp()}
                    disabled={resendCooldownLeft > 0 || resending}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#0F887B] dark:text-[#8FE0CA] hover:underline disabled:opacity-50 disabled:no-underline tabular-nums"
                  >
                    {resending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                    <span>
                      {resendCooldownLeft > 0
                        ? `${t.auth.resendWaitPrefix} ${resendCooldownLeft}s`
                        : t.auth.resendOtpBtn}
                    </span>
                  </button>
                </div>
              </form>
            )}

            {/* Forgot Password Form */}
            {mode === 'forgot' && (
              <form onSubmit={(e) => void handleForgot(e)} noValidate className="space-y-4">
                <div>
                  <label htmlFor="forgot-email" className="block text-xs font-semibold text-[#233B50] dark:text-dark-on-surface mb-1.5">
                    {t.auth.emailLabel}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#738496] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="forgot-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'forgot-email-err' : undefined}
                      placeholder={t.auth.emailPlaceholder}
                      className={inputBaseClass(fieldErrors.email)}
                    />
                  </div>
                  {fieldErrors.email && (
                    <p id="forgot-email-err" className="text-xs text-[#B42318] dark:text-red-400 mt-1.5">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-4 rounded-xl bg-[#0F887B] hover:bg-[#0B746A] text-white text-sm font-semibold shadow-[0_8px_20px_rgba(15,136,123,0.22)] transition-all duration-150 disabled:opacity-55 inline-flex items-center justify-center gap-2"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{t.auth.sendResetBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="w-full py-1.5 text-xs font-semibold text-[#0F887B] dark:text-[#8FE0CA] hover:underline"
                >
                  {t.auth.backToSignIn}
                </button>
              </form>
            )}

            {/* Footer: Separate Admin Login Entry Point & Continue as Guest */}
            <div className="pt-4 border-t border-[#E4EAF0] dark:border-dark-outline flex flex-wrap items-center justify-between gap-3 text-xs">
              {mode === 'admin-login' ? (
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0F887B] dark:text-[#8FE0CA] hover:underline transition-colors whitespace-nowrap"
                >
                  <span>{t.auth.adminBackCitizen}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => switchMode('admin-login')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D5E0E8] dark:border-dark-outline-strong bg-[#F9FBFC] dark:bg-dark-surface-container font-semibold text-[#102B46] dark:text-dark-on-surface hover:border-[#0F887B] hover:text-[#0F887B] dark:hover:text-[#8FE0CA] transition-colors whitespace-nowrap"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0F887B] dark:text-[#8FE0CA] shrink-0" />
                  <span>{t.auth.adminLoginBtn}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('home');
                }}
                className="font-semibold text-[#5A6D7E] dark:text-dark-on-surface-muted hover:text-[#102B46] dark:hover:text-white transition-colors whitespace-nowrap"
              >
                {t.auth.continueGuest}
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
