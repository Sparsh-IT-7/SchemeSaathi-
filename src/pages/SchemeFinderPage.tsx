import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  ChevronRight,
  GraduationCap,
  ShieldCheck,
  User,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BENEFICIARY_GROUPS,
  INDIAN_STATES,
  OCCUPATION_OPTIONS,
  SCHEME_CATEGORIES,
  SOCIAL_CATEGORIES,
} from '../data/schemes';
import { BeneficiaryGroup, CitizenProfile, SchemeCategory, SocialCategory } from '../types';
import { translateValue } from '../i18n/translations';

export function SchemeFinderPage() {
  const { profile, updateProfile, navigate, t } = useApp();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<CitizenProfile>({ ...profile });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const STEPS = [
    { id: 1, title: t.finder.stepPersonal, icon: User },
    { id: 2, title: t.finder.stepProfessional, icon: Briefcase },
    { id: 3, title: t.finder.stepFinancial, icon: Wallet },
    { id: 4, title: t.finder.stepEducation, icon: GraduationCap },
  ];

  const updateField = <K extends keyof CitizenProfile>(key: K, value: CitizenProfile[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrorMsg(null);
  };

  const toggleCategoryInterest = (cat: SchemeCategory) => {
    setForm((prev) => {
      const exists = prev.interestedCategories.includes(cat);
      return {
        ...prev,
        interestedCategories: exists
          ? prev.interestedCategories.filter((c) => c !== cat)
          : [...prev.interestedCategories, cat],
      };
    });
  };

  const toggleGroupInterest = (group: BeneficiaryGroup) => {
    setForm((prev) => {
      const current = prev.interestedGroups || [];
      const exists = current.includes(group);
      return {
        ...prev,
        interestedGroups: exists ? current.filter((g) => g !== group) : [...current, group],
      };
    });
  };

  const validateStep = (targetStep: number): boolean => {
    if (targetStep === 1) {
      if (!form.name.trim()) {
        setErrorMsg(t.finder.errName);
        return false;
      }
      if (form.age === null || Number.isNaN(form.age) || form.age < 1 || form.age > 120) {
        setErrorMsg(t.finder.errAge);
        return false;
      }
      if (!form.state) {
        setErrorMsg(t.finder.errState);
        return false;
      }
      if (!form.district.trim()) {
        setErrorMsg(t.finder.errDistrict);
        return false;
      }
    }
    if (targetStep === 2 && !form.occupation) {
      setErrorMsg(t.finder.errOccupation);
      return false;
    }
    if (targetStep === 3) {
      if (form.annualIncome === null || Number.isNaN(form.annualIncome) || form.annualIncome < 0) {
        setErrorMsg(t.finder.errIncome);
        return false;
      }
      if (!form.incomeCategory) {
        setErrorMsg(t.finder.errIncomeCategory);
        return false;
      }
    }
    if (targetStep === 4 && !form.highestEducation) {
      setErrorMsg(t.finder.errEducation);
      return false;
    }
    setErrorMsg(null);
    return true;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(4, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(4)) return;
    updateProfile(form);
    navigate('recommendations');
  };

  const progressPct = (step / STEPS.length) * 100;
  const CurrentStepIcon = STEPS[step - 1].icon;

  return (
    <main id="main-content" tabIndex={-1} className="bg-surface-subtle dark:bg-dark-surface-subtle min-h-[calc(100vh-140px)] focus:outline-none">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-8 lg:py-12">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-on-surface-muted dark:text-dark-on-surface-muted mb-7" aria-label={t.common.breadcrumb}>
          <button type="button" onClick={() => navigate('home')} className="hover:text-primary dark:hover:text-dark-secondary-text">
            {t.common.home}
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-primary dark:text-dark-on-surface">{t.finder.breadcrumb}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Rail: Intro + Stepper + Privacy Note */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            <div>
              <div className="text-[11px] font-bold tracking-[0.11em] uppercase text-secondary dark:text-dark-secondary-text mb-2.5">
                {t.finder.breadcrumb}
              </div>
              <h1 className="text-3xl sm:text-[2.15rem] font-extrabold text-primary dark:text-dark-on-surface leading-[1.15] tracking-tight text-balance">
                {t.finder.title}
              </h1>
              <p className="text-sm text-on-surface-muted dark:text-dark-on-surface-muted mt-3 leading-relaxed">
                {t.finder.subtitle}
              </p>
            </div>

            {/* Vertical Stepper */}
            <div className="space-y-2">
              {STEPS.map((st) => {
                const completed = st.id < step;
                const current = st.id === step;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      if (st.id < step || validateStep(step)) {
                        setStep(st.id);
                        setErrorMsg(null);
                      }
                    }}
                    className={`w-full flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-left transition-colors border ${
                      current
                        ? 'bg-surface dark:bg-dark-surface border-outline-strong dark:border-dark-outline-strong shadow-xs'
                        : 'hover:bg-surface/70 dark:hover:bg-dark-surface-container/60 border-transparent'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold transition-colors tabular-nums ${
                        completed
                          ? 'bg-success text-white'
                          : current
                            ? 'bg-primary text-white'
                            : 'bg-surface-container dark:bg-dark-surface-container border border-outline dark:border-dark-outline text-on-surface-muted dark:text-dark-on-surface-muted'
                      }`}
                    >
                      {completed ? <Check className="w-4 h-4" /> : st.id}
                    </span>
                    <span
                      className={`text-sm leading-tight ${
                        current
                          ? 'font-bold text-primary dark:text-dark-on-surface'
                          : completed
                            ? 'font-semibold text-success dark:text-dark-success-text'
                            : 'font-medium text-on-surface-muted dark:text-dark-on-surface-muted'
                      }`}
                    >
                      {st.title}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Privacy Note */}
            <div className="p-4 rounded-xl bg-success-container/65 dark:bg-dark-success-container/45 border border-success/25 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-success dark:text-dark-success-text shrink-0 mt-0.5" />
              <p className="text-xs text-on-success-container dark:text-dark-on-surface-muted leading-relaxed">
                {t.finder.saveAccountConsent}
              </p>
            </div>
          </aside>

          {/* Right Form Container */}
          <div className="lg:col-span-8">
            {errorMsg && (
              <div
                role="alert"
                className="mb-5 p-4 rounded-xl bg-error-container dark:bg-dark-error-container border border-error/40 text-on-error-container dark:text-dark-on-error-container text-sm flex items-center gap-2.5"
              >
                <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-2xl p-6 sm:p-8 shadow-xs space-y-6"
            >
              {/* Progress Bar */}
              <div className="space-y-2.5 pb-5 border-b border-outline dark:border-dark-outline">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.09em]">
                  <span className="text-on-surface-muted dark:text-dark-on-surface-muted">{t.finder.breadcrumb}</span>
                  <span className="tabular-nums text-primary dark:text-dark-on-surface">
                    {t.finder.stepOf} {step} / {STEPS.length}
                  </span>
                </div>
                <div className="w-full h-2 bg-surface-subtle dark:bg-dark-surface-container rounded-full overflow-hidden">
                  <div
                    className="h-full bg-secondary dark:bg-dark-secondary-text rounded-full transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <div className="w-11 h-11 rounded-xl bg-primary-container dark:bg-dark-primary-container text-primary dark:text-dark-on-primary-container flex items-center justify-center">
                <CurrentStepIcon className="w-5 h-5" />
              </div>

              {/* Step 1: Personal */}
              {step === 1 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-primary dark:text-dark-on-surface tracking-tight">
                      {t.finder.personalHeading}
                    </h2>
                    <p className="text-sm text-on-surface-muted dark:text-dark-on-surface-muted mt-1">
                      {t.finder.personalSub}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="pf-name" className="block text-sm font-medium text-on-surface dark:text-dark-on-surface mb-1.5">
                        {t.finder.fullName} <span className="text-error">*</span>
                      </label>
                      <input
                        id="pf-name"
                        type="text"
                        value={form.name}
                        onChange={(e) => updateField('name', e.target.value)}
                        placeholder={t.finder.fullNamePlaceholder}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface-subtle dark:bg-dark-surface-container text-sm text-on-surface dark:text-dark-on-surface"
                      />
                    </div>

                    <div>
                      <label htmlFor="pf-age" className="block text-sm font-medium text-on-surface dark:text-dark-on-surface mb-1.5">
                        {t.finder.ageLabel} <span className="text-error">*</span>
                      </label>
                      <input
                        id="pf-age"
                        type="number"
                        min={1}
                        max={120}
                        value={form.age ?? ''}
                        onChange={(e) => updateField('age', e.target.value === '' ? null : Number(e.target.value))}
                        placeholder={t.finder.agePlaceholder}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface-subtle dark:bg-dark-surface-container text-sm text-on-surface dark:text-dark-on-surface tabular-nums"
                      />
                    </div>

                    <div>
                      <label htmlFor="pf-gender" className="block text-sm font-medium text-on-surface dark:text-dark-on-surface mb-1.5">
                        {t.finder.genderLabel}
                      </label>
                      <select
                        id="pf-gender"
                        value={form.gender}
                        onChange={(e) => updateField('gender', e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface-subtle dark:bg-dark-surface-container text-sm text-on-surface dark:text-dark-on-surface"
                      >
                        {(['Male', 'Female', 'Other', 'Prefer not to say'] as const).map((g) => (
                          <option key={g} value={g}>{translateValue(t.enums.genders, g)}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="pf-state" className="block text-sm font-medium text-on-surface dark:text-dark-on-surface mb-1.5">
                        {t.finder.stateLabel} <span className="text-error">*</span>
                      </label>
                      <select
                        id="pf-state"
                        value={form.state}
                        onChange={(e) => updateField('state', e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface-subtle dark:bg-dark-surface-container text-sm text-on-surface dark:text-dark-on-surface"
                      >
                        <option value="">{t.finder.selectState}</option>
                        {INDIAN_STATES.map((st) => (
                          <option key={st} value={st}>{translateValue(t.enums.states, st)}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="pf-district" className="block text-sm font-medium text-on-surface dark:text-dark-on-surface mb-1.5">
                        {t.finder.districtLabel} <span className="text-error">*</span>
                      </label>
                      <input
                        id="pf-district"
                        type="text"
                        value={form.district}
                        onChange={(e) => updateField('district', e.target.value)}
                        placeholder={t.finder.districtPlaceholder}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface-subtle dark:bg-dark-surface-container text-sm text-on-surface dark:text-dark-on-surface"
                      />
                    </div>

                    <div>
                      <span className="block text-sm font-medium text-on-surface dark:text-dark-on-surface mb-1.5">
                        {t.finder.areaTypeLabel}
                      </span>
                      <div className="grid grid-cols-2 gap-3">
                        {(['Urban', 'Rural'] as const).map((area) => (
                          <label
                            key={area}
                            className={`cursor-pointer flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg border text-sm font-medium transition-colors ${
                              form.areaType === area
                                ? 'bg-secondary-container dark:bg-dark-secondary-container border-secondary text-primary dark:text-dark-on-secondary-container'
                                : 'border-outline-strong dark:border-dark-outline-strong text-on-surface dark:text-dark-on-surface'
                            }`}
                          >
                            <input
                              type="radio"
                              name="areaType"
                              value={area}
                              checked={form.areaType === area}
                              onChange={() => updateField('areaType', area)}
                              className="sr-only"
                            />
                            <span>{t.enums.areaTypes[area]}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="pf-social-cat" className="block text-sm font-medium text-on-surface dark:text-dark-on-surface mb-1.5">
                        {t.finder.socialCategoryLabel}
                      </label>
                      <select
                        id="pf-social-cat"
                        value={form.socialCategory || 'Prefer not to say'}
                        onChange={(e) => updateField('socialCategory', e.target.value as SocialCategory)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface-subtle dark:bg-dark-surface-container text-sm text-on-surface dark:text-dark-on-surface"
                      >
                        {SOCIAL_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>{t.enums.socialCategories[cat]}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border border-outline dark:border-dark-outline bg-surface-subtle dark:bg-dark-surface-container space-y-3">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(form.hasDisability)}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setForm((prev) => ({
                            ...prev,
                            hasDisability: checked,
                            disabilityPercentage: checked ? prev.disabilityPercentage : null,
                          }));
                        }}
                        className="mt-1 accent-secondary"
                      />
                      <div>
                        <span className="text-sm font-semibold text-primary dark:text-dark-on-surface block">
                          {t.finder.pwdLabel}
                        </span>
                        <span className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted">
                          {t.finder.pwdHint}
                        </span>
                      </div>
                    </label>

                    {form.hasDisability && (
                      <div className="max-w-xs pl-7">
                        <label htmlFor="pf-disability-pct" className="block text-xs font-medium text-on-surface dark:text-dark-on-surface mb-1">
                          {t.finder.disabilityPctLabel}
                        </label>
                        <input
                          id="pf-disability-pct"
                          type="number"
                          min={0}
                          max={100}
                          value={form.disabilityPercentage ?? ''}
                          onChange={(e) =>
                            updateField(
                              'disabilityPercentage',
                              e.target.value === '' ? null : Math.min(100, Math.max(0, Number(e.target.value))),
                            )
                          }
                          placeholder={t.finder.disabilityPctPlaceholder}
                          className="w-full px-3 py-2 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface dark:bg-dark-surface text-sm text-on-surface dark:text-dark-on-surface tabular-nums"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Step 2: Professional */}
              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-xl font-bold text-primary dark:text-dark-on-surface">{t.finder.professionalHeading}</h2>
                    <p className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted mt-0.5">
                      {t.finder.professionalSub}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {OCCUPATION_OPTIONS.map((occ) => {
                      const selected = form.occupation === occ;
                      return (
                        <label
                          key={occ}
                          className={`cursor-pointer flex items-center justify-between p-4 rounded-xl border transition-colors ${
                            selected
                              ? 'bg-secondary-container dark:bg-dark-secondary-container border-secondary dark:border-dark-secondary-text text-primary dark:text-dark-on-secondary-container font-semibold'
                              : 'border-outline-strong dark:border-dark-outline-strong hover:bg-surface-subtle dark:hover:bg-dark-surface-container text-on-surface dark:text-dark-on-surface'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              name="occupation"
                              value={occ}
                              checked={selected}
                              onChange={() => updateField('occupation', occ)}
                              className="accent-secondary"
                            />
                            <span className="text-sm">{translateValue(t.enums.occupations, occ)}</span>
                          </div>
                          {selected && <Check className="w-4 h-4 text-secondary dark:text-dark-secondary-text" />}
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 3: Financial */}
              {step === 3 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-xl font-bold text-primary dark:text-dark-on-surface">{t.finder.financialHeading}</h2>
                    <p className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted mt-0.5">
                      {t.finder.financialSub}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="pf-income" className="block text-sm font-medium text-on-surface dark:text-dark-on-surface mb-1.5">
                        {t.finder.annualIncomeLabel} <span className="text-error">*</span>
                      </label>
                      <input
                        id="pf-income"
                        type="number"
                        min={0}
                        step={5000}
                        value={form.annualIncome ?? ''}
                        onChange={(e) =>
                          updateField('annualIncome', e.target.value === '' ? null : Number(e.target.value))
                        }
                        placeholder={t.finder.annualIncomePlaceholder}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface-subtle dark:bg-dark-surface-container text-sm text-on-surface dark:text-dark-on-surface tabular-nums"
                      />
                    </div>

                    <div>
                      <label htmlFor="pf-income-cat" className="block text-sm font-medium text-on-surface dark:text-dark-on-surface mb-1.5">
                        {t.finder.incomeCategoryLabel} <span className="text-error">*</span>
                      </label>
                      <select
                        id="pf-income-cat"
                        value={form.incomeCategory}
                        onChange={(e) => updateField('incomeCategory', e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface-subtle dark:bg-dark-surface-container text-sm text-on-surface dark:text-dark-on-surface"
                      >
                        <option value="">{t.finder.selectCategory}</option>
                        {[
                          'Below Poverty Line (BPL)',
                          'Economically Weaker (Up to ₹2.5L)',
                          'Middle Income (₹2.5L – ₹8L)',
                          'Above ₹8L',
                        ].map((cat) => (
                          <option key={cat} value={cat}>{translateValue(t.enums.incomeCategories, cat)}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <label className="flex items-start gap-3 p-4 rounded-xl border border-outline dark:border-dark-outline bg-surface-subtle dark:bg-dark-surface-container cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.ewsHolder}
                      onChange={(e) => updateField('ewsHolder', e.target.checked)}
                      className="mt-1 accent-secondary"
                    />
                    <div>
                      <span className="text-sm font-semibold text-primary dark:text-dark-on-surface block">
                        {t.finder.ewsLabel}
                      </span>
                      <span className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted">
                        {t.finder.ewsHint}
                      </span>
                    </div>
                  </label>
                </div>
              )}

              {/* Step 4: Education & Interests */}
              {step === 4 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-xl font-bold text-primary dark:text-dark-on-surface">
                      {t.finder.eduHeading}
                    </h2>
                    <p className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted mt-0.5">
                      {t.finder.eduSub}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="pf-edu" className="block text-sm font-medium text-on-surface dark:text-dark-on-surface mb-1.5">
                        {t.finder.highestEduLabel} <span className="text-error">*</span>
                      </label>
                      <select
                        id="pf-edu"
                        value={form.highestEducation}
                        onChange={(e) => updateField('highestEducation', e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface-subtle dark:bg-dark-surface-container text-sm text-on-surface dark:text-dark-on-surface"
                      >
                        <option value="">{t.finder.selectQualification}</option>
                        {[
                          'Below Class 10',
                          'Class 10',
                          'Class 12 / Diploma',
                          'Undergraduate',
                          'Postgraduate',
                        ].map((ed) => (
                          <option key={ed} value={ed}>{translateValue(t.enums.educations, ed)}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="pf-curr-edu" className="block text-sm font-medium text-on-surface dark:text-dark-on-surface mb-1.5">
                        {t.finder.currentEduLabel}
                      </label>
                      <input
                        id="pf-curr-edu"
                        type="text"
                        value={form.currentEducation}
                        onChange={(e) => updateField('currentEducation', e.target.value)}
                        placeholder={t.finder.currentEduPlaceholder}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface-subtle dark:bg-dark-surface-container text-sm text-on-surface dark:text-dark-on-surface"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="block text-sm font-medium text-on-surface dark:text-dark-on-surface mb-1.5">
                      {t.finder.groupsLabel}
                    </span>
                    <p className="text-xs text-on-surface-muted dark:text-dark-on-surface-muted mb-2.5">
                      {t.finder.groupsHint}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {BENEFICIARY_GROUPS.map((grp) => {
                        const checked = (form.interestedGroups || []).includes(grp.name);
                        return (
                          <label
                            key={grp.name}
                            className={`cursor-pointer flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-sm transition-colors ${
                              checked
                                ? 'bg-secondary-container dark:bg-dark-secondary-container border-secondary text-primary dark:text-dark-on-secondary-container font-medium'
                                : 'border-outline dark:border-dark-outline text-on-surface dark:text-dark-on-surface hover:bg-surface-subtle dark:hover:bg-dark-surface-container'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleGroupInterest(grp.name)}
                              className="accent-secondary"
                            />
                            <span>{t.enums.groups[grp.name]}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="block text-sm font-medium text-on-surface dark:text-dark-on-surface mb-2">
                      {t.finder.categoriesLabel}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {SCHEME_CATEGORIES.map((cat) => {
                        const checked = form.interestedCategories.includes(cat.name);
                        return (
                          <label
                            key={cat.name}
                            className={`cursor-pointer flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-sm transition-colors ${
                              checked
                                ? 'bg-secondary-container dark:bg-dark-secondary-container border-secondary text-primary dark:text-dark-on-secondary-container font-medium'
                                : 'border-outline dark:border-dark-outline text-on-surface dark:text-dark-on-surface hover:bg-surface-subtle dark:hover:bg-dark-surface-container'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleCategoryInterest(cat.name)}
                              className="accent-secondary"
                            />
                            <span>{t.enums.categories[cat.name]}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border border-outline dark:border-dark-outline bg-surface-subtle dark:bg-dark-surface-container space-y-2.5">
                    <div className="text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted">
                      {t.finder.supportingHeading}
                    </div>
                    <label className="flex items-center gap-2.5 text-sm text-on-surface dark:text-dark-on-surface cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(form.hasCategoryCertificate)}
                        onChange={(e) => updateField('hasCategoryCertificate', e.target.checked)}
                        className="accent-secondary"
                      />
                      <span>{t.finder.suppCatCert}</span>
                    </label>
                    <label className="flex items-center gap-2.5 text-sm text-on-surface dark:text-dark-on-surface cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(form.hasLandholdingRecord)}
                        onChange={(e) => updateField('hasLandholdingRecord', e.target.checked)}
                        className="accent-secondary"
                      />
                      <span>{t.finder.suppLand}</span>
                    </label>
                    <label className="flex items-center gap-2.5 text-sm text-on-surface dark:text-dark-on-surface cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(form.hasBusinessPlan)}
                        onChange={(e) => updateField('hasBusinessPlan', e.target.checked)}
                        className="accent-secondary"
                      />
                      <span>{t.finder.suppBusiness}</span>
                    </label>
                  </div>

                  <div>
                    <label htmlFor="pf-notes" className="block text-sm font-medium text-on-surface dark:text-dark-on-surface mb-1.5">
                      {t.finder.notesLabel}
                    </label>
                    <textarea
                      id="pf-notes"
                      rows={2}
                      value={form.notes}
                      onChange={(e) => updateField('notes', e.target.value)}
                      placeholder={t.finder.notesPlaceholder}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface-subtle dark:bg-dark-surface-container text-sm text-on-surface dark:text-dark-on-surface"
                    />
                  </div>

                  <label className="flex items-center gap-2.5 text-xs text-on-surface-muted dark:text-dark-on-surface-muted cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.savedOnDevice}
                      onChange={(e) => updateField('savedOnDevice', e.target.checked)}
                      className="accent-secondary"
                    />
                    <ShieldCheck className="w-4 h-4 text-success dark:text-dark-success-text shrink-0" />
                    <span>{t.finder.saveAccountConsent}</span>
                  </label>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="pt-6 border-t border-outline dark:border-dark-outline flex items-center justify-between gap-4">
                <button
                  type="button"
                  disabled={step === 1}
                  onClick={() => {
                    setStep((s) => Math.max(1, s - 1));
                    setErrorMsg(null);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-outline-strong dark:border-dark-outline-strong text-sm font-semibold text-primary dark:text-dark-on-surface hover:bg-surface-subtle dark:hover:bg-dark-surface-container disabled:opacity-40 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{t.finder.previous}</span>
                </button>

                {step < 4 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary dark:bg-dark-primary text-white text-sm font-semibold hover:bg-government-blue transition-colors"
                  >
                    <span>{t.finder.nextStep}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-secondary hover:bg-teal-hover text-white text-sm font-bold transition-colors"
                  >
                    <span>{t.finder.submitBtn}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
