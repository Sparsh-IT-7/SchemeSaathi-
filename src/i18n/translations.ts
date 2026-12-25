import {
  BeneficiaryGroup,
  EligibilityStatus,
  Language,
  RuleStatus,
  SchemeCategory,
  SocialCategory,
} from '../types';

export interface NotificationCopy {
  id: string;
  title: string;
  description: string;
  targetRoute: string;
}

export interface TranslationBundle {
  meta: {
    pageTitle: string;
    languageName: string;
  };
  common: {
    home: string;
    backToHome: string;
    close: string;
    dismiss: string;
    cancel: string;
    save: string;
    edit: string;
    delete: string;
    loading: string;
    retry: string;
    optional: string;
    mandatory: string;
    required: string;
    allIndia: string;
    notProvided: string;
    noSchemesLoaded: string;
    connectSupabaseHint: string;
    lastVerified: string;
    source: string;
    verified: string;
    pending: string;
    active: string;
    inactive: string;
    viewDetails: string;
    checkEligibility: string;
    documents: string;
    applicationGuide: string;
    applyOfficialWebsite: string;
    themeLight: string;
    themeDark: string;
    switchedToDark: string;
    switchedToLight: string;
    signInToSaveProfile: string;
    profileSaved: string;
    signInToSaveSchemes: string;
    signInToSyncDocs: string;
    more: string;
    yes: string;
    no: string;
    breadcrumb: string;
    translatingDetails: string;
    translationKeyHint: string;
    originalEnglishPrefix: string;
    previous: string;
    next: string;
    page: string;
    showing: string;
    of: string;
    resetAndRetry: string;
    urlPendingVerification: string;
  };
  header: {
    skipToMain: string;
    accessibility: string;
    contactUs: string;
    helpCentre: string;
    decreaseFont: string;
    resetFont: string;
    increaseFont: string;
    selectLanguage: string;
    signIn: string;
    register: string;
    brandTagline: string;
    citizenPortalTagline: string;
    navHome: string;
    navAllSchemes: string;
    navEligibilityFinder: string;
    navFinder: string;
    navCategories: string;
    navSavedSchemes: string;
    navAbout: string;
    navRecommendations: string;
    navEligibility: string;
    navDocuments: string;
    navGuidance: string;
    notifications: string;
    markAllRead: string;
    appearance: string;
    light: string;
    dark: string;
    fontScale: string;
    reset: string;
    citizenSupport: string;
    helplineLabel: string;
    hoursLabel: string;
    askAiAssistant: string;
    accountMenu: string;
    citizenDashboard: string;
    recommendations: string;
    adminConsole: string;
    signOutSwitch: string;
    logout: string;
    login: string;
    getStarted: string;
    dashboardShort: string;
    adminShort: string;
    signInRegister: string;
    toggleNav: string;
    toggleThemeLight: string;
    toggleThemeDark: string;
    displaySettings: string;
    helpAndSupport: string;
    languageLabel: string;
    portalContextBadge: string;
    primaryNavAria: string;
  };
  footer: {
    informationalNoticeLabel: string;
    compactNotice: string;
    home: string;
    faq: string;
    applicationGuide: string;
    copyright: string;
    brandSub: string;
    about: string;
    independentBadge: string;
    platformHeading: string;
    supportHeading: string;
    officialResourcesHeading: string;
    finderLink: string;
    recommendationsLink: string;
    eligibilityLink: string;
    documentsLink: string;
    guidanceLink: string;
    dashboardLink: string;
    faqLink: string;
    aiLink: string;
    authLink: string;
    adminLink: string;
    helpline: string;
    hours: string;
    fullDisclaimer: string;
    exploreSchemesHeading: string;
    helpPoliciesHeading: string;
    privacyLink: string;
    termsLink: string;
    disclaimerLink: string;
    catalogLicensePrefix: string;
    catalogLicenseMid: string;
    catalogLicenseSuffix: string;
    compactCatalogPrefix: string;
    datasetSourceShort: string;
    datasetSourceFull: string;
    closeDialogAria: string;
    privacyTitle: string;
    privacyBody: string[];
    termsTitle: string;
    termsBody: string[];
    disclaimerTitle: string;
    disclaimerBody: string[];
  };
  assistant: {
    title: string;
    subtitle: string;
    greeting: string;
    placeholder: string;
    thinking: string;
    clearConversation: string;
    closeAssistant: string;
    sendMessage: string;
    toggleLabel: string;
    triggerLabel: string;
    languageSelectLabel: string;
    roleLabel: string;
    roleGuide: string;
    roleEligibility: string;
    roleDocuments: string;
    modeLabel: string;
    modeFast: string;
    modeBalanced: string;
    modeDetailed: string;
    suggestedPrompts: string[];
    errorGeneric: string;
    errorNetwork: string;
    errorMissingKey: string;
    configNoticeTitle: string;
    configNoticeBody: string;
    freeTierNote: string;
    multiTurnHint: string;
    copyLabel: string;
    copiedLabel: string;
  };
  home: {
    heroBadge: string;
    heroTitle: string;
    heroDesc: string;
    heroCta1: string;
    heroCta2: string;
    heroFeature1: string;
    heroFeature2: string;
    heroFeature3: string;
    heroImgAlt: string;
    heroFallbackTitle: string;
    heroFallbackDesc: string;
    cardActiveSchemes: string;
    cardEligibilityTitle: string;
    cardEligibilitySub: string;
    cardDocTitle: string;
    cardDocSub: string;
    popoverSchemesTitle: string;
    popoverSchemesBody: string;
    popoverSchemesCta: string;
    popoverEligTitle: string;
    popoverEligBody: string;
    popoverEligCta: string;
    popoverDocTitle: string;
    popoverDocBody: string;
    popoverDocCta: string;
    searchTitle: string;
    searchSubtitle: string;
    showingCount: string;
    ofActive: string;
    searchPlaceholder: string;
    citizenGroupLabel: string;
    popularLabel: string;
    popularTags: { key: string; label: string }[];
    allStates: string;
    allAgeGroups: string;
    age18_25: string;
    age26_59: string;
    age60Plus: string;
    allOccupations: string;
    anyIncome: string;
    income25L: string;
    income8L: string;
    incomeNoLimit: string;
    anyEducation: string;
    eduClass10: string;
    eduGraduate: string;
    eduAny: string;
    allCategories: string;
    resetFilters: string;
    loadingSchemes: string;
    connectionRequired: string;
    retryConnection: string;
    noSchemesMatch: string;
    noSchemesMatchHint: string;
    showAllActive: string;
    keyBenefit: string;
    browseCategoriesTitle: string;
    browseCategoriesSub: string;
    discoverGroupsTitle: string;
    discoverGroupsSub: string;
    schemeSingular: string;
    schemePlural: string;
    howItWorksTitle: string;
    howItWorksSub: string;
    steps: { step: string; title: string; desc: string }[];
    whyChooseTitle: string;
    whyChooseSub: string;
    whyFeatures: { title: string; desc: string }[];
    officialResourcesTitle: string;
    officialResourcesSub: string;
    faqTitle: string;
    faqSub: string;
    closeCardDetails: string;
    searchSchemesBtn: string;
    heroPortraitTitle: string;
    heroPortraitSub: string;
    trustFeature1Desc: string;
    trustFeature2Title: string;
    trustFeature2Desc: string;
    trustFeature3DescPrefix: string;
    trustFeature3DescSuffix: string;
    browseAllCountPrefix: string;
    browseAllCountSuffix: string;
    verifiedOfficialListings: string;
    featuredHeading: string;
    featuredSubPrefix: string;
    featuredSubSuffix: string;
    exploreAllSchemesBtn: string;
    removeSavedAria: string;
    saveSchemeAria: string;
    officialAndApplyVerified: string;
    verifiedOfficialWebsite: string;
    catalogEntry: string;
    stateSectionEyebrow: string;
    stateSectionTitle: string;
    stateSectionDesc: string;
    chooseStateAria: string;
    selectAnyStateOption: string;
    allIndiaCentralOption: string;
    viewStateSchemesBtn: string;
    allIndiaCentralShort: string;
    finderIntroEyebrow: string;
    finderIntroTitle: string;
    finderIntroDesc: string;
    startFinderBtn: string;
    checkRulesBtn: string;
    finderHighlights: { title: string; desc: string }[];
    simpleProcessEyebrow: string;
    howSteps: { num: string; title: string; desc: string }[];
    aboutEyebrow: string;
    aboutIndependentSuffix: string;
    browseDirectoryBtn: string;
  };
  allSchemes: {
    pageTitle: string;
    pageSubtitlePrefix: string;
    pageSubtitleSuffix: string;
    matchingSchemesSuffix: string;
    verifiedOfficialUrlsSuffix: string;
    searchPlaceholder: string;
    searchAria: string;
    clearSearchAria: string;
    filterDirectory: string;
    reset: string;
    govLevel: string;
    levelAll: string;
    levelCentral: string;
    levelStateUt: string;
    stateUtLabel: string;
    allIndiaCentral: string;
    categoryLabel: string;
    beneficiaryGroup: string;
    allGroups: string;
    portalVerification: string;
    filterAll: string;
    filterVerifiedLinks: string;
    filterPendingResearch: string;
    needPersonalisedTitle: string;
    needPersonalisedDesc: string;
    openFinderCta: string;
    catalogRecordsSuffix: string;
    filtersBtn: string;
    sortAria: string;
    sortVerifiedFirst: string;
    sortNameAsc: string;
    sortNameDesc: string;
    filterSchemesTitle: string;
    closeFiltersAria: string;
    zeroSchemesFound: string;
    sortByLabel: string;
    sortRelevanceVerified: string;
    sortSchemeAZ: string;
    sortSchemeZA: string;
    unableToLoadDir: string;
    verifiedOfficialAndApp: string;
    verifiedOfficialSource: string;
    officialLinkPending: string;
    removeSavedAriaPrefix: string;
    saveSchemeAriaPrefix: string;
    errLoadDir: string;
    errNetworkDir: string;
  };
  picker: {
    searchPrefix: string;
    searchSuffix: string;
    clearAria: string;
  };
  finder: {
    breadcrumb: string;
    title: string;
    subtitle: string;
    stepOf: string;
    completePct: string;
    stepPersonal: string;
    stepProfessional: string;
    stepFinancial: string;
    stepEducation: string;
    personalHeading: string;
    personalSub: string;
    fullName: string;
    fullNamePlaceholder: string;
    ageLabel: string;
    agePlaceholder: string;
    genderLabel: string;
    stateLabel: string;
    selectState: string;
    districtLabel: string;
    districtPlaceholder: string;
    areaTypeLabel: string;
    socialCategoryLabel: string;
    pwdLabel: string;
    pwdHint: string;
    disabilityPctLabel: string;
    disabilityPctPlaceholder: string;
    professionalHeading: string;
    professionalSub: string;
    financialHeading: string;
    financialSub: string;
    annualIncomeLabel: string;
    annualIncomePlaceholder: string;
    incomeCategoryLabel: string;
    selectCategory: string;
    ewsLabel: string;
    ewsHint: string;
    eduHeading: string;
    eduSub: string;
    highestEduLabel: string;
    selectQualification: string;
    currentEduLabel: string;
    currentEduPlaceholder: string;
    groupsLabel: string;
    groupsHint: string;
    categoriesLabel: string;
    supportingHeading: string;
    suppCatCert: string;
    suppLand: string;
    suppBusiness: string;
    notesLabel: string;
    notesPlaceholder: string;
    saveAccountConsent: string;
    previous: string;
    nextStep: string;
    submitBtn: string;
    errName: string;
    errAge: string;
    errState: string;
    errDistrict: string;
    errOccupation: string;
    errIncome: string;
    errIncomeCategory: string;
    errEducation: string;
  };
  recommendations: {
    title: string;
    matchedFor: string;
    perYear: string;
    editProfile: string;
    disclaimerLabel: string;
    disclaimerBody: string;
    kpiTotal: string;
    kpiEligible: string;
    kpiPotential: string;
    kpiSaved: string;
    tabAll: string;
    savedBtn: string;
    saveBtn: string;
    keyBenefits: string;
    criteriaCheck: string;
    matchedSuffix: string;
    requiredDocuments: string;
    docsListed: string;
    mandatorySuffix: string;
    previewChecklist: string;
    emptyFilter: string;
    viewAllReviewed: string;
    filterPlaceholder: string;
    levelAria: string;
    allLevelsOption: string;
    centralSchemesOption: string;
    stateSchemesOption: string;
    stateAria: string;
    categoryAria: string;
    evaluatingText: string;
    forGroupsPrefix: string;
    verifyDocsOnPortal: string;
    officialWebsitePrefix: string;
    errCompute: string;
    errNetwork: string;
  };
  details: {
    breadcrumbSchemes: string;
    targetGroupsLabel: string;
    overviewTitle: string;
    coreObjectives: string;
    benefitsTitle: string;
    eligibilityTitle: string;
    compareProfile: string;
    documentsTitle: string;
    openChecklist: string;
    howToApplyTitle: string;
    applicationWindow: string;
    importantConditions: string;
    yourStatus: string;
    matchedWord: string;
    unmatchedWord: string;
    missingInfoWord: string;
    primaryBenefit: string;
    documentReadiness: string;
    readySuffix: string;
    checkDetailedElig: string;
    prepareChecklist: string;
    applicationGuidance: string;
    savedToPortal: string;
    saveScheme: string;
    officialSourceLabel: string;
    verifiedWord: string;
    loadingDetails: string;
    notFoundText: string;
    browseHintText: string;
    pendingVerificationLabel: string;
    verificationNoteLabel: string;
    verificationNoticeLabel: string;
    verificationNoticeText: string;
    deptMinistryHeading: string;
    ministryLabel: string;
    relevantMinistryFallback: string;
    implementingDeptLabel: string;
    notSpecifiedFallback: string;
    coverageLevelLabel: string;
    applicationModeLabel: string;
    onlineOrNodalFallback: string;
    exclusionsTitle: string;
    docsNotListedFallback: string;
    stepsNotListedFallback: string;
    faqHeading: string;
    appPortalLabel: string;
    guidelinePdfLabel: string;
  };
  eligibility: {
    title: string;
    subtitle: string;
    editProfileInputs: string;
    selectSchemeLabel: string;
    kpiMatched: string;
    kpiUnmatched: string;
    kpiMissing: string;
    tableTitle: string;
    overallLabel: string;
    colCriterion: string;
    colProfile: string;
    colRequirement: string;
    colStatus: string;
    colExplanation: string;
    confirmExtraPrefix: string;
    nextStepLabel: string;
    nextStepConfirm: string;
    schemeDetailsBtn: string;
    applicationGuideBtn: string;
    prepareDocsBtn: string;
    loadingCriteria: string;
  };
  documents: {
    breadcrumb: string;
    title: string;
    subtitle: string;
    saveBtn: string;
    savedNoticePrefix: string;
    savedNoticeSuffix: string;
    activeSchemeLabel: string;
    readinessTitle: string;
    readyOfTotal: string;
    readyBadge: string;
    pendingBadge: string;
    howToObtain: string;
    nextStripTitle: string;
    nextStripSub: string;
    openFullGuide: string;
    fiveSteps: { num: string; title: string; desc: string }[];
    loadingChecklist: string;
    docsNotListedPrefix: string;
    officialPortalWord: string;
    officialWebsitePending: string;
  };
  guidance: {
    breadcrumb: string;
    title: string;
    subtitle: string;
    guidingForLabel: string;
    steps: { num: string; title: string; desc: string; tip: string }[];
    verifiedPortalBadge: string;
    readyTitle: string;
    readyBodyPrefix: string;
    readyBodySuffix: string;
    securityTitle: string;
    securityBody: string;
    loadingGuidance: string;
    officialProcedurePrefix: string;
    visitIndiaGov: string;
    guidelinePdfShort: string;
  };
  dashboard: {
    overview: string;
    myProfile: string;
    recommendedSchemes: string;
    savedSchemes: string;
    eligibilityHistory: string;
    documentChecklist: string;
    aiAssistant: string;
    logout: string;
    namaste: string;
    welcomeSub: string;
    profileCompletion: string;
    updateProfile: string;
    viewMatched: string;
    openSaved: string;
    continueChecklist: string;
    documentsReady: string;
    topRecommended: string;
    viewAll: string;
    rulesMatched: string;
    openDetails: string;
    recentActivity: string;
    noSavedYet: string;
    browseRecommendations: string;
    detailsBtn: string;
    eligibilityBtn: string;
    colScheme: string;
    colStatus: string;
    colRulesMatched: string;
    colChecked: string;
    colAction: string;
    recheck: string;
    signInRequiredTitle: string;
    signInRequiredDesc: string;
    signInRequiredBtn: string;
    browserBookmarksSub: string;
    signInToSync: string;
    citizenMember: string;
    verifiedAccountBadge: string;
  };
  auth: {
    backToHome: string;
    portalTitle: string;
    portalSubtitle: string;
    setupTitle: string;
    setupBodySuffix: string;
    smtpSetupTitle: string;
    smtpSetupBody: string;
    signIn: string;
    register: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    forgotPassword: string;
    signInBtn: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    createPasswordLabel: string;
    minCharsPlaceholder: string;
    confirmPasswordLabel: string;
    reenterPlaceholder: string;
    createAccountBtn: string;
    resetTitle: string;
    resetSubtitle: string;
    sendResetBtn: string;
    backToSignIn: string;
    adminNote: string;
    continueGuest: string;
    errEmailPwd: string;
    errRegisterFields: string;
    errPwdMismatch: string;
    errForgotEmail: string;
    showPassword: string;
    hidePassword: string;
    otpTitle: string;
    otpSubtitlePrefix: string;
    otpInputLabel: string;
    otpInputPlaceholder: string;
    verifyOtpBtn: string;
    resendOtpBtn: string;
    resendWaitPrefix: string;
    otpExpiresIn: string;
    otpExpiredNotice: string;
    changeDetailsBtn: string;
    errOtpLength: string;
    otpSentSuccess: string;
    welcomeHeading: string;
    welcomeDescription: string;
    brandTagline: string;
    highlight1Title: string;
    highlight1Desc: string;
    highlight2Title: string;
    highlight2Desc: string;
    highlight3Title: string;
    highlight3Desc: string;
    cardLoginTitle: string;
    cardRegisterTitle: string;
    cardRegisterSubtitle: string;
    adminLoginBtn: string;
    adminTitle: string;
    adminSubtitle: string;
    adminBackCitizen: string;
    errNameRequired: string;
    errValidEmail: string;
    errPasswordRequired: string;
    errPasswordMin: string;
    portalOverviewAria: string;
    authModeAria: string;
    footerPortalTitle: string;
    registryBadge: string;
    errResendOtp: string;
    otpResentPrefix: string;
    errLoginFailed: string;
    errEmailVerifyRequired: string;
    errNetworkSignIn: string;
    errRegFailed: string;
    errConfirmEmailFallback: string;
    errNetworkReg: string;
    errOtpVerifyInvalid: string;
    errNetworkOtpVerify: string;
    errOtpResendFailed: string;
    errNetworkOtpResend: string;
    errResetInit: string;
    errNetworkReset: string;
  };
  admin: {
    title: string;
    subtitle: string;
    viewCitizenPortal: string;
    navDashboard: string;
    navManage: string;
    navAdd: string;
    navRules: string;
    navVerify: string;
    navAnalytics: string;
    adminRequiredBanner: string;
    signInAsAdmin: string;
    kpiTotal: string;
    kpiActive: string;
    kpiPending: string;
    kpiUsers: string;
    kpiRecommendations: string;
    schemesByCategory: string;
    weeklyActivity: string;
    ruleMatrixTitle: string;
    verifyQueueTitle: string;
    manageSchemesTitle: string;
    syncNote: string;
    csvTemplate: string;
    importing: string;
    importCsv: string;
    closeForm: string;
    addScheme: string;
    schemeNameLabel: string;
    categoryLabel: string;
    officialUrlLabel: string;
    saveBtn: string;
    cancelBtn: string;
    colName: string;
    colCategory: string;
    colState: string;
    colVerification: string;
    colStatus: string;
    colActions: string;
    errMissingFields: string;
    okSchemeAdded: string;
    supabaseCardTitle: string;
    notConfigured: string;
    connectedReady: string;
    setupRequired: string;
    authApiLabel: string;
    reachable: string;
    unavailable: string;
    tableLabel: string;
    exists: string;
    notCreatedYet: string;
    activeReadSource: string;
    recheckBtn: string;
    verifiedUrlsKpi: string;
    manualReviewSuffix: string;
    officialUrlsVerifiedKpi: string;
    applyPortalsVerifiedKpi: string;
    officialUrlInputLabel: string;
    appUrlInputLabel: string;
    appUrlPlaceholder: string;
    editUrlsTitle: string;
    closeEditorAria: string;
    officialUrlPlaceholder: string;
    appUrlPortalPlaceholder: string;
    guidelineUrlLabel: string;
    statusLabel: string;
    saving: string;
    officialUrlPendingMeta: string;
    applyPortalVerifiedMeta: string;
    applyStatusPrefix: string;
    editUrlsForAria: string;
    errUpdateUrls: string;
    okUpdatedUrlsPrefix: string;
    okUpdatedUrlsSuffix: string;
    errSignInAdd: string;
    errAddFailed: string;
    errNetworkAdd: string;
    errSignInUpdateUrls: string;
    errNetworkUpdateUrls: string;
    errSignInStatus: string;
    errUpdateStatus: string;
    errNetworkStatus: string;
    errSignInVerify: string;
    errUpdateVerify: string;
    errNetworkVerify: string;
    errSignInDelete: string;
    errDeleteFailed: string;
    okDeleted: string;
    errNetworkDelete: string;
    errSignInCsv: string;
    errCsvFailed: string;
    errNetworkCsv: string;
    errLoadSchemes: string;
    errNetworkLoadSchemes: string;
  };
  enums: {
    categories: Record<SchemeCategory, string>;
    categoryDescs: Record<SchemeCategory, string>;
    groups: Record<BeneficiaryGroup, string>;
    groupDescs: Record<BeneficiaryGroup, string>;
    occupations: Record<string, string>;
    states: Record<string, string>;
    levels: Record<string, string>;
    applicationModes: Record<string, string>;
    socialCategories: Record<SocialCategory, string>;
    incomeCategories: Record<string, string>;
    educations: Record<string, string>;
    areaTypes: Record<'Urban' | 'Rural', string>;
    genders: Record<string, string>;
    eligibilityStatus: Record<EligibilityStatus, string>;
    ruleStatus: Record<RuleStatus, string>;
    verification: Record<'Verified' | 'Pending', string>;
    days: Record<string, string>;
  };
  notifications: NotificationCopy[];
  faq: { q: string; a: string }[];
  resources: { name: string; description: string; url: string }[];
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  en: {
    meta: {
      pageTitle: 'SchemeSaathi — Your Gateway to Government Benefits',
      languageName: 'English',
    },
    common: {
      home: 'Home',
      backToHome: 'Back to Home',
      close: 'Close',
      dismiss: 'Dismiss',
      cancel: 'Cancel',
      save: 'Save',
      edit: 'Edit',
      delete: 'Delete',
      loading: 'Loading...',
      retry: 'Retry',
      optional: 'Optional',
      mandatory: 'Mandatory',
      required: 'Required',
      allIndia: 'All India',
      notProvided: 'Not provided',
      noSchemesLoaded: 'No Schemes Loaded',
      connectSupabaseHint: 'No government schemes are currently available in the catalog. Please retry or check backend configuration.',
      lastVerified: 'Last verified',
      source: 'Source',
      verified: 'Verified',
      pending: 'Pending',
      active: 'Active',
      inactive: 'Inactive',
      viewDetails: 'View Details',
      checkEligibility: 'Check Eligibility',
      documents: 'Documents',
      applicationGuide: 'Application Guide',
      applyOfficialWebsite: 'Apply on Official Website',
      themeLight: 'Light',
      themeDark: 'Dark',
      switchedToDark: 'Switched to Dark Mode',
      switchedToLight: 'Switched to Light Mode',
      signInToSaveProfile: 'Sign in to save your citizen profile permanently.',
      profileSaved: 'Citizen profile saved.',
      signInToSaveSchemes: 'Please sign in to save schemes to your account.',
      signInToSyncDocs: 'Sign in to persist checklist progress to your account.',
      more: 'more',
      yes: 'Yes',
      no: 'No',
      breadcrumb: 'Breadcrumb',
      translatingDetails: 'Translating complete scheme details...',
      translationKeyHint: 'Live scheme translation requires GEMINI_API_KEY on the server.',
      originalEnglishPrefix: 'English title:',
      previous: 'Previous',
      next: 'Next',
      page: 'Page',
      showing: 'Showing',
      of: 'of',
      resetAndRetry: 'Reset & Retry',
      urlPendingVerification: 'Official URL pending verification',
    },
    header: {
      skipToMain: 'Skip to Main Content',
      accessibility: 'Accessibility',
      contactUs: 'Contact Us',
      helpCentre: 'Help Centre',
      decreaseFont: 'Decrease font size',
      resetFont: 'Reset font size',
      increaseFont: 'Increase font size',
      selectLanguage: 'Select language',
      signIn: 'Sign In',
      register: 'Register',
      brandTagline: 'Citizen Benefit Discovery',
      citizenPortalTagline: 'Citizen Portal',
      navHome: 'Home',
      navAllSchemes: 'All Schemes',
      navEligibilityFinder: 'Eligibility Finder',
      navFinder: 'Find Schemes',
      navCategories: 'Categories',
      navSavedSchemes: 'Saved Schemes',
      navAbout: 'About Us',
      navRecommendations: 'Recommendations',
      navEligibility: 'Eligibility Checker',
      navDocuments: 'Document Checklist',
      navGuidance: 'Application Guide',
      notifications: 'Notifications',
      markAllRead: 'Mark all read',
      appearance: 'Appearance',
      light: 'Light',
      dark: 'Dark',
      fontScale: 'Font Scale',
      reset: 'Reset',
      citizenSupport: 'Citizen Support',
      helplineLabel: 'Reference Helpline',
      hoursLabel: 'Hours: Mon–Sat, 9:00 AM – 6:00 PM IST',
      askAiAssistant: 'Ask AI Scheme Assistant',
      accountMenu: 'Account menu',
      citizenDashboard: 'Citizen Dashboard',
      recommendations: 'Recommendations',
      adminConsole: 'Admin Console',
      signOutSwitch: 'Sign Out / Switch',
      logout: 'Logout',
      login: 'Login',
      getStarted: 'Get Started',
      dashboardShort: 'Dashboard',
      adminShort: 'Admin',
      signInRegister: 'Sign In / Register',
      toggleNav: 'Toggle navigation menu',
      toggleThemeLight: 'Switch to light mode',
      toggleThemeDark: 'Switch to dark mode',
      displaySettings: 'Display settings',
      helpAndSupport: 'Help and support',
      languageLabel: 'Language',
      portalContextBadge: 'Indian Citizen Benefit Discovery Portal',
      primaryNavAria: 'Primary navigation',
    },
    footer: {
      informationalNoticeLabel: 'Informational Notice:',
      compactNotice:
        'SchemeSaathi is an independent informational portal and not an official government website. Always verify details on official .gov.in / .nic.in portals.',
      home: 'Home',
      faq: 'FAQ',
      applicationGuide: 'Application Guide',
      copyright: '© 2026 SchemeSaathi',
      brandSub: 'Your Gateway to Government Benefits',
      about:
        'Helping Indian citizens discover central and state welfare schemes, check eligibility transparently, and prepare official application documents with confidence.',
      independentBadge: 'Independent Citizen Discovery Portal',
      platformHeading: 'Platform',
      supportHeading: 'Support & Access',
      officialResourcesHeading: 'Official Resources',
      finderLink: 'Personalised Scheme Finder',
      recommendationsLink: 'Recommendation Dashboard',
      eligibilityLink: 'Eligibility Checker',
      documentsLink: 'Document Checklist',
      guidanceLink: 'Application Guidance',
      dashboardLink: 'Citizen Dashboard',
      faqLink: 'Frequently Asked Questions',
      aiLink: 'AI Scheme Assistant',
      authLink: 'Citizen Sign In / Register',
      adminLink: 'Admin Console',
      helpline: 'Citizen Helpline (Ref): 1800-11-XXXX',
      hours: 'Support Hours: Mon–Sat, 9:00 AM – 6:00 PM IST',
      fullDisclaimer:
        'Disclaimer: SchemeSaathi is an informational platform prototype and is not affiliated with or operated by the Government of India or any State Government. Always submit applications through official .gov.in or .nic.in portals.',
      exploreSchemesHeading: 'Explore Schemes',
      helpPoliciesHeading: 'Help & Policies',
      privacyLink: 'Privacy Policy',
      termsLink: 'Terms & Conditions',
      disclaimerLink: 'Disclaimer',
      catalogLicensePrefix: 'Primary scheme catalog',
      catalogLicenseMid: 'records, snapshot',
      catalogLicenseSuffix: 'licensed under CC BY 4.0 — Attribution: SmartDuke Technologies. Official and application links are strictly verified before activation.',
      compactCatalogPrefix: 'Catalog',
      datasetSourceShort: 'Dataset Source',
      datasetSourceFull: 'Indian Government Schemes 2025 (Hugging Face)',
      closeDialogAria: 'Close dialog',
      privacyTitle: 'Privacy & Data Protection Notice',
      privacyBody: [
        'SchemeSaathi allows citizens to search and evaluate scheme eligibility without collecting Aadhaar numbers, bank account details, or financial credentials.',
        'When you create an account, your email address is verified via 6-digit OTP solely to sync your saved schemes, document readiness checklist, and eligibility profile across devices.',
        'You can browse schemes, save bookmarks locally in your browser, or export/manage your profile without mandatory registration.',
      ],
      termsTitle: 'Terms of Use',
      termsBody: [
        'SchemeSaathi is an independent informational portal designed to help citizens discover and understand Indian Central and State welfare schemes.',
        'Eligibility matches and summaries are informational guidance derived from published scheme criteria. Final eligibility, application acceptance, and benefit disbursal are determined solely by official government departments.',
        'Always verify current guidelines, deadlines, and notifications on verified .gov.in or .nic.in portals before submitting any application.',
      ],
      disclaimerTitle: 'Independent Platform Disclaimer',
      disclaimerBody: [
        'SchemeSaathi is NOT an official Government of India or State Government website and is not affiliated with any ministry or public authority.',
        'Official Website links open verified government information portals; Apply Now links appear only when a verified direct online application portal is confirmed. Schemes marked as Offline or Pending Research must be verified with the relevant department office.',
      ],
    },
    assistant: {
      title: 'SchemeSaathi AI Assistant',
      subtitle: 'Multilingual Civic Guidance',
      greeting:
        'Namaste! I can help you discover government schemes, understand eligibility requirements, prepare documents, and follow official application procedures.',
      placeholder: 'Ask about schemes, eligibility or documents...',
      thinking: 'Checking verified scheme guidance...',
      clearConversation: 'Clear conversation',
      closeAssistant: 'Close assistant',
      sendMessage: 'Send message',
      toggleLabel: 'Toggle AI Assistant',
      triggerLabel: 'AI Assistant',
      languageSelectLabel: 'Assistant language',
      roleLabel: 'Role',
      roleGuide: 'Scheme Guide',
      roleEligibility: 'Eligibility Analyst',
      roleDocuments: 'Documents Coach',
      modeLabel: 'Speed',
      modeFast: 'Fast (Flash-Lite)',
      modeBalanced: 'Balanced (Helium)',
      modeDetailed: 'Detailed (Helium High)',
      suggestedPrompts: [
        'Senior citizen pensions?',
        'Disability assistance?',
        'Farmer & rural jobs?',
        'Eligibility for me?',
      ],
      errorGeneric: 'Unable to reach the AI Assistant right now. Please try again shortly.',
      errorNetwork: 'Network error while contacting SchemeSaathi AI Assistant. Please check your connection and retry.',
      errorMissingKey:
        'AI Assistant is unavailable because GEMINI_API_KEY is not configured on the server. Please add it under Settings → Secrets and restart the server.',
      configNoticeTitle: 'API Configuration Required',
      configNoticeBody:
        'GEMINI_API_KEY is not currently set on the server. Configure it in Settings → Secrets to enable live Gemini responses.',
      freeTierNote: 'Using Gemini Helium & Flash-Lite.',
      multiTurnHint: 'Follow-up questions remember this conversation.',
      copyLabel: 'Copy reply',
      copiedLabel: 'Copied',
    },
    home: {
      heroBadge: 'CITIZEN BENEFIT DISCOVERY PORTAL',
      heroTitle: 'Discover Government Schemes. Find the Benefits You Deserve.',
      heroDesc:
        'Explore government schemes, understand your eligibility and access relevant official information and application portals in one place.',
      heroCta1: 'Find My Schemes',
      heroCta2: 'Browse All Schemes',
      heroFeature1: 'Plain-Language Guidance',
      heroFeature2: 'Official Portal Links',
      heroFeature3: 'EN / हिंदी / मराठी',
      heroImgAlt: 'Indian citizen exploring government welfare schemes on a laptop',
      heroFallbackTitle: 'SchemeSaathi Citizen Portal',
      heroFallbackDesc: 'Unified discovery for central and state welfare schemes across India.',
      cardActiveSchemes: 'Active Schemes',
      cardEligibilityTitle: 'Rule-by-Rule',
      cardEligibilitySub: 'Eligibility Check',
      cardDocTitle: '5-Step',
      cardDocSub: 'Document Guide',
      popoverSchemesTitle: 'Active Welfare Schemes',
      popoverSchemesBody:
        'Central and state programmes across education, agriculture, healthcare, housing, women welfare, disability support, and entrepreneurship—linked to official .gov.in portals.',
      popoverSchemesCta: 'Browse Scheme Directory',
      popoverEligTitle: 'Transparent Eligibility Matching',
      popoverEligBody:
        'Compare your age, state, occupation, education, social category, disability status, and family income line-by-line against each scheme requirement.',
      popoverEligCta: 'Open Eligibility Checker',
      popoverDocTitle: 'Interactive Document Checklists',
      popoverDocBody:
        'Track Aadhaar, domicile, income certificate, bank passbook, UDID, and category proofs with clear guidance on where to obtain each record.',
      popoverDocCta: 'Prepare Documents',
      searchTitle: 'Find the Right Government Scheme for You',
      searchSubtitle: 'Search verified central and state programmes relevant to your needs.',
      showingCount: 'Showing',
      ofActive: 'of',
      searchPlaceholder: 'Search by scheme name, ministry, or keyword...',
      citizenGroupLabel: 'Citizen Group:',
      popularLabel: 'Popular:',
      popularTags: [
        { key: 'Scholarship', label: 'Scholarship' },
        { key: 'Farmer', label: 'Farmer' },
        { key: 'Women', label: 'Women' },
        { key: 'Employment', label: 'Employment' },
        { key: 'Health', label: 'Health' },
        { key: 'Business', label: 'Business' },
      ],
      allStates: 'All States',
      allAgeGroups: 'All Age Groups',
      age18_25: '18–25 years',
      age26_59: '26–59 years',
      age60Plus: '60+ Senior',
      allOccupations: 'All Occupations',
      anyIncome: 'Any Income',
      income25L: 'Up to ₹2.5 Lakh',
      income8L: 'Up to ₹8 Lakh',
      incomeNoLimit: 'No Income Ceiling',
      anyEducation: 'Any Education',
      eduClass10: 'Class 10+',
      eduGraduate: 'Graduate',
      eduAny: 'No Minimum',
      allCategories: 'All Categories',
      resetFilters: 'Reset Filters',
      loadingSchemes: 'Loading government schemes...',
      connectionRequired: 'Scheme Catalog Unavailable',
      retryConnection: 'Retry Connection',
      noSchemesMatch: 'No schemes match your selected filters',
      noSchemesMatchHint: 'Try broadening your search criteria or resetting filters to explore all available programmes.',
      showAllActive: 'Show All Active Schemes',
      keyBenefit: 'Key Benefit',
      browseCategoriesTitle: 'Browse Schemes by Category',
      browseCategoriesSub: 'Explore welfare benefits grouped by citizen life stage and support sector.',
      discoverGroupsTitle: 'Discover by Citizen Group',
      discoverGroupsSub:
        'Schemes often support multiple groups at once—pick any group to filter relevant benefits without limiting your results.',
      schemeSingular: 'scheme',
      schemePlural: 'schemes',
      howItWorksTitle: 'How SchemeSaathi Works',
      howItWorksSub: 'Four guided steps from profile discovery to verified government website redirection.',
      steps: [
        {
          step: '01',
          title: 'Build Your Citizen Profile',
          desc: 'Enter basic details like age, state, occupation, education, and family income bracket.',
        },
        {
          step: '02',
          title: 'Get Matched Schemes',
          desc: 'Review personalised recommendations grouped by Eligible, More Information Required, and Not Eligible.',
        },
        {
          step: '03',
          title: 'Check Eligibility Rules',
          desc: 'Inspect transparent rule-by-rule criteria comparisons against your active profile.',
        },
        {
          step: '04',
          title: 'Prepare & Apply Officially',
          desc: 'Use the document checklist and proceed directly to the official .gov.in website.',
        },
      ],
      whyChooseTitle: 'Why Choose SchemeSaathi',
      whyChooseSub: 'Designed for clarity, accessibility, and trustworthy public-interest guidance.',
      whyFeatures: [
        {
          title: 'Plain-Language Summaries',
          desc: 'Complex policy notifications distilled into clear benefit and rule highlights.',
        },
        {
          title: 'Rule-by-Rule Transparency',
          desc: 'Always see why a scheme matches, misses, or needs extra supporting info.',
        },
        {
          title: 'Multilingual Experience',
          desc: 'Switch effortlessly between English, Hindi, and Marathi across the platform and AI chat.',
        },
        {
          title: 'No Sensitive Data Collection',
          desc: 'Explore schemes without entering Aadhaar numbers, OTPs, or bank credentials.',
        },
        {
          title: 'Direct Official Portal Links',
          desc: 'Every scheme card links cleanly to verified .gov.in or .nic.in websites.',
        },
      ],
      officialResourcesTitle: 'Official Government Resources',
      officialResourcesSub: 'Access official Indian digital governance portals directly.',
      faqTitle: 'Frequently Asked Questions',
      faqSub: 'Quick answers on how SchemeSaathi guides your benefit discovery.',
      closeCardDetails: 'Close card details',
      searchSchemesBtn: 'Search Schemes',
      heroPortraitTitle: 'Citizen Welfare Access',
      heroPortraitSub: 'Central & State Benefits Directory',
      trustFeature1Desc: 'Benefits, eligibility criteria & required documents',
      trustFeature2Title: 'Official & Application Links Kept Separate',
      trustFeature2Desc: 'Verified government pages vs direct application portals',
      trustFeature3DescPrefix: 'Filter all',
      trustFeature3DescSuffix: 'schemes by state, level & need',
      browseAllCountPrefix: 'Browse All',
      browseAllCountSuffix: 'Schemes',
      verifiedOfficialListings: 'Verified Official Listings',
      featuredHeading: 'Featured Government Schemes',
      featuredSubPrefix: 'Highlighted programmes with verified official government portals. Browse all',
      featuredSubSuffix: 'schemes in our directory.',
      exploreAllSchemesBtn: 'Explore All Schemes',
      removeSavedAria: 'Remove from saved',
      saveSchemeAria: 'Save scheme',
      officialAndApplyVerified: 'Official & Apply Portal Verified',
      verifiedOfficialWebsite: 'Verified Official Website',
      catalogEntry: 'Catalog Entry',
      stateSectionEyebrow: 'Central & State Coverage',
      stateSectionTitle: 'Find Schemes by State or Union Territory',
      stateSectionDesc: 'Select Central schemes or choose your State / UT to view applicable citizen benefits.',
      chooseStateAria: 'Choose State or Union Territory',
      selectAnyStateOption: 'Select any State / UT...',
      allIndiaCentralOption: 'All India (Central Schemes)',
      viewStateSchemesBtn: 'View State Schemes',
      allIndiaCentralShort: 'All India (Central)',
      finderIntroEyebrow: 'Guided Eligibility Discovery',
      finderIntroTitle: 'Find Government Schemes You May Be Eligible For.',
      finderIntroDesc:
        'Answer a few basic questions about your age, state, occupation, household income, and education. Our transparent rule engine evaluates schemes line-by-line and separates matched schemes from pending criteria.',
      startFinderBtn: 'Start Eligibility Finder',
      checkRulesBtn: 'Check Specific Scheme Rules',
      finderHighlights: [
        { title: 'Rule-by-Rule Match', desc: 'Clear Matched / Missing / Unmatched breakdown' },
        { title: 'Document Checklist', desc: 'Track Aadhaar, income, domicile & UDID proofs' },
        { title: 'Zero Aadhaar Required', desc: 'Explore freely without submitting bank credentials' },
        { title: 'Official Portal Links', desc: 'Direct verified government URLs kept distinct' },
      ],
      simpleProcessEyebrow: 'Simple Process',
      howSteps: [
        {
          num: 'STEP 01',
          title: 'Discover Relevant Schemes',
          desc: 'Search across Central and State schemes by category, location, ministry, or guided citizen profile.',
        },
        {
          num: 'STEP 02',
          title: 'Understand Criteria & Documents',
          desc: 'Review plain-language benefits, transparent eligibility checks, and mandatory certificates.',
        },
        {
          num: 'STEP 03',
          title: 'Visit the Verified Official Portal',
          desc: 'Continue directly to the verified official government information page or application portal when ready.',
        },
      ],
      aboutEyebrow: 'About SchemeSaathi',
      aboutIndependentSuffix: 'SchemeSaathi is an independent informational discovery portal and is not affiliated with any government department.',
      browseDirectoryBtn: 'Browse Scheme Directory',
    },
    allSchemes: {
      pageTitle: 'All Government Schemes Directory',
      pageSubtitlePrefix: 'Search',
      pageSubtitleSuffix: 'Central and State welfare schemes by name, ministry, category, or beneficiary group. Official and application links open only when verified.',
      matchingSchemesSuffix: 'matching schemes',
      verifiedOfficialUrlsSuffix: 'verified official URLs',
      searchPlaceholder: 'Search by scheme name, department, ministry, or keyword...',
      searchAria: 'Search all government schemes',
      clearSearchAria: 'Clear search',
      filterDirectory: 'Filter Directory',
      reset: 'Reset',
      govLevel: 'Government Level',
      levelAll: 'All',
      levelCentral: 'Central',
      levelStateUt: 'State / UT',
      stateUtLabel: 'State / Union Territory',
      allIndiaCentral: 'All India (Central)',
      categoryLabel: 'Category',
      beneficiaryGroup: 'Beneficiary Group',
      allGroups: 'All Citizen Groups',
      portalVerification: 'Portal Verification',
      filterAll: 'All Schemes',
      filterVerifiedLinks: 'Verified Official Links',
      filterPendingResearch: 'Pending Research',
      needPersonalisedTitle: 'Need personalised matches?',
      needPersonalisedDesc: 'Enter your age, income, state, and occupation in our guided Eligibility Finder.',
      openFinderCta: 'Open Eligibility Finder →',
      catalogRecordsSuffix: 'catalog records',
      filtersBtn: 'Filters',
      sortAria: 'Sort schemes',
      sortVerifiedFirst: 'Sort: Verified First',
      sortNameAsc: 'Sort: Name (A–Z)',
      sortNameDesc: 'Sort: Name (Z–A)',
      filterSchemesTitle: 'Filter Schemes',
      closeFiltersAria: 'Close filters',
      zeroSchemesFound: '0 schemes found',
      sortByLabel: 'Sort by:',
      sortRelevanceVerified: 'Relevance & Verified First',
      sortSchemeAZ: 'Scheme Name (A–Z)',
      sortSchemeZA: 'Scheme Name (Z–A)',
      unableToLoadDir: 'Unable to Load Directory',
      verifiedOfficialAndApp: 'Verified Official & Application Portal',
      verifiedOfficialSource: 'Verified Official Source',
      officialLinkPending: 'Official link pending verification',
      removeSavedAriaPrefix: 'Remove from saved:',
      saveSchemeAriaPrefix: 'Save scheme:',
      errLoadDir: 'Unable to load government schemes.',
      errNetworkDir: 'Network error while loading the scheme directory.',
    },
    picker: {
      searchPrefix: 'Search all',
      searchSuffix: 'schemes by name, state, or ministry...',
      clearAria: 'Clear scheme search',
    },
    finder: {
      breadcrumb: 'Personalised Scheme Finder',
      title: 'Personalised Scheme Finder',
      subtitle: 'Answer a few quick questions to discover central and state schemes tailored to your profile.',
      stepOf: 'Step',
      completePct: 'Complete',
      stepPersonal: 'Personal',
      stepProfessional: 'Professional',
      stepFinancial: 'Financial',
      stepEducation: 'Education & Interests',
      personalHeading: 'Personal Details',
      personalSub: 'Used to match age limits, gender/disability provisions, and state domicile requirements.',
      fullName: 'Full Name',
      fullNamePlaceholder: 'Enter your full name',
      ageLabel: 'Age (Years)',
      agePlaceholder: 'e.g., 24',
      genderLabel: 'Gender',
      stateLabel: 'State / Union Territory',
      selectState: 'Select state',
      districtLabel: 'District / City',
      districtPlaceholder: 'e.g., Pune',
      areaTypeLabel: 'Area Type',
      socialCategoryLabel: 'Social Category (Optional)',
      pwdLabel: 'Person with Disability (PwD)',
      pwdHint: 'Optional — helps evaluate benchmark disability (40%+ / UDID) schemes accurately.',
      disabilityPctLabel: 'Disability Percentage (0–100%)',
      disabilityPctPlaceholder: 'e.g., 40',
      professionalHeading: 'Professional Profile',
      professionalSub: 'Select your primary occupation to highlight targeted subsidies, pensions, and livelihood schemes.',
      financialHeading: 'Financial Details',
      financialSub: 'Many scholarships, pensions, housing subsidies, and health assurance programmes depend on household income ceilings.',
      annualIncomeLabel: 'Annual Family Income (₹)',
      annualIncomePlaceholder: 'e.g., 310000',
      incomeCategoryLabel: 'Income Category',
      selectCategory: 'Select category',
      ewsLabel: 'I hold a valid EWS / BPL certificate',
      ewsHint: 'Optional — helps surface fee waiver and income-tested social protection benefits.',
      eduHeading: 'Education & Welfare Interests',
      eduSub: 'Tell us your academic background and applicable citizen groups.',
      highestEduLabel: 'Highest Education',
      selectQualification: 'Select qualification',
      currentEduLabel: 'Current Course / Status',
      currentEduPlaceholder: 'e.g., B.Tech 3rd Year',
      groupsLabel: 'Citizen Groups Applicable / Interested In',
      groupsHint: 'Select as many groups as apply—we never restrict recommendations to just one category.',
      categoriesLabel: 'Interested Scheme Categories',
      supportingHeading: 'Optional Supporting Confirmations',
      suppCatCert: 'Have valid Caste / Category certificate & 75% attendance record',
      suppLand: 'Have cultivable agricultural land record (7/12 Extract / Khatauni)',
      suppBusiness: 'Have business plan / equipment quotation ready for loan schemes',
      notesLabel: 'Additional Notes (Optional)',
      notesPlaceholder: 'Any specific goals (e.g., senior pension, assistive devices, dairy subsidy)...',
      saveAccountConsent: 'Save this profile to your SchemeSaathi account when signed in (no Aadhaar or bank details required).',
      previous: 'Previous',
      nextStep: 'Next Step',
      submitBtn: 'Find My Eligible Schemes',
      errName: 'Please enter your full name to personalise recommendations.',
      errAge: 'Please enter a valid age between 1 and 120 years.',
      errState: 'Please select your State or Union Territory.',
      errDistrict: 'Please enter your district or city.',
      errOccupation: 'Please choose your primary occupation.',
      errIncome: 'Please enter your approximate annual family income (enter 0 if none).',
      errIncomeCategory: 'Please select your household income category.',
      errEducation: 'Please select your highest educational qualification.',
    },
    recommendations: {
      title: 'Your Recommended Schemes',
      matchedFor: 'Matched for',
      perYear: '/yr',
      editProfile: 'Edit Citizen Profile',
      disclaimerLabel: 'Informational Guidance Only:',
      disclaimerBody:
        'Matches below are calculated automatically against your profile using official rule criteria. Final eligibility and approvals are determined solely by official government authorities.',
      kpiTotal: 'Total Schemes Reviewed',
      kpiEligible: 'Eligible',
      kpiPotential: 'More Information Required',
      kpiSaved: 'Saved Schemes',
      tabAll: 'All',
      savedBtn: 'Saved',
      saveBtn: 'Save Scheme',
      keyBenefits: 'Key Benefits',
      criteriaCheck: 'Criteria Check',
      matchedSuffix: 'matched',
      requiredDocuments: 'Required Documents',
      docsListed: 'documents listed',
      mandatorySuffix: 'mandatory',
      previewChecklist: 'Preview Checklist',
      emptyFilter: 'No schemes currently fall under this filter tab.',
      viewAllReviewed: 'View All Reviewed Schemes',
      filterPlaceholder: 'Filter matched schemes...',
      levelAria: 'Government level',
      allLevelsOption: 'All Levels (Central & State)',
      centralSchemesOption: 'Central Schemes',
      stateSchemesOption: 'State / UT Schemes',
      stateAria: 'State filter',
      categoryAria: 'Category filter',
      evaluatingText: 'Evaluating schemes against your profile...',
      forGroupsPrefix: 'For',
      verifyDocsOnPortal: 'Verify required documents on official portal',
      officialWebsitePrefix: 'Official Website:',
      errCompute: 'Could not compute personalized recommendations.',
      errNetwork: 'Network error while matching schemes against your profile.',
    },
    details: {
      breadcrumbSchemes: 'Schemes',
      targetGroupsLabel: 'Target Groups:',
      overviewTitle: 'Scheme Overview & Objectives',
      coreObjectives: 'Core Objectives',
      benefitsTitle: 'Benefits & Financial Assistance',
      eligibilityTitle: 'Eligibility Criteria',
      compareProfile: 'Compare With My Profile',
      documentsTitle: 'Required Documents',
      openChecklist: 'Open Interactive Checklist',
      howToApplyTitle: 'How to Apply',
      applicationWindow: 'Application Window',
      importantConditions: 'Important Conditions',
      yourStatus: 'Your Eligibility Status',
      matchedWord: 'matched',
      unmatchedWord: 'unmatched',
      missingInfoWord: 'missing info',
      primaryBenefit: 'Primary Benefit',
      documentReadiness: 'Document Readiness',
      readySuffix: 'Ready',
      checkDetailedElig: 'Check Detailed Eligibility',
      prepareChecklist: 'Prepare Document Checklist',
      applicationGuidance: 'Application Guidance',
      savedToPortal: 'Saved to Your Portal',
      saveScheme: 'Save Scheme',
      officialSourceLabel: 'Official Source',
      verifiedWord: 'Verified',
      loadingDetails: 'Loading scheme details...',
      notFoundText: 'The requested scheme could not be found in the dataset.',
      browseHintText: 'Please return to Home to browse available schemes.',
      pendingVerificationLabel: 'Pending Verification',
      verificationNoteLabel: 'Verification Note:',
      verificationNoticeLabel: 'Verification Notice:',
      verificationNoticeText: 'Confirm final eligibility criteria, benefit amounts, and required documents on the official government website before submitting an application.',
      deptMinistryHeading: 'Department & Ministry',
      ministryLabel: 'Ministry',
      relevantMinistryFallback: 'Relevant Central / State Ministry',
      implementingDeptLabel: 'Implementing Department',
      notSpecifiedFallback: 'Not specified in snapshot',
      coverageLevelLabel: 'Coverage & Level',
      applicationModeLabel: 'Application Mode',
      onlineOrNodalFallback: 'Online / Official Nodal Office',
      exclusionsTitle: 'Exclusions / Who May Not Qualify',
      docsNotListedFallback: 'Specific required documents were not listed in the dataset snapshot. Please confirm the required document list on the official portal.',
      stepsNotListedFallback: 'Detailed application steps were not listed in the dataset snapshot. Visit the official website or application portal links on the right for authoritative instructions.',
      faqHeading: 'Frequently Asked Questions',
      appPortalLabel: 'Application Portal:',
      guidelinePdfLabel: 'Official Guideline (PDF)',
    },
    eligibility: {
      title: 'Eligibility Checker',
      subtitle: 'Transparent rule-by-rule comparison against your active citizen profile.',
      editProfileInputs: 'Edit Profile Inputs',
      selectSchemeLabel: 'Select Government Scheme to Evaluate',
      kpiMatched: 'Matched Criteria',
      kpiUnmatched: 'Unmatched Criteria',
      kpiMissing: 'Missing Information',
      tableTitle: 'Rule-by-Rule Breakdown',
      overallLabel: 'Overall:',
      colCriterion: 'Criterion',
      colProfile: 'Your Profile',
      colRequirement: 'Scheme Requirement',
      colStatus: 'Status',
      colExplanation: 'Explanation',
      confirmExtraPrefix: 'Confirm supporting requirement:',
      nextStepLabel: 'Next Step:',
      nextStepConfirm: 'Always confirm final eligibility on',
      schemeDetailsBtn: 'Scheme Details',
      applicationGuideBtn: 'Application Guide',
      prepareDocsBtn: 'Prepare Documents',
      loadingCriteria: 'Loading scheme criteria...',
    },
    documents: {
      breadcrumb: 'Document Checklist',
      title: 'Document Preparation Checklist',
      subtitle: 'Track your readiness before visiting the official government website.',
      saveBtn: 'Save Checklist Progress',
      savedNoticePrefix: 'Checklist progress recorded',
      savedNoticeSuffix: 'ready. Sign in to sync progress with your account.',
      activeSchemeLabel: 'Active Scheme Checklist',
      readinessTitle: 'Readiness Progress',
      readyOfTotal: 'Ready',
      readyBadge: 'Ready',
      pendingBadge: 'Pending',
      howToObtain: 'How to obtain:',
      nextStripTitle: 'Next: 5-Step Application Guidance',
      nextStripSub: 'Follow these steps once your mandatory documents are marked ready.',
      openFullGuide: 'Open Full Guide',
      fiveSteps: [
        { num: '1', title: 'Register', desc: 'Create account on official website with mobile OTP.' },
        { num: '2', title: 'Fill Form', desc: 'Enter personal, income, and bank account details.' },
        { num: '3', title: 'Upload Proofs', desc: 'Attach clear PDF/JPG scans of ready documents.' },
        { num: '4', title: 'Verify & Submit', desc: 'Review entries carefully and save acknowledgement ID.' },
        { num: '5', title: 'Track Status', desc: 'Monitor approval updates directly on the official portal.' },
      ],
      loadingChecklist: 'Loading document checklist...',
      docsNotListedPrefix: 'Specific required documents were not listed in this dataset snapshot. Please verify required documents directly on the',
      officialPortalWord: 'official portal',
      officialWebsitePending: 'official government website (pending verification)',
    },
    guidance: {
      breadcrumb: 'Application Guidance',
      title: 'Step-by-Step Application Guidance',
      subtitle: 'Official application walkthrough tailored to',
      guidingForLabel: 'Guiding For Scheme',
      steps: [
        {
          num: '01',
          title: 'Visit the Official Government Website',
          desc: 'Confirm the browser address bar shows HTTPS and ends in .gov.in, .nic.in, or the official ministry URL before entering personal details.',
          tip: 'Bookmark the official portal directly rather than clicking sponsored search ads.',
        },
        {
          num: '02',
          title: 'Create or Verify Citizen Registration',
          desc: 'Register using an active mobile number and email address to generate your One-Time Registration (OTR) or Applicant ID. Keep your mobile handy for OTP verification.',
          tip: 'Use your own Aadhaar-linked mobile number so you receive SMS approval alerts directly.',
        },
        {
          num: '03',
          title: 'Complete Profile & Benefit Selection',
          desc: 'Enter personal, address, income, and occupation details accurately as printed on your official certificates before selecting your scheme.',
          tip: 'Ensure name spelling and date of birth match your Aadhaar card and bank passbook exactly.',
        },
        {
          num: '04',
          title: 'Upload Clear Supporting Documents',
          desc: 'Upload legible PDF or JPG scans within the portal file-size limit. Verify every mandatory certificate—such as domicile, income certificate, UDID, or land record—is current and readable.',
          tip: 'DigiLocker-verified copies are widely accepted on major central and state portals.',
        },
        {
          num: '05',
          title: 'Submit & Track Application Status',
          desc: 'Preview the entire form before final submission, then download the PDF acknowledgement receipt with your Application ID to monitor verification and DBT status.',
          tip: 'Keep a printed copy of the acknowledgement receipt for office verification.',
        },
      ],
      verifiedPortalBadge: 'Verified Official Website',
      readyTitle: 'Ready to Apply on the Official Website?',
      readyBodyPrefix: 'SchemeSaathi never collects government applications. Proceed directly to',
      readyBodySuffix: 'to complete official registration.',
      securityTitle: 'Security Notice:',
      securityBody:
        'Never pay unofficial intermediaries or share your OTP, ATM PIN, UPI PIN, or banking passwords with anyone claiming to guarantee scheme approval. Official government portals never ask for secret credentials by phone or chat.',
      loadingGuidance: 'Loading application guidance...',
      officialProcedurePrefix: 'Official Application Procedure',
      visitIndiaGov: 'Visit India.gov.in',
      guidelinePdfShort: 'Guideline PDF',
    },
    dashboard: {
      overview: 'Overview',
      myProfile: 'My Profile',
      recommendedSchemes: 'Recommended Schemes',
      savedSchemes: 'Saved Schemes',
      eligibilityHistory: 'Eligibility History',
      documentChecklist: 'Document Checklist',
      aiAssistant: 'AI Assistant',
      logout: 'Logout',
      namaste: 'Namaste',
      welcomeSub: 'Track your personalised scheme matches, saved programmes, and document readiness in one workspace.',
      profileCompletion: 'Profile Completion',
      updateProfile: 'Update Profile',
      viewMatched: 'View matched schemes →',
      openSaved: 'Open saved list →',
      continueChecklist: 'Continue checklist →',
      documentsReady: 'Documents Ready',
      topRecommended: 'Top Recommended Schemes',
      viewAll: 'View all',
      rulesMatched: 'rules matched',
      openDetails: 'Open Details',
      recentActivity: 'Recent Activity',
      noSavedYet: 'You have not saved any schemes yet.',
      browseRecommendations: 'Browse Recommendations',
      detailsBtn: 'Details',
      eligibilityBtn: 'Eligibility',
      colScheme: 'Scheme',
      colStatus: 'Status',
      colRulesMatched: 'Rules Matched',
      colChecked: 'Checked',
      colAction: 'Action',
      recheck: 'Re-check',
      signInRequiredTitle: 'Sign In Required for Citizen Workspace',
      signInRequiredDesc: 'Verify your email with a 6-digit OTP sign-in to access saved schemes, personalised eligibility history, and synced profile records.',
      signInRequiredBtn: 'Sign In with Email OTP',
      browserBookmarksSub: 'Bookmarked government schemes stored in this browser.',
      signInToSync: 'Sign In to Sync',
      citizenMember: 'Citizen Member',
      verifiedAccountBadge: 'Verified Citizen Account',
    },
    auth: {
      backToHome: 'Back to Home',
      portalTitle: 'SchemeSaathi Portal',
      portalSubtitle: 'Sign in to access your personalised scheme workspace.',
      setupTitle: 'Setup required:',
      setupBodySuffix: 'under Settings → Secrets to enable account authentication and database sync.',
      smtpSetupTitle: 'Gmail SMTP setup needed:',
      smtpSetupBody: 'Add GMAIL_USER and GMAIL_APP_PASSWORD under Settings → Secrets to deliver live 6-digit email OTP codes.',
      signIn: 'Login',
      register: 'Sign Up',
      emailLabel: 'Email Address',
      emailPlaceholder: 'you@example.in',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter your password',
      forgotPassword: 'Forgot password?',
      signInBtn: 'Login to SchemeSaathi',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'Enter your full name',
      createPasswordLabel: 'Create Password',
      minCharsPlaceholder: 'Minimum 6 characters',
      confirmPasswordLabel: 'Confirm Password',
      reenterPlaceholder: 'Re-enter your password',
      createAccountBtn: 'Create Citizen Account',
      resetTitle: 'Reset Your Password',
      resetSubtitle: 'Enter your registered email to receive recovery instructions.',
      sendResetBtn: 'Send Reset Instructions',
      backToSignIn: 'Back to Login',
      adminNote: 'Admin accounts use email sign-in',
      continueGuest: 'Continue as Guest →',
      errEmailPwd: 'Please enter both email address and password.',
      errRegisterFields: 'Enter full name, valid email, and a password of at least 6 characters.',
      errPwdMismatch: 'Passwords do not match. Please re-enter.',
      errForgotEmail: 'Please enter the email address associated with your account.',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      otpTitle: 'Verify Your Email Address',
      otpSubtitlePrefix: 'Enter the 6-digit OTP sent to',
      otpInputLabel: '6-Digit Verification OTP',
      otpInputPlaceholder: 'Enter 6-digit code',
      verifyOtpBtn: 'Verify OTP & Continue',
      resendOtpBtn: 'Resend OTP',
      resendWaitPrefix: 'Resend in',
      otpExpiresIn: 'Code expires in',
      otpExpiredNotice: 'This OTP has expired after 5 minutes. Request a new code below.',
      changeDetailsBtn: '← Edit details',
      errOtpLength: 'Please enter the complete 6-digit numeric OTP sent to your email.',
      otpSentSuccess: 'Verification code verified successfully.',
      welcomeHeading: 'Welcome to SchemeSaathi',
      welcomeDescription: 'Discover central and state government welfare schemes, check eligibility in minutes, and navigate straight to official government portals.',
      brandTagline: 'Discover · Understand · Apply',
      highlight1Title: 'Guided Eligibility & Document Checks',
      highlight1Desc: 'See matching schemes and required certificates tailored to your citizen profile.',
      highlight2Title: 'Official Government Portals Kept Distinct',
      highlight2Desc: 'Clear separation between verified official information pages and application links.',
      highlight3Title: 'Synced Personal Workspace',
      highlight3Desc: 'Bookmark schemes and track your verification readiness anytime.',
      cardLoginTitle: 'Citizen Portal Login',
      cardRegisterTitle: 'Create Your Account',
      cardRegisterSubtitle: 'Register to save schemes, check eligibility, and track your documents.',
      adminLoginBtn: 'Admin Login',
      adminTitle: 'Administrator Login',
      adminSubtitle: 'Sign in with your authorized administrator email to manage scheme records and verification.',
      adminBackCitizen: '← Back to Citizen Login',
      errNameRequired: 'Please enter your full name (at least 2 characters).',
      errValidEmail: 'Please enter a valid email address (for example, name@example.in).',
      errPasswordRequired: 'Please enter your password.',
      errPasswordMin: 'Create a password with at least 6 characters.',
      portalOverviewAria: 'SchemeSaathi Portal Overview',
      authModeAria: 'Authentication mode',
      footerPortalTitle: 'SchemeSaathi Citizen Information Portal',
      registryBadge: 'SchemeSaathi Registry',
      errResendOtp: 'Unable to resend OTP right now.',
      otpResentPrefix: 'A new 6-digit OTP has been sent to',
      errLoginFailed: 'Sign in failed. Please check your credentials.',
      errEmailVerifyRequired: 'Email verification is required to sign in.',
      errNetworkSignIn: 'Network error while signing in.',
      errRegFailed: 'Registration failed.',
      errConfirmEmailFallback: 'Check your email to confirm your account before signing in.',
      errNetworkReg: 'Network error while registering account.',
      errOtpVerifyInvalid: 'Invalid or expired verification code.',
      errNetworkOtpVerify: 'Network error while verifying OTP.',
      errOtpResendFailed: 'Could not resend verification code.',
      errNetworkOtpResend: 'Network error while resending OTP.',
      errResetInit: 'Could not initiate password reset.',
      errNetworkReset: 'Network error while sending reset email.',
    },
    admin: {
      title: 'SchemeSaathi Admin Console',
      subtitle: 'Registry Operations & Verification Workspace',
      viewCitizenPortal: 'View Citizen Portal',
      navDashboard: 'Dashboard',
      navManage: 'Manage Schemes',
      navAdd: 'Add New Scheme',
      navRules: 'Eligibility Rules',
      navVerify: 'Data Verification',
      navAnalytics: 'Analytics',
      adminRequiredBanner: 'Administrator sign-in is required to create, verify, delete, or import schemes.',
      signInAsAdmin: 'Sign In as Admin',
      kpiTotal: 'Total Schemes',
      kpiActive: 'Active Schemes',
      kpiPending: 'Pending Verify',
      kpiUsers: 'Total Users',
      kpiRecommendations: 'Recommendations',
      schemesByCategory: 'Schemes by Category',
      weeklyActivity: 'Weekly Recommendation Activity',
      ruleMatrixTitle: 'Active Rule Matrix Overview',
      verifyQueueTitle: 'Data Verification Queue',
      manageSchemesTitle: 'Manage Government Schemes',
      syncNote: 'Changes sync immediately across Search, Recommendations, and Eligibility Checker.',
      csvTemplate: 'CSV Template',
      importing: 'Importing...',
      importCsv: 'Import CSV',
      closeForm: 'Close Form',
      addScheme: 'Add Scheme',
      schemeNameLabel: 'Scheme Name *',
      categoryLabel: 'Category',
      officialUrlLabel: 'Official Portal URL *',
      saveBtn: 'Save',
      cancelBtn: 'Cancel',
      colName: 'Scheme Name',
      colCategory: 'Category',
      colState: 'State',
      colVerification: 'Verification',
      colStatus: 'Status',
      colActions: 'Actions',
      errMissingFields: 'Please enter both a scheme name and official portal URL.',
      okSchemeAdded: 'Scheme saved and marked Pending verification.',
      supabaseCardTitle: 'Supabase Connection',
      notConfigured: 'not configured',
      connectedReady: 'Connected (public.schemes ready)',
      setupRequired: 'Setup required',
      authApiLabel: 'Auth API',
      reachable: 'Reachable',
      unavailable: 'Unavailable',
      tableLabel: 'Table',
      exists: 'Exists',
      notCreatedYet: 'Not created yet',
      activeReadSource: 'Active Read Source',
      recheckBtn: 'Re-check',
      verifiedUrlsKpi: 'Verified URLs',
      manualReviewSuffix: 'manual review',
      officialUrlsVerifiedKpi: 'Official URLs Verified',
      applyPortalsVerifiedKpi: 'Apply Portals Verified',
      officialUrlInputLabel: 'Official Website URL',
      appUrlInputLabel: 'Application URL (optional)',
      appUrlPlaceholder: 'https://... (no PDFs)',
      editUrlsTitle: 'Edit URLs & Verification:',
      closeEditorAria: 'Close editor',
      officialUrlPlaceholder: 'https://example.gov.in (no myScheme)',
      appUrlPortalPlaceholder: 'https://... (portal only, no PDFs)',
      guidelineUrlLabel: 'Guideline PDF URL',
      statusLabel: 'Status',
      saving: 'Saving...',
      officialUrlPendingMeta: 'official_url pending',
      applyPortalVerifiedMeta: 'apply portal verified',
      applyStatusPrefix: 'apply:',
      editUrlsForAria: 'Edit URLs for',
      errUpdateUrls: 'Could not update scheme URLs.',
      okUpdatedUrlsPrefix: 'Updated URLs for',
      okUpdatedUrlsSuffix: 'in Supabase.',
      errSignInAdd: 'Please sign in with an administrator account to add schemes.',
      errAddFailed: 'Could not add scheme to Supabase.',
      errNetworkAdd: 'Network error while creating scheme.',
      errSignInUpdateUrls: 'Administrator sign-in required to update scheme URLs.',
      errNetworkUpdateUrls: 'Network error while updating scheme URLs.',
      errSignInStatus: 'Administrator sign-in required to update scheme status.',
      errUpdateStatus: 'Could not update scheme status.',
      errNetworkStatus: 'Network error while updating scheme status.',
      errSignInVerify: 'Administrator sign-in required to verify schemes.',
      errUpdateVerify: 'Could not update verification status.',
      errNetworkVerify: 'Network error while updating verification status.',
      errSignInDelete: 'Administrator sign-in required to delete schemes.',
      errDeleteFailed: 'Could not delete scheme.',
      okDeleted: 'Scheme deleted from Supabase.',
      errNetworkDelete: 'Network error while deleting scheme.',
      errSignInCsv: 'Administrator sign-in required to import CSV files.',
      errCsvFailed: 'CSV import failed.',
      errNetworkCsv: 'Network error during CSV upload.',
      errLoadSchemes: 'Unable to load government schemes dataset.',
      errNetworkLoadSchemes: 'Network error while fetching government schemes from the server.',
    },
    enums: {
      categories: {
        'Education & Scholarships': 'Education & Scholarships',
        'Agriculture & Farmers': 'Agriculture & Farmers',
        'Women & Child Welfare': 'Women & Child Welfare',
        'Employment & Skill Development': 'Employment & Skill Development',
        Healthcare: 'Healthcare',
        'Housing & Infrastructure': 'Housing & Infrastructure',
        'Senior Citizens': 'Senior Citizens',
        'Business & Entrepreneurship': 'Business & Entrepreneurship',
        'Disability & Social Security': 'Disability & Social Security',
      },
      categoryDescs: {
        'Education & Scholarships': 'Scholarships, financial aid and student support.',
        'Agriculture & Farmers': 'Farmer assistance, subsidies and agricultural support.',
        'Women & Child Welfare': 'Women empowerment and child development schemes.',
        'Employment & Skill Development': 'Job opportunities, training and skill development.',
        Healthcare: 'Medical assistance and health insurance schemes.',
        'Housing & Infrastructure': 'Housing support and rural development.',
        'Senior Citizens': 'Pension and welfare assistance.',
        'Business & Entrepreneurship': 'Loans, subsidies and startup assistance.',
        'Disability & Social Security': 'Assistive devices, pensions and disability welfare.',
      },
      groups: {
        'Senior Citizens': 'Senior Citizens',
        Students: 'Students',
        Farmers: 'Farmers',
        Women: 'Women',
        'Unemployed Citizens': 'Unemployed Citizens',
        Entrepreneurs: 'Entrepreneurs',
        'Economically Weaker Sections': 'Economically Weaker Sections',
        'Persons with Disabilities': 'Persons with Disabilities',
      },
      groupDescs: {
        'Senior Citizens': 'Pensions, health security and old-age assistance.',
        Students: 'Scholarships, fee reimbursement and academic aid.',
        Farmers: 'Income support, crop welfare and rural infrastructure.',
        Women: 'Direct benefit transfers, empowerment and maternity care.',
        'Unemployed Citizens': 'Wage employment, training and livelihood support.',
        Entrepreneurs: 'Collateral-free credit, micro-enterprise and startup aid.',
        'Economically Weaker Sections': 'Housing, healthcare and income-tested social protection.',
        'Persons with Disabilities': 'Assistive aids, UDID-linked support and accessibility.',
      },
      occupations: {
        Student: 'Student',
        Farmer: 'Farmer',
        'Salaried Employee': 'Salaried Employee',
        'Self-employed': 'Self-employed',
        Unemployed: 'Unemployed',
        'Business Owner': 'Business Owner',
        'Senior Citizen': 'Senior Citizen',
        Other: 'Other',
      },
      states: {
        'All India': 'All India',
        'Andaman and Nicobar Islands': 'Andaman and Nicobar Islands',
        'Andhra Pradesh': 'Andhra Pradesh',
        'Arunachal Pradesh': 'Arunachal Pradesh',
        Assam: 'Assam',
        Bihar: 'Bihar',
        Chandigarh: 'Chandigarh',
        Chhattisgarh: 'Chhattisgarh',
        'Dadra and Nagar Haveli and Daman and Diu': 'Dadra and Nagar Haveli and Daman and Diu',
        Delhi: 'Delhi',
        Goa: 'Goa',
        Gujarat: 'Gujarat',
        Haryana: 'Haryana',
        'Himachal Pradesh': 'Himachal Pradesh',
        'Jammu and Kashmir': 'Jammu and Kashmir',
        Jharkhand: 'Jharkhand',
        Karnataka: 'Karnataka',
        Kerala: 'Kerala',
        Ladakh: 'Ladakh',
        Lakshadweep: 'Lakshadweep',
        'Madhya Pradesh': 'Madhya Pradesh',
        Maharashtra: 'Maharashtra',
        Manipur: 'Manipur',
        Meghalaya: 'Meghalaya',
        Mizoram: 'Mizoram',
        Nagaland: 'Nagaland',
        Odisha: 'Odisha',
        Puducherry: 'Puducherry',
        Punjab: 'Punjab',
        Rajasthan: 'Rajasthan',
        Sikkim: 'Sikkim',
        'Tamil Nadu': 'Tamil Nadu',
        Telangana: 'Telangana',
        Tripura: 'Tripura',
        'Uttar Pradesh': 'Uttar Pradesh',
        Uttarakhand: 'Uttarakhand',
        'West Bengal': 'West Bengal',
      },
      levels: {
        Central: 'Central',
        State: 'State',
        'State / UT': 'State / UT',
      },
      applicationModes: {
        Online: 'Online',
        Offline: 'Offline',
        'Online / Offline': 'Online / Offline',
        'Online / Official Nodal Office': 'Online / Official Nodal Office',
      },
      socialCategories: {
        General: 'General',
        OBC: 'OBC',
        SC: 'SC',
        ST: 'ST',
        'Prefer not to say': 'Prefer not to say',
      },
      incomeCategories: {
        'Below Poverty Line (BPL)': 'Below Poverty Line (BPL)',
        'Economically Weaker (Up to ₹2.5L)': 'Economically Weaker (Up to ₹2.5L)',
        'Middle Income (₹2.5L – ₹8L)': 'Middle Income (₹2.5L – ₹8L)',
        'Above ₹8L': 'Above ₹8L',
      },
      educations: {
        'Below Class 10': 'Below Class 10',
        'Class 10': 'Class 10',
        'Class 12 / Diploma': 'Class 12 / Diploma',
        Undergraduate: 'Undergraduate',
        Postgraduate: 'Postgraduate',
      },
      areaTypes: {
        Urban: 'Urban',
        Rural: 'Rural',
      },
      genders: {
        Male: 'Male',
        Female: 'Female',
        Other: 'Other',
        'Prefer not to say': 'Prefer not to say',
      },
      eligibilityStatus: {
        eligible: 'Eligible',
        potential: 'More Information Required',
        'not-eligible': 'Not Eligible',
      },
      ruleStatus: {
        matched: 'Matched',
        unmatched: 'Not Matched',
        missing: 'Missing Info',
      },
      verification: {
        Verified: 'Verified',
        Pending: 'Pending',
      },
      days: { Mon: 'Mon', Tue: 'Tue', Wed: 'Wed', Thu: 'Thu', Fri: 'Fri', Sat: 'Sat', Sun: 'Sun' },
    },
    notifications: [
      {
        id: 'n1',
        title: 'Old Age Pension (IGNOAPS)',
        description: 'Monthly pension guidance for eligible senior citizens (60+)',
        targetRoute: '#/schemes/nsap-ignoaps',
      },
      {
        id: 'n2',
        title: 'PM-KISAN Samman Nidhi',
        description: 'Review landholding & e-KYC requirements on the official portal',
        targetRoute: '#/eligibility/pm-kisan',
      },
      {
        id: 'n3',
        title: 'ADIP Scheme for PwD',
        description: 'Assistive device eligibility & UDID document checklist',
        targetRoute: '#/documents/sadppfaa',
      },
      {
        id: 'n4',
        title: 'Post-Matric Scholarship',
        description: 'Check eligibility rules and official application procedure',
        targetRoute: '#/schemes/csspostmsossi',
      },
    ],
    faq: [
      {
        q: 'Is SchemeSaathi a government website?',
        a: 'No. SchemeSaathi is an independent informational platform created to help citizens discover schemes more easily. It is not affiliated with or operated by the Government of India.',
      },
      {
        q: 'How are schemes recommended?',
        a: 'Recommendations are matched against the profile attributes you enter—such as state, age, occupation, education, social category, disability status, and family income—compared with published scheme eligibility rules.',
      },
      {
        q: 'Are recommendations official approvals?',
        a: 'No. All recommendations and eligibility checks are informational guidance only. Final eligibility and application approval are determined solely by the relevant government authorities.',
      },
      {
        q: 'What documents are required?',
        a: 'Commonly required documents include identity proof, address proof, income certificate, bank passbook, and category, UDID, or education certificates depending on the scheme. Use our Document Checklist page to prepare.',
      },
      {
        q: 'Can I use the platform in Hindi or Marathi?',
        a: 'Yes. Use the language selector in the top utility bar or inside the SchemeSaathi AI Assistant to switch between English, हिंदी (Hindi), and मराठी (Marathi).',
      },
    ],
    resources: [
      { name: 'National Portal of India (India.gov.in)', description: 'Central gateway to Indian government services', url: 'https://www.india.gov.in/' },
      { name: 'SchemeSaathi Application Guide', description: 'Step-by-step official application guidance & checklists', url: '#/guidance' },
      { name: 'DigiLocker', description: 'Digital document wallet for verified certificates', url: 'https://www.digilocker.gov.in/' },
      { name: 'UMANG', description: 'Unified Mobile Application for New-age Governance', url: 'https://web.umang.gov.in/' },
    ],
  },

  hi: {
    meta: {
      pageTitle: 'स्कीमसाथी — सरकारी लाभों का आपका प्रवेश द्वार',
      languageName: 'हिंदी',
    },
    common: {
      home: 'होम',
      backToHome: 'होम पर वापस जाएं',
      close: 'बंद करें',
      dismiss: 'हटाएं',
      cancel: 'रद्द करें',
      save: 'सहेजें',
      edit: 'संपादित करें',
      delete: 'हटाएं',
      loading: 'लोड हो रहा है...',
      retry: 'पुनः प्रयास करें',
      optional: 'वैकल्पिक',
      mandatory: 'अनिवार्य',
      required: 'आवश्यक',
      allIndia: 'संपूर्ण भारत',
      notProvided: 'उपलब्ध नहीं',
      noSchemesLoaded: 'कोई योजना लोड नहीं हुई',
      connectSupabaseHint: 'वर्तमान में सूची में कोई सरकारी योजना उपलब्ध नहीं है। कृपया पुनः प्रयास करें या बैकएंड कॉन्फ़िगरेशन जांचें।',
      lastVerified: 'अंतिम सत्यापन',
      source: 'स्रोत',
      verified: 'सत्यापित',
      pending: 'लंबित',
      active: 'सक्रिय',
      inactive: 'निष्क्रिय',
      viewDetails: 'विवरण देखें',
      checkEligibility: 'पात्रता जांचें',
      documents: 'दस्तावेज़',
      applicationGuide: 'आवेदन मार्गदर्शिका',
      applyOfficialWebsite: 'आधिकारिक वेबसाइट पर आवेदन करें',
      themeLight: 'लाइट',
      themeDark: 'डार्क',
      switchedToDark: 'डार्क मोड चालू किया गया',
      switchedToLight: 'लाइट मोड चालू किया गया',
      signInToSaveProfile: 'अपनी नागरिक प्रोफ़ाइल स्थायी रूप से सहेजने के लिए साइन इन करें।',
      profileSaved: 'नागरिक प्रोफ़ाइल सहेजी गई।',
      signInToSaveSchemes: 'योजनाओं को अपने खाते में सहेजने के लिए कृपया साइन इन करें।',
      signInToSyncDocs: 'चेकलिस्ट प्रगति को अपने खाते में सहेजने के लिए साइन इन करें।',
      more: 'और',
      yes: 'हाँ',
      no: 'नहीं',
      breadcrumb: 'नेविगेशन पथ',
      translatingDetails: 'योजना का पूरा विवरण हिंदी में अनुवादित किया जा रहा है...',
      translationKeyHint: 'लाइव योजना अनुवाद के लिए सर्वर पर GEMINI_API_KEY आवश्यक है।',
      originalEnglishPrefix: 'अंग्रेजी नाम:',
      previous: 'पिछला',
      next: 'अगला',
      page: 'पृष्ठ',
      showing: 'दिखाई जा रही हैं',
      of: 'में से',
      resetAndRetry: 'रीसेट करें और पुनः प्रयास करें',
      urlPendingVerification: 'आधिकारिक URL सत्यापन लंबित है',
    },
    header: {
      skipToMain: 'मुख्य सामग्री पर जाएं',
      accessibility: 'सुगम्यता',
      contactUs: 'संपर्क करें',
      helpCentre: 'सहायता केंद्र',
      decreaseFont: 'फ़ॉन्ट आकार घटाएं',
      resetFont: 'फ़ॉन्ट आकार रीसेट करें',
      increaseFont: 'फ़ॉन्ट आकार बढ़ाएं',
      selectLanguage: 'भाषा चुनें',
      signIn: 'साइन इन',
      register: 'पंजीकरण',
      brandTagline: 'नागरिक लाभ खोज मंच',
      citizenPortalTagline: 'नागरिक पोर्टल',
      navHome: 'होम',
      navAllSchemes: 'सभी योजनाएं',
      navEligibilityFinder: 'पात्रता खोजक',
      navFinder: 'योजनाएं खोजें',
      navCategories: 'श्रेणियाँ',
      navSavedSchemes: 'सहेजी गई योजनाएं',
      navAbout: 'हमारे बारे में',
      navRecommendations: 'सुझाव',
      navEligibility: 'पात्रता जांच',
      navDocuments: 'दस्तावेज़ सूची',
      navGuidance: 'आवेदन मार्गदर्शिका',
      notifications: 'सूचनाएं',
      markAllRead: 'सभी पढ़ी हुई चिह्नित करें',
      appearance: 'दिखावट',
      light: 'लाइट',
      dark: 'डार्क',
      fontScale: 'फ़ॉन्ट आकार',
      reset: 'रीसेट',
      citizenSupport: 'नागरिक सहायता',
      helplineLabel: 'संदर्भ हेल्पलाइन',
      hoursLabel: 'समय: सोम–शनि, सुबह 9:00 – शाम 6:00 बजे',
      askAiAssistant: 'एआई योजना सहायक से पूछें',
      accountMenu: 'खाता मेनू',
      citizenDashboard: 'नागरिक डैशबोर्ड',
      recommendations: 'सुझाव',
      adminConsole: 'प्रशासक कंसोल',
      signOutSwitch: 'साइन आउट / बदलें',
      logout: 'लॉग आउट',
      login: 'लॉग इन',
      getStarted: 'शुरू करें',
      dashboardShort: 'डैशबोर्ड',
      adminShort: 'प्रशासक',
      signInRegister: 'साइन इन / पंजीकरण',
      toggleNav: 'नेविगेशन मेनू खोलें/बंद करें',
      toggleThemeLight: 'लाइट मोड में बदलें',
      toggleThemeDark: 'डार्क मोड में बदलें',
      displaySettings: 'प्रदर्शन सेटिंग्स',
      helpAndSupport: 'सहायता और समर्थन',
      languageLabel: 'भाषा',
      portalContextBadge: 'भारतीय नागरिक कल्याण योजना खोज पोर्टल',
      primaryNavAria: 'मुख्य नेविगेशन',
    },
    footer: {
      informationalNoticeLabel: 'सूचनात्मक नोटिस:',
      compactNotice:
        'स्कीमसाथी एक स्वतंत्र सूचनात्मक पोर्टल है और आधिकारिक सरकारी वेबसाइट नहीं है। विवरण हमेशा आधिकारिक .gov.in / .nic.in पोर्टल पर सत्यापित करें।',
      home: 'होम',
      faq: 'अक्सर पूछे जाने वाले प्रश्न',
      applicationGuide: 'आवेदन मार्गदर्शिका',
      copyright: '© 2026 स्कीमसाथी',
      brandSub: 'सरकारी लाभों का आपका प्रवेश द्वार',
      about:
        'भारतीय नागरिकों को केंद्र और राज्य कल्याण योजनाएं खोजने, पारदर्शी रूप से पात्रता जांचने और आधिकारिक आवेदन दस्तावेज़ तैयार करने में मदद।',
      independentBadge: 'स्वतंत्र नागरिक योजना खोज पोर्टल',
      platformHeading: 'मंच',
      supportHeading: 'सहायता एवं पहुँच',
      officialResourcesHeading: 'आधिकारिक संसाधन',
      finderLink: 'व्यक्तिगत योजना खोजक',
      recommendationsLink: 'सुझाव डैशबोर्ड',
      eligibilityLink: 'पात्रता जांच',
      documentsLink: 'दस्तावेज़ सूची',
      guidanceLink: 'आवेदन मार्गदर्शन',
      dashboardLink: 'नागरिक डैशबोर्ड',
      faqLink: 'अक्सर पूछे जाने वाले प्रश्न',
      aiLink: 'एआई योजना सहायक',
      authLink: 'नागरिक साइन इन / पंजीकरण',
      adminLink: 'प्रशासक कंसोल',
      helpline: 'नागरिक हेल्पलाइन (संदर्भ): 1800-11-XXXX',
      hours: 'सहायता समय: सोम–शनि, सुबह 9:00 – शाम 6:00 बजे',
      fullDisclaimer:
        'अस्वीकरण: स्कीमसाथी एक सूचनात्मक मंच है और भारत सरकार या किसी राज्य सरकार से संबद्ध नहीं है। आवेदन हमेशा आधिकारिक .gov.in या .nic.in पोर्टल पर ही जमा करें।',
      exploreSchemesHeading: 'योजनाएं देखें',
      helpPoliciesHeading: 'सहायता एवं नीतियाँ',
      privacyLink: 'गोपनीयता नीति',
      termsLink: 'नियम एवं शर्तें',
      disclaimerLink: 'अस्वीकरण',
      catalogLicensePrefix: 'मुख्य योजना सूची',
      catalogLicenseMid: 'रिकॉर्ड, स्नैपशॉट',
      catalogLicenseSuffix: 'CC BY 4.0 लाइसेंस के अंतर्गत — श्रेय: SmartDuke Technologies। आधिकारिक एवं आवेदन लिंक सक्रिय करने से पहले जांचे जाते हैं।',
      compactCatalogPrefix: 'सूची',
      datasetSourceShort: 'डेटासेट स्रोत',
      datasetSourceFull: 'भारतीय सरकारी योजनाएं 2025 (Hugging Face)',
      closeDialogAria: 'संवाद बंद करें',
      privacyTitle: 'गोपनीयता एवं डेटा सुरक्षा सूचना',
      privacyBody: [
        'स्कीमसाथी नागरिकों को आधार संख्या, बैंक खाता विवरण या वित्तीय क्रेडेंशियल लिए बिना योजनाएं खोजने और पात्रता जांचने की सुविधा देता है।',
        'खाता बनाते समय आपके सहेजे गए कार्यक्रम, दस्तावेज़ सूची और प्रोफ़ाइल को सिंक करने के लिए केवल 6-अंकीय ईमेल OTP से सत्यापन किया जाता है।',
        'आप बिना अनिवार्य पंजीकरण के भी योजनाएं देख सकते हैं और ब्राउज़र में बुकमार्क सहेज सकते हैं।',
      ],
      termsTitle: 'उपयोग की शर्तें',
      termsBody: [
        'स्कीमसाथी एक स्वतंत्र सूचनात्मक पोर्टल है, जिसे नागरिकों को केंद्र और राज्य कल्याण योजनाओं की जानकारी आसानी से समझने में मदद करने के लिए बनाया गया है।',
        'पात्रता मिलान और सारांश प्रकाशित योजना मानदंडों पर आधारित सूचनात्मक मार्गदर्शन हैं। अंतिम पात्रता, आवेदन स्वीकृति और लाभ वितरण का निर्णय केवल संबंधित सरकारी विभाग करते हैं।',
        'कोई भी आवेदन जमा करने से पहले हमेशा सत्यापित .gov.in या .nic.in पोर्टल पर वर्तमान दिशानिर्देश और अंतिम तिथियाँ जांचें।',
      ],
      disclaimerTitle: 'स्वतंत्र मंच अस्वीकरण',
      disclaimerBody: [
        'स्कीमसाथी भारत सरकार या किसी राज्य सरकार की आधिकारिक वेबसाइट नहीं है और न ही किसी मंत्रालय या प्राधिकरण से संबद्ध है।',
        'आधिकारिक वेबसाइट लिंक सत्यापित सरकारी सूचना पृष्ठ खोलते हैं; सीधे आवेदन बटन तभी दिखते हैं जब आधिकारिक ऑनलाइन पोर्टल की पुष्टि हो चुकी हो। ऑफ़लाइन या लंबित शोध वाली योजनाओं की पुष्टि संबंधित विभाग कार्यालय से करें।',
      ],
    },
    assistant: {
      title: 'स्कीमसाथी एआई सहायक',
      subtitle: 'बहुभाषी नागरिक मार्गदर्शन',
      greeting:
        'नमस्ते! मैं आपको सरकारी योजनाएं खोजने, पात्रता शर्तों को समझने, दस्तावेज़ तैयार करने और आधिकारिक आवेदन प्रक्रिया जानने में मदद कर सकता हूँ।',
      placeholder: 'योजनाओं, पात्रता या दस्तावेज़ों के बारे में पूछें...',
      thinking: 'सत्यापित योजना मार्गदर्शन जांचा जा रहा है...',
      clearConversation: 'बातचीत साफ़ करें',
      closeAssistant: 'सहायक बंद करें',
      sendMessage: 'संदेश भेजें',
      toggleLabel: 'एआई सहायक खोलें/बंद करें',
      triggerLabel: 'एआई सहायक',
      languageSelectLabel: 'सहायक भाषा',
      roleLabel: 'भूमिका',
      roleGuide: 'योजना मार्गदर्शक',
      roleEligibility: 'पात्रता विश्लेषक',
      roleDocuments: 'दस्तावेज़ प्रशिक्षक',
      modeLabel: 'गति',
      modeFast: 'तेज़ (Flash-Lite)',
      modeBalanced: 'संतुलित (Helium)',
      modeDetailed: 'विस्तृत (Helium High)',
      suggestedPrompts: [
        'वरिष्ठ नागरिक पेंशन?',
        'दिव्यांगजन सहायता?',
        'किसान और ग्रामीण रोजगार?',
        'मेरे लिए पात्रता?',
      ],
      errorGeneric: 'अभी एआई सहायक से संपर्क नहीं हो पा रहा है। कृपया थोड़ी देर बाद पुनः प्रयास करें।',
      errorNetwork: 'स्कीमसाथी एआई सहायक से संपर्क करते समय नेटवर्क त्रुटि हुई। कृपया कनेक्शन जांचें और पुनः प्रयास करें।',
      errorMissingKey:
        'एआई सहायक उपलब्ध नहीं है क्योंकि सर्वर पर GEMINI_API_KEY कॉन्फ़िगर नहीं है। कृपया इसे Settings → Secrets में जोड़ें और सर्वर पुनः प्रारंभ करें।',
      configNoticeTitle: 'एपीआई कॉन्फ़िगरेशन आवश्यक',
      configNoticeBody:
        'सर्वर पर अभी GEMINI_API_KEY सेट नहीं है। लाइव उत्तर पाने के लिए इसे Settings → Secrets में कॉन्फ़िगर करें।',
      freeTierNote: 'Gemini Helium और Flash-Lite का उपयोग हो रहा है।',
      multiTurnHint: 'आगे के प्रश्न इस बातचीत का संदर्भ याद रखते हैं।',
      copyLabel: 'उत्तर कॉपी करें',
      copiedLabel: 'कॉपी हो गया',
    },
    home: {
      heroBadge: 'नागरिक कल्याण योजना खोज पोर्टल',
      heroTitle: 'सरकारी योजनाएं खोजें। अपने हक के लाभ पाएं।',
      heroDesc:
        'सरकारी योजनाओं को समझें, अपनी पात्रता जांचें और एक ही स्थान पर संबंधित आधिकारिक जानकारी व आवेदन पोर्टल तक पहुँचें।',
      heroCta1: 'मेरी योजनाएं खोजें',
      heroCta2: 'सभी योजनाएं देखें',
      heroFeature1: 'सरल भाषा में मार्गदर्शन',
      heroFeature2: 'आधिकारिक पोर्टल लिंक',
      heroFeature3: 'EN / हिंदी / मराठी',
      heroImgAlt: 'लैपटॉप पर सरकारी कल्याण योजनाएं देखता हुआ भारतीय नागरिक',
      heroFallbackTitle: 'स्कीमसाथी नागरिक पोर्टल',
      heroFallbackDesc: 'भारत भर में केंद्र और राज्य कल्याण योजनाओं की एकीकृत खोज।',
      cardActiveSchemes: 'सक्रिय योजनाएं',
      cardEligibilityTitle: 'नियम-दर-नियम',
      cardEligibilitySub: 'पात्रता जांच',
      cardDocTitle: '5-चरणीय',
      cardDocSub: 'दस्तावेज़ मार्गदर्शिका',
      popoverSchemesTitle: 'सक्रिय कल्याण योजनाएं',
      popoverSchemesBody:
        'शिक्षा, कृषि, स्वास्थ्य, आवास, महिला कल्याण, दिव्यांग सहायता और उद्यमिता से जुड़ी केंद्र एवं राज्य योजनाएं—सीधे आधिकारिक .gov.in पोर्टल से जुड़ी हुई।',
      popoverSchemesCta: 'योजना निर्देशिका देखें',
      popoverEligTitle: 'पारदर्शी पात्रता मिलान',
      popoverEligBody:
        'अपनी आयु, राज्य, व्यवसाय, शिक्षा, सामाजिक वर्ग, दिव्यांगता स्थिति और पारिवारिक आय की तुलना प्रत्येक योजना की शर्तों से करें।',
      popoverEligCta: 'पात्रता जांच खोलें',
      popoverDocTitle: 'इंटरैक्टिव दस्तावेज़ सूची',
      popoverDocBody:
        'आधार, निवास प्रमाण पत्र, आय प्रमाण पत्र, बैंक पासबुक, यूडीआईडी और वर्ग प्रमाण पत्र की तैयारी ट्रैक करें।',
      popoverDocCta: 'दस्तावेज़ तैयार करें',
      searchTitle: 'अपने लिए सही सरकारी योजना खोजें',
      searchSubtitle: 'अपनी आवश्यकताओं के अनुरूप सत्यापित केंद्र और राज्य योजनाएं खोजें।',
      showingCount: 'दिखाई जा रही हैं',
      ofActive: 'में से',
      searchPlaceholder: 'योजना का नाम, मंत्रालय या कीवर्ड से खोजें...',
      citizenGroupLabel: 'नागरिक समूह:',
      popularLabel: 'लोकप्रिय:',
      popularTags: [
        { key: 'Scholarship', label: 'छात्रवृत्ति' },
        { key: 'Farmer', label: 'किसान' },
        { key: 'Women', label: 'महिला' },
        { key: 'Employment', label: 'रोजगार' },
        { key: 'Health', label: 'स्वास्थ्य' },
        { key: 'Business', label: 'व्यवसाय' },
      ],
      allStates: 'सभी राज्य',
      allAgeGroups: 'सभी आयु वर्ग',
      age18_25: '18–25 वर्ष',
      age26_59: '26–59 वर्ष',
      age60Plus: '60+ वरिष्ठ नागरिक',
      allOccupations: 'सभी व्यवसाय',
      anyIncome: 'कोई भी आय',
      income25L: '₹2.5 लाख तक',
      income8L: '₹8 लाख तक',
      incomeNoLimit: 'कोई आय सीमा नहीं',
      anyEducation: 'कोई भी शिक्षा',
      eduClass10: 'कक्षा 10+',
      eduGraduate: 'स्नातक',
      eduAny: 'कोई न्यूनतम सीमा नहीं',
      allCategories: 'सभी श्रेणियाँ',
      resetFilters: 'फ़िल्टर रीसेट करें',
      loadingSchemes: 'सरकारी योजनाएं लोड हो रही हैं...',
      connectionRequired: 'योजना सूची अनुपलब्ध',
      retryConnection: 'पुनः प्रयास करें',
      noSchemesMatch: 'चयनित फ़िल्टर से कोई योजना मेल नहीं खाती',
      noSchemesMatchHint: 'सभी उपलब्ध योजनाएं देखने के लिए खोज शब्द बदलें या फ़िल्टर रीसेट करें।',
      showAllActive: 'सभी सक्रिय योजनाएं दिखाएं',
      keyBenefit: 'मुख्य लाभ',
      browseCategoriesTitle: 'श्रेणी के अनुसार योजनाएं देखें',
      browseCategoriesSub: 'नागरिक जीवन चरण और सहायता क्षेत्र के अनुसार कल्याण लाभ खोजें।',
      discoverGroupsTitle: 'नागरिक समूह के अनुसार खोजें',
      discoverGroupsSub:
        'कई योजनाएं एक से अधिक समूहों के लिए होती हैं—अपनी खोज सीमित किए बिना कोई भी समूह चुनें।',
      schemeSingular: 'योजना',
      schemePlural: 'योजनाएं',
      howItWorksTitle: 'स्कीमसाथी कैसे काम करता है',
      howItWorksSub: 'प्रोफ़ाइल खोज से आधिकारिक सरकारी वेबसाइट तक चार सरल चरण।',
      steps: [
        {
          step: '01',
          title: 'अपनी नागरिक प्रोफ़ाइल बनाएं',
          desc: 'आयु, राज्य, व्यवसाय, शिक्षा और पारिवारिक आय जैसी बुनियादी जानकारी दर्ज करें।',
        },
        {
          step: '02',
          title: 'उपयुक्त योजनाएं पाएं',
          desc: 'पात्र, संभावित रूप से पात्र और अपात्र श्रेणियों में व्यक्तिगत सुझाव देखें।',
        },
        {
          step: '03',
          title: 'पात्रता नियम जांचें',
          desc: 'अपनी प्रोफ़ाइल के साथ प्रत्येक योजना की शर्तों की पारदर्शी तुलना करें।',
        },
        {
          step: '04',
          title: 'तैयारी करें और आधिकारिक आवेदन करें',
          desc: 'दस्तावेज़ सूची तैयार करें और सीधे आधिकारिक .gov.in वेबसाइट पर जाएं।',
        },
      ],
      whyChooseTitle: 'स्कीमसाथी क्यों चुनें',
      whyChooseSub: 'स्पष्टता, सुगम्यता और भरोसेमंद जनहित मार्गदर्शन के लिए बनाया गया।',
      whyFeatures: [
        {
          title: 'सरल भाषा में सारांश',
          desc: 'जटिल सरकारी नियमों को आसान लाभ और पात्रता बिंदुओं में समझाया गया है।',
        },
        {
          title: 'नियम-दर-नियम पारदर्शिता',
          desc: 'हमेशा जानें कि कोई योजना क्यों मेल खाती है, कहाँ कमी है या कौन-सी जानकारी आवश्यक है।',
        },
        {
          title: 'बहुभाषी अनुभव',
          desc: 'पूरे मंच और एआई चैट में अंग्रेजी, हिंदी और मराठी के बीच आसानी से बदलें।',
        },
        {
          title: 'संवेदनशील डेटा संग्रह नहीं',
          desc: 'आधार संख्या, ओटीपी या बैंक विवरण दिए बिना योजनाएं खोजें।',
        },
        {
          title: 'सीधे आधिकारिक पोर्टल लिंक',
          desc: 'हर योजना कार्ड सीधे सत्यापित .gov.in या .nic.in वेबसाइट से जुड़ता है।',
        },
      ],
      officialResourcesTitle: 'आधिकारिक सरकारी संसाधन',
      officialResourcesSub: 'प्रमुख भारतीय डिजिटल शासन पोर्टल सीधे खोलें।',
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqSub: 'स्कीमसाथी आपकी योजना खोज में कैसे मदद करता है, इसके त्वरित उत्तर।',
      closeCardDetails: 'कार्ड विवरण बंद करें',
      searchSchemesBtn: 'योजनाएं खोजें',
      heroPortraitTitle: 'नागरिक कल्याण पहुँच',
      heroPortraitSub: 'केंद्र एवं राज्य लाभ निर्देशिका',
      trustFeature1Desc: 'लाभ, पात्रता मानदंड और आवश्यक दस्तावेज़',
      trustFeature2Title: 'आधिकारिक और आवेदन लिंक अलग-अलग',
      trustFeature2Desc: 'सत्यापित सरकारी सूचना पृष्ठ बनाम सीधे आवेदन पोर्टल',
      trustFeature3DescPrefix: 'सभी',
      trustFeature3DescSuffix: 'योजनाओं को राज्य, स्तर व आवश्यकता अनुसार फ़िल्टर करें',
      browseAllCountPrefix: 'सभी',
      browseAllCountSuffix: 'योजनाएं देखें',
      verifiedOfficialListings: 'सत्यापित आधिकारिक सूचियाँ',
      featuredHeading: 'प्रमुख सरकारी योजनाएं',
      featuredSubPrefix: 'सत्यापित आधिकारिक सरकारी पोर्टल वाली प्रमुख योजनाएं। निर्देशिका में सभी',
      featuredSubSuffix: 'योजनाएं देखें।',
      exploreAllSchemesBtn: 'सभी योजनाएं देखें',
      removeSavedAria: 'सहेजी गई सूची से हटाएं',
      saveSchemeAria: 'योजना सहेजें',
      officialAndApplyVerified: 'आधिकारिक व आवेदन पोर्टल सत्यापित',
      verifiedOfficialWebsite: 'सत्यापित आधिकारिक वेबसाइट',
      catalogEntry: 'सूची प्रविष्टि',
      stateSectionEyebrow: 'केंद्र और राज्य कवरेज',
      stateSectionTitle: 'राज्य या केंद्र शासित प्रदेश के अनुसार योजनाएं खोजें',
      stateSectionDesc: 'लागू नागरिक लाभ देखने के लिए केंद्रीय योजनाएं या अपना राज्य / केंद्र शासित प्रदेश चुनें।',
      chooseStateAria: 'राज्य या केंद्र शासित प्रदेश चुनें',
      selectAnyStateOption: 'कोई राज्य / केंद्र शासित प्रदेश चुनें...',
      allIndiaCentralOption: 'संपूर्ण भारत (केंद्रीय योजनाएं)',
      viewStateSchemesBtn: 'राज्य योजनाएं देखें',
      allIndiaCentralShort: 'संपूर्ण भारत (केंद्रीय)',
      finderIntroEyebrow: 'निर्देशित पात्रता खोज',
      finderIntroTitle: 'वे सरकारी योजनाएं खोजें जिनके लिए आप पात्र हो सकते हैं।',
      finderIntroDesc:
        'अपनी आयु, राज्य, व्यवसाय, पारिवारिक आय और शिक्षा के बारे में कुछ आसान प्रश्नों के उत्तर दें। हमारा पारदर्शी नियम इंजन योजनाओं का क्रमबद्ध मूल्यांकन करता है।',
      startFinderBtn: 'पात्रता खोजक शुरू करें',
      checkRulesBtn: 'विशिष्ट योजना नियम जांचें',
      finderHighlights: [
        { title: 'नियम-दर-नियम मिलान', desc: 'मेल खाए / अधूरे / अमेल बिंदुओं का स्पष्ट विवरण' },
        { title: 'दस्तावेज़ सूची', desc: 'आधार, आय, निवास व यूडीआईडी प्रमाण पत्र ट्रैक करें' },
        { title: 'आधार संख्या आवश्यक नहीं', desc: 'बैंक विवरण दिए बिना निश्चिंत होकर योजनाएं खोजें' },
        { title: 'आधिकारिक पोर्टल लिंक', desc: 'सत्यापित सरकारी वेबसाइट लिंक अलग व स्पष्ट रखे गए हैं' },
      ],
      simpleProcessEyebrow: 'सरल प्रक्रिया',
      howSteps: [
        {
          num: 'चरण 01',
          title: 'उपयुक्त योजनाएं खोजें',
          desc: 'श्रेणी, स्थान, मंत्रालय या नागरिक प्रोफ़ाइल के आधार पर केंद्र व राज्य योजनाएं खोजें।',
        },
        {
          num: 'चरण 02',
          title: 'शर्तें और दस्तावेज़ समझें',
          desc: 'सरल भाषा में लाभ, पारदर्शी पात्रता जांच और अनिवार्य प्रमाण पत्र देखें।',
        },
        {
          num: 'चरण 03',
          title: 'सत्यापित आधिकारिक पोर्टल पर जाएं',
          desc: 'तैयार होने पर सीधे सत्यापित सरकारी सूचना पृष्ठ या आवेदन पोर्टल पर जाएं।',
        },
      ],
      aboutEyebrow: 'स्कीमसाथी के बारे में',
      aboutIndependentSuffix: 'स्कीमसाथी एक स्वतंत्र सूचनात्मक खोज पोर्टल है और किसी सरकारी विभाग से संबद्ध नहीं है।',
      browseDirectoryBtn: 'योजना निर्देशिका देखें',
    },
    allSchemes: {
      pageTitle: 'सभी सरकारी योजनाएं निर्देशिका',
      pageSubtitlePrefix: 'नाम, मंत्रालय, श्रेणी या नागरिक समूह के अनुसार',
      pageSubtitleSuffix: 'केंद्र और राज्य कल्याण योजनाएं खोजें। आधिकारिक और आवेदन लिंक सत्यापित होने पर ही खुलते हैं।',
      matchingSchemesSuffix: 'मेल खाने वाली योजनाएं',
      verifiedOfficialUrlsSuffix: 'सत्यापित आधिकारिक URL',
      searchPlaceholder: 'योजना का नाम, विभाग, मंत्रालय या कीवर्ड से खोजें...',
      searchAria: 'सभी सरकारी योजनाएं खोजें',
      clearSearchAria: 'खोज साफ़ करें',
      filterDirectory: 'निर्देशिका फ़िल्टर करें',
      reset: 'रीसेट',
      govLevel: 'सरकारी स्तर',
      levelAll: 'सभी',
      levelCentral: 'केंद्रीय',
      levelStateUt: 'राज्य / केंद्र शासित',
      stateUtLabel: 'राज्य / केंद्र शासित प्रदेश',
      allIndiaCentral: 'संपूर्ण भारत (केंद्रीय)',
      categoryLabel: 'श्रेणी',
      beneficiaryGroup: 'लाभार्थी समूह',
      allGroups: 'सभी नागरिक समूह',
      portalVerification: 'पोर्टल सत्यापन',
      filterAll: 'सभी योजनाएं',
      filterVerifiedLinks: 'सत्यापित आधिकारिक लिंक',
      filterPendingResearch: 'शोध लंबित',
      needPersonalisedTitle: 'व्यक्तिगत सुझाव चाहिए?',
      needPersonalisedDesc: 'हमारे निर्देशित पात्रता खोजक में अपनी आयु, आय, राज्य और व्यवसाय दर्ज करें।',
      openFinderCta: 'पात्रता खोजक खोलें →',
      catalogRecordsSuffix: 'सूची रिकॉर्ड',
      filtersBtn: 'फ़िल्टर',
      sortAria: 'योजनाएं क्रमबद्ध करें',
      sortVerifiedFirst: 'क्रम: सत्यापित पहले',
      sortNameAsc: 'क्रम: नाम (क–ज्ञ / A–Z)',
      sortNameDesc: 'क्रम: नाम (ज्ञ–क / Z–A)',
      filterSchemesTitle: 'योजनाएं फ़िल्टर करें',
      closeFiltersAria: 'फ़िल्टर बंद करें',
      zeroSchemesFound: '0 योजनाएं मिलीं',
      sortByLabel: 'क्रमबद्ध करें:',
      sortRelevanceVerified: 'प्रासंगिकता व सत्यापित पहले',
      sortSchemeAZ: 'योजना का नाम (A–Z)',
      sortSchemeZA: 'योजना का नाम (Z–A)',
      unableToLoadDir: 'निर्देशिका लोड नहीं हो सकी',
      verifiedOfficialAndApp: 'सत्यापित आधिकारिक व आवेदन पोर्टल',
      verifiedOfficialSource: 'सत्यापित आधिकारिक स्रोत',
      officialLinkPending: 'आधिकारिक लिंक सत्यापन लंबित',
      removeSavedAriaPrefix: 'सहेजी गई सूची से हटाएं:',
      saveSchemeAriaPrefix: 'योजना सहेजें:',
      errLoadDir: 'सरकारी योजनाएं लोड नहीं की जा सकीं।',
      errNetworkDir: 'योजना निर्देशिका लोड करते समय नेटवर्क त्रुटि हुई।',
    },
    picker: {
      searchPrefix: 'सभी',
      searchSuffix: 'योजनाओं में नाम, राज्य या मंत्रालय से खोजें...',
      clearAria: 'योजना खोज साफ़ करें',
    },
    finder: {
      breadcrumb: 'व्यक्तिगत योजना खोजक',
      title: 'व्यक्तिगत योजना खोजक',
      subtitle: 'अपनी प्रोफ़ाइल के अनुकूल केंद्र और राज्य योजनाएं खोजने के लिए कुछ आसान प्रश्न भरें।',
      stepOf: 'चरण',
      completePct: 'पूर्ण',
      stepPersonal: 'व्यक्तिगत',
      stepProfessional: 'व्यवसाय',
      stepFinancial: 'आर्थिक',
      stepEducation: 'शिक्षा एवं रुचियाँ',
      personalHeading: 'व्यक्तिगत विवरण',
      personalSub: 'आयु सीमा, लिंग/दिव्यांग प्रावधान और राज्य निवास शर्तों के मिलान के लिए उपयोगी।',
      fullName: 'पूरा नाम',
      fullNamePlaceholder: 'अपना पूरा नाम दर्ज करें',
      ageLabel: 'आयु (वर्ष)',
      agePlaceholder: 'जैसे 24',
      genderLabel: 'लिंग',
      stateLabel: 'राज्य / केंद्र शासित प्रदेश',
      selectState: 'राज्य चुनें',
      districtLabel: 'जिला / शहर',
      districtPlaceholder: 'जैसे पुणे',
      areaTypeLabel: 'क्षेत्र का प्रकार',
      socialCategoryLabel: 'सामाजिक वर्ग (वैकल्पिक)',
      pwdLabel: 'दिव्यांगजन (PwD)',
      pwdHint: 'वैकल्पिक — 40%+ मानक दिव्यांगता / यूडीआईडी योजनाओं के सही मिलान के लिए।',
      disabilityPctLabel: 'दिव्यांगता प्रतिशत (0–100%)',
      disabilityPctPlaceholder: 'जैसे 40',
      professionalHeading: 'व्यावसायिक प्रोफ़ाइल',
      professionalSub: 'लक्षित सब्सिडी, पेंशन और आजीविका योजनाएं देखने के लिए अपना मुख्य व्यवसाय चुनें।',
      financialHeading: 'आर्थिक विवरण',
      financialSub: 'कई छात्रवृत्ति, पेंशन, आवास और स्वास्थ्य योजनाएं पारिवारिक आय सीमा पर आधारित होती हैं।',
      annualIncomeLabel: 'वार्षिक पारिवारिक आय (₹)',
      annualIncomePlaceholder: 'जैसे 310000',
      incomeCategoryLabel: 'आय वर्ग',
      selectCategory: 'वर्ग चुनें',
      ewsLabel: 'मेरे पास वैध EWS / BPL प्रमाण पत्र है',
      ewsHint: 'वैकल्पिक — शुल्क छूट और आय-आधारित सामाजिक सुरक्षा योजनाओं में सहायक।',
      eduHeading: 'शिक्षा एवं कल्याण रुचियाँ',
      eduSub: 'अपनी शैक्षणिक योग्यता और लागू नागरिक समूह चुनें।',
      highestEduLabel: 'उच्चतम शिक्षा',
      selectQualification: 'योग्यता चुनें',
      currentEduLabel: 'वर्तमान पाठ्यक्रम / स्थिति',
      currentEduPlaceholder: 'जैसे बी.टेक तृतीय वर्ष',
      groupsLabel: 'लागू / रुचि वाले नागरिक समूह',
      groupsHint: 'जितने समूह लागू हों उतने चुनें—हम सुझाव केवल एक श्रेणी तक सीमित नहीं रखते।',
      categoriesLabel: 'रुचि वाली योजना श्रेणियाँ',
      supportingHeading: 'वैकल्पिक सहायक पुष्टि',
      suppCatCert: 'वैध जाति / वर्ग प्रमाण पत्र और 75% उपस्थिति रिकॉर्ड है',
      suppLand: 'कृषि भूमि रिकॉर्ड (7/12 / खतौनी) उपलब्ध है',
      suppBusiness: 'ऋण योजनाओं के लिए व्यवसाय योजना / कोटेशन तैयार है',
      notesLabel: 'अतिरिक्त टिप्पणियाँ (वैकल्पिक)',
      notesPlaceholder: 'कोई विशेष लक्ष्य (जैसे वरिष्ठ पेंशन, सहायक उपकरण, डेयरी सब्सिडी)...',
      saveAccountConsent: 'साइन इन होने पर यह प्रोफ़ाइल अपने स्कीमसाथी खाते में सहेजें (आधार या बैंक विवरण आवश्यक नहीं)।',
      previous: 'पिछला',
      nextStep: 'अगला चरण',
      submitBtn: 'मेरी पात्र योजनाएं खोजें',
      errName: 'सुझाव पाने के लिए कृपया अपना पूरा नाम दर्ज करें।',
      errAge: 'कृपया 1 से 120 वर्ष के बीच वैध आयु दर्ज करें।',
      errState: 'कृपया अपना राज्य या केंद्र शासित प्रदेश चुनें।',
      errDistrict: 'कृपया अपना जिला या शहर दर्ज करें।',
      errOccupation: 'कृपया अपना मुख्य व्यवसाय चुनें।',
      errIncome: 'कृपया अनुमानित वार्षिक पारिवारिक आय दर्ज करें (न होने पर 0 लिखें)।',
      errIncomeCategory: 'कृपया अपना आय वर्ग चुनें।',
      errEducation: 'कृपया अपनी उच्चतम शैक्षणिक योग्यता चुनें।',
    },
    recommendations: {
      title: 'आपके लिए अनुशंसित योजनाएं',
      matchedFor: 'प्रोफ़ाइल:',
      perYear: '/वर्ष',
      editProfile: 'नागरिक प्रोफ़ाइल संपादित करें',
      disclaimerLabel: 'केवल सूचनात्मक मार्गदर्शन:',
      disclaimerBody:
        'नीचे दिए गए परिणाम आधिकारिक नियमों के आधार पर आपकी प्रोफ़ाइल से निकाले गए हैं। अंतिम पात्रता और स्वीकृति केवल संबंधित सरकारी प्राधिकरण तय करते हैं।',
      kpiTotal: 'समीक्षित कुल योजनाएं',
      kpiEligible: 'पात्र',
      kpiPotential: 'अधिक जानकारी आवश्यक',
      kpiSaved: 'सहेजी गई योजनाएं',
      tabAll: 'सभी',
      savedBtn: 'सहेजा गया',
      saveBtn: 'योजना सहेजें',
      keyBenefits: 'मुख्य लाभ',
      criteriaCheck: 'पात्रता जांच',
      matchedSuffix: 'मेल खाए',
      requiredDocuments: 'आवश्यक दस्तावेज़',
      docsListed: 'दस्तावेज़ सूचीबद्ध',
      mandatorySuffix: 'अनिवार्य',
      previewChecklist: 'दस्तावेज़ सूची देखें',
      emptyFilter: 'इस फ़िल्टर के अंतर्गत अभी कोई योजना नहीं है।',
      viewAllReviewed: 'सभी समीक्षित योजनाएं देखें',
      filterPlaceholder: 'मिलान की गई योजनाएं फ़िल्टर करें...',
      levelAria: 'सरकारी स्तर',
      allLevelsOption: 'सभी स्तर (केंद्र व राज्य)',
      centralSchemesOption: 'केंद्रीय योजनाएं',
      stateSchemesOption: 'राज्य / केंद्र शासित योजनाएं',
      stateAria: 'राज्य फ़िल्टर',
      categoryAria: 'श्रेणी फ़िल्टर',
      evaluatingText: 'आपकी प्रोफ़ाइल के आधार पर योजनाओं का मूल्यांकन हो रहा है...',
      forGroupsPrefix: 'लक्षित वर्ग:',
      verifyDocsOnPortal: 'आधिकारिक पोर्टल पर आवश्यक दस्तावेज़ जांचें',
      officialWebsitePrefix: 'आधिकारिक वेबसाइट:',
      errCompute: 'व्यक्तिगत सुझाव तैयार नहीं किए जा सके।',
      errNetwork: 'आपकी प्रोफ़ाइल से योजनाओं का मिलान करते समय नेटवर्क त्रुटि हुई।',
    },
    details: {
      breadcrumbSchemes: 'योजनाएं',
      targetGroupsLabel: 'लक्षित समूह:',
      overviewTitle: 'योजना का अवलोकन एवं उद्देश्य',
      coreObjectives: 'मुख्य उद्देश्य',
      benefitsTitle: 'लाभ एवं वित्तीय सहायता',
      eligibilityTitle: 'पात्रता मानदंड',
      compareProfile: 'मेरी प्रोफ़ाइल से तुलना करें',
      documentsTitle: 'आवश्यक दस्तावेज़',
      openChecklist: 'इंटरैक्टिव चेकलिस्ट खोलें',
      howToApplyTitle: 'आवेदन कैसे करें',
      applicationWindow: 'आवेदन अवधि',
      importantConditions: 'महत्वपूर्ण शर्तें',
      yourStatus: 'आपकी पात्रता स्थिति',
      matchedWord: 'मेल खाए',
      unmatchedWord: 'असफल',
      missingInfoWord: 'जानकारी अधूरी',
      primaryBenefit: 'प्रमुख लाभ',
      documentReadiness: 'दस्तावेज़ तैयारी',
      readySuffix: 'तैयार',
      checkDetailedElig: 'विस्तृत पात्रता जांचें',
      prepareChecklist: 'दस्तावेज़ चेकलिस्ट तैयार करें',
      applicationGuidance: 'आवेदन मार्गदर्शन',
      savedToPortal: 'पोर्टल में सहेजा गया',
      saveScheme: 'योजना सहेजें',
      officialSourceLabel: 'आधिकारिक स्रोत',
      verifiedWord: 'सत्यापित',
      loadingDetails: 'योजना विवरण लोड हो रहा है...',
      notFoundText: 'अनुरोधित योजना डेटासेट में नहीं मिली।',
      browseHintText: 'उपलब्ध योजनाएं देखने के लिए कृपया होम पर लौटें।',
      pendingVerificationLabel: 'सत्यापन लंबित',
      verificationNoteLabel: 'सत्यापन टिप्पणी:',
      verificationNoticeLabel: 'सत्यापन सूचना:',
      verificationNoticeText: 'आवेदन जमा करने से पहले आधिकारिक सरकारी वेबसाइट पर अंतिम पात्रता शर्तें, लाभ राशि और आवश्यक दस्तावेज़ अवश्य जांचें।',
      deptMinistryHeading: 'विभाग एवं मंत्रालय',
      ministryLabel: 'मंत्रालय',
      relevantMinistryFallback: 'संबंधित केंद्रीय / राज्य मंत्रालय',
      implementingDeptLabel: 'क्रियान्वयन विभाग',
      notSpecifiedFallback: 'स्नैपशॉट में निर्दिष्ट नहीं',
      coverageLevelLabel: 'क्षेत्र एवं स्तर',
      applicationModeLabel: 'आवेदन माध्यम',
      onlineOrNodalFallback: 'ऑनलाइन / आधिकारिक नोडल कार्यालय',
      exclusionsTitle: 'अपवाद / कौन पात्र नहीं हो सकता',
      docsNotListedFallback: 'इस डेटासेट स्नैपशॉट में विशिष्ट आवश्यक दस्तावेज़ सूचीबद्ध नहीं थे। कृपया आधिकारिक पोर्टल पर आवश्यक दस्तावेज़ सूची देखें।',
      stepsNotListedFallback: 'इस डेटासेट स्नैपशॉट में विस्तृत आवेदन चरण सूचीबद्ध नहीं थे। प्रामाणिक निर्देशों के लिए दाईं ओर आधिकारिक वेबसाइट या आवेदन पोर्टल लिंक खोलें।',
      faqHeading: 'अक्सर पूछे जाने वाले प्रश्न',
      appPortalLabel: 'आवेदन पोर्टल:',
      guidelinePdfLabel: 'आधिकारिक दिशानिर्देश (PDF)',
    },
    eligibility: {
      title: 'पात्रता जांच',
      subtitle: 'आपकी सक्रिय नागरिक प्रोफ़ाइल के साथ नियम-दर-नियम पारदर्शी तुलना।',
      editProfileInputs: 'प्रोफ़ाइल जानकारी बदलें',
      selectSchemeLabel: 'जांच के लिए सरकारी योजना चुनें',
      kpiMatched: 'मेल खाने वाले मानदंड',
      kpiUnmatched: 'अमेल मानदंड',
      kpiMissing: 'अधूरी जानकारी',
      tableTitle: 'नियम-दर-नियम विवरण',
      overallLabel: 'समग्र परिणाम:',
      colCriterion: 'मानदंड',
      colProfile: 'आपकी प्रोफ़ाइल',
      colRequirement: 'योजना की शर्त',
      colStatus: 'स्थिति',
      colExplanation: 'स्पष्टीकरण',
      confirmExtraPrefix: 'सहायक आवश्यकता की पुष्टि करें:',
      nextStepLabel: 'अगला चरण:',
      nextStepConfirm: 'अंतिम पात्रता की पुष्टि हमेशा यहां करें:',
      schemeDetailsBtn: 'योजना विवरण',
      applicationGuideBtn: 'आवेदन मार्गदर्शिका',
      prepareDocsBtn: 'दस्तावेज़ तैयार करें',
      loadingCriteria: 'योजना पात्रता शर्तें लोड हो रही हैं...',
    },
    documents: {
      breadcrumb: 'दस्तावेज़ सूची',
      title: 'दस्तावेज़ तैयारी चेकलिस्ट',
      subtitle: 'आधिकारिक सरकारी वेबसाइट पर जाने से पहले अपनी तैयारी ट्रैक करें।',
      saveBtn: 'चेकलिस्ट प्रगति सहेजें',
      savedNoticePrefix: 'चेकलिस्ट प्रगति दर्ज हुई',
      savedNoticeSuffix: 'तैयार। खाते में सहेजने के लिए साइन इन करें।',
      activeSchemeLabel: 'सक्रिय योजना चेकलिस्ट',
      readinessTitle: 'तैयारी प्रगति',
      readyOfTotal: 'तैयार',
      readyBadge: 'तैयार',
      pendingBadge: 'लंबित',
      howToObtain: 'कैसे प्राप्त करें:',
      nextStripTitle: 'अगला: 5-चरणीय आवेदन मार्गदर्शन',
      nextStripSub: 'अनिवार्य दस्तावेज़ तैयार होने पर इन चरणों का पालन करें।',
      openFullGuide: 'पूरी मार्गदर्शिका खोलें',
      fiveSteps: [
        { num: '1', title: 'पंजीकरण', desc: 'मोबाइल ओटीपी से आधिकारिक वेबसाइट पर खाता बनाएं।' },
        { num: '2', title: 'फ़ॉर्म भरें', desc: 'व्यक्तिगत, आय और बैंक खाता विवरण दर्ज करें।' },
        { num: '3', title: 'दस्तावेज़ अपलोड', desc: 'तैयार दस्तावेज़ों की स्पष्ट PDF/JPG प्रतियां लगाएं।' },
        { num: '4', title: 'सत्यापित करें और जमा करें', desc: 'विवरण जांचकर पावती आईडी सुरक्षित रखें।' },
        { num: '5', title: 'स्थिति ट्रैक करें', desc: 'आधिकारिक पोर्टल पर आवेदन स्वीकृति की स्थिति देखें।' },
      ],
      loadingChecklist: 'दस्तावेज़ सूची लोड हो रही है...',
      docsNotListedPrefix: 'इस डेटासेट स्नैपशॉट में विशिष्ट आवश्यक दस्तावेज़ सूचीबद्ध नहीं थे। कृपया सीधे',
      officialPortalWord: 'आधिकारिक पोर्टल',
      officialWebsitePending: 'आधिकारिक सरकारी वेबसाइट (सत्यापन लंबित)',
    },
    guidance: {
      breadcrumb: 'आवेदन मार्गदर्शन',
      title: 'चरण-दर-चरण आवेदन मार्गदर्शन',
      subtitle: 'योजना के लिए आधिकारिक आवेदन मार्गदर्शिका:',
      guidingForLabel: 'चयनित योजना',
      steps: [
        {
          num: '01',
          title: 'आधिकारिक सरकारी वेबसाइट पर जाएं',
          desc: 'व्यक्तिगत जानकारी भरने से पहले जांचें कि पता HTTPS और .gov.in या .nic.in आधिकारिक डोमेन से समाप्त होता है।',
          tip: 'खोज विज्ञापनों के बजाय आधिकारिक पोर्टल को सीधे बुकमार्क करें।',
        },
        {
          num: '02',
          title: 'नागरिक पंजीकरण पूरा करें',
          desc: 'सक्रिय मोबाइल नंबर और ईमेल से पंजीकरण कर वन-टाइम रजिस्ट्रेशन (OTR) या आवेदक आईडी प्राप्त करें।',
          tip: 'आधार से जुड़े मोबाइल नंबर का उपयोग करें ताकि एसएमएस अलर्ट सीधे मिल सकें।',
        },
        {
          num: '03',
          title: 'प्रोफ़ाइल और योजना चयन भरें',
          desc: 'आधिकारिक प्रमाण पत्रों के अनुसार नाम, पता, आय और व्यवसाय की सही जानकारी दर्ज करके योजना चुनें।',
          tip: 'सुनिश्चित करें कि नाम और जन्मतिथि आधार और बैंक पासबुक से बिल्कुल मेल खाएं।',
        },
        {
          num: '04',
          title: 'स्पष्ट सहायक दस्तावेज़ अपलोड करें',
          desc: 'पोर्टल के आकार मानदंड के अनुसार पठनीय PDF/JPG अपलोड करें और जांचें कि निवास, आय, यूडीआईडी या भूमि रिकॉर्ड वैध हैं।',
          tip: 'डिजिलॉकर द्वारा सत्यापित दस्तावेज़ अधिकांश प्रमुख पोर्टलों पर मान्य हैं।',
        },
        {
          num: '05',
          title: 'जमा करें और स्थिति ट्रैक करें',
          desc: 'अंतिम जमा से पहले पूरा फ़ॉर्म जांचें और आवेदन आईडी वाली PDF रसीद डाउनलोड कर डीबीटी/स्वीकृति स्थिति देखें।',
          tip: 'कार्यालय सत्यापन के लिए पावती रसीद की एक प्रिंट प्रति संभाल कर रखें।',
        },
      ],
      verifiedPortalBadge: 'सत्यापित आधिकारिक वेबसाइट',
      readyTitle: 'आधिकारिक वेबसाइट पर आवेदन करने के लिए तैयार?',
      readyBodyPrefix: 'स्कीमसाथी सरकारी आवेदन स्वीकार नहीं करता। आधिकारिक पंजीकरण के लिए सीधे',
      readyBodySuffix: 'पर जाएं।',
      securityTitle: 'सुरक्षा सूचना:',
      securityBody:
        'योजना स्वीकृति की गारंटी का दावा करने वाले किसी भी दलाल को पैसे न दें और अपना OTP, ATM PIN, UPI PIN या बैंक पासवर्ड कभी साझा न करें।',
      loadingGuidance: 'आवेदन मार्गदर्शन लोड हो रहा है...',
      officialProcedurePrefix: 'आधिकारिक आवेदन प्रक्रिया',
      visitIndiaGov: 'India.gov.in पर जाएं',
      guidelinePdfShort: 'दिशानिर्देश PDF',
    },
    dashboard: {
      overview: 'सारांश',
      myProfile: 'मेरी प्रोफ़ाइल',
      recommendedSchemes: 'अनुशंसित योजनाएं',
      savedSchemes: 'सहेजी गई योजनाएं',
      eligibilityHistory: 'पात्रता इतिहास',
      documentChecklist: 'दस्तावेज़ सूची',
      aiAssistant: 'एआई सहायक',
      logout: 'लॉग आउट',
      namaste: 'नमस्ते',
      welcomeSub: 'अपनी व्यक्तिगत योजनाएं, सहेजे गए कार्यक्रम और दस्तावेज़ तैयारी एक ही स्थान पर ट्रैक करें।',
      profileCompletion: 'प्रोफ़ाइल पूर्णता',
      updateProfile: 'प्रोफ़ाइल अपडेट करें',
      viewMatched: 'मेल खाने वाली योजनाएं देखें →',
      openSaved: 'सहेजी गई सूची खोलें →',
      continueChecklist: 'चेकलिस्ट जारी रखें →',
      documentsReady: 'तैयार दस्तावेज़',
      topRecommended: 'शीर्ष अनुशंसित योजनाएं',
      viewAll: 'सभी देखें',
      rulesMatched: 'नियम मेल खाए',
      openDetails: 'विवरण खोलें',
      recentActivity: 'हाल की गतिविधि',
      noSavedYet: 'आपने अभी तक कोई योजना नहीं सहेजी है।',
      browseRecommendations: 'सुझाव देखें',
      detailsBtn: 'विवरण',
      eligibilityBtn: 'पात्रता',
      colScheme: 'योजना',
      colStatus: 'स्थिति',
      colRulesMatched: 'मेल खाए नियम',
      colChecked: 'जांच समय',
      colAction: 'कार्रवाई',
      recheck: 'पुनः जांचें',
      signInRequiredTitle: 'नागरिक कार्यस्थल के लिए साइन इन आवश्यक है',
      signInRequiredDesc: 'सहेजी गई योजनाओं, पात्रता इतिहास और सिंक की गई प्रोफ़ाइल देखने के लिए 6-अंकीय ईमेल OTP से साइन इन करें।',
      signInRequiredBtn: 'ईमेल OTP से साइन इन करें',
      browserBookmarksSub: 'इस ब्राउज़र में सहेजी गई सरकारी योजनाएं।',
      signInToSync: 'सिंक करने के लिए साइन इन करें',
      citizenMember: 'नागरिक सदस्य',
      verifiedAccountBadge: 'सत्यापित नागरिक खाता',
    },
    auth: {
      backToHome: 'होम पर वापस जाएं',
      portalTitle: 'स्कीमसाथी पोर्टल',
      portalSubtitle: 'अपनी व्यक्तिगत योजना कार्यस्थल तक पहुँचने के लिए साइन इन करें।',
      setupTitle: 'सेटअप आवश्यक:',
      setupBodySuffix: 'को Settings → Secrets में जोड़ें ताकि खाता प्रमाणीकरण और डेटाबेस सिंक चालू हो सके।',
      smtpSetupTitle: 'Gmail SMTP सेटअप आवश्यक:',
      smtpSetupBody: 'लाइव 6-अंकीय ईमेल OTP भेजने के लिए Settings → Secrets में GMAIL_USER और GMAIL_APP_PASSWORD जोड़ें।',
      signIn: 'साइन इन',
      register: 'पंजीकरण',
      emailLabel: 'ईमेल पता',
      emailPlaceholder: 'you@example.in',
      passwordLabel: 'पासवर्ड',
      passwordPlaceholder: 'अपना पासवर्ड दर्ज करें',
      forgotPassword: 'पासवर्ड भूल गए?',
      signInBtn: 'पोर्टल में साइन इन करें',
      fullNameLabel: 'पूरा नाम',
      fullNamePlaceholder: 'अपना पूरा नाम दर्ज करें',
      createPasswordLabel: 'पासवर्ड बनाएं',
      minCharsPlaceholder: 'कम से कम 6 अक्षर',
      confirmPasswordLabel: 'पासवर्ड की पुष्टि करें',
      reenterPlaceholder: 'अपना पासवर्ड दोबारा दर्ज करें',
      createAccountBtn: 'नागरिक खाता बनाएं',
      resetTitle: 'पासवर्ड रीसेट करें',
      resetSubtitle: 'पुनर्प्राप्ती निर्देश पाने के लिए अपना पंजीकृत ईमेल दर्ज करें।',
      sendResetBtn: 'रीसेट निर्देश भेजें',
      backToSignIn: 'साइन इन पर वापस जाएं',
      adminNote: 'प्रशासक खाते ईमेल साइन-इन उपयोग करते हैं',
      continueGuest: 'अतिथि के रूप में जारी रखें →',
      errEmailPwd: 'कृपया ईमेल पता और पासवर्ड दोनों दर्ज करें।',
      errRegisterFields: 'पूरा नाम, वैध ईमेल और कम से कम 6 अक्षरों का पासवर्ड दर्ज करें।',
      errPwdMismatch: 'पासवर्ड मेल नहीं खाते। कृपया पुनः दर्ज करें।',
      errForgotEmail: 'कृपया अपने खाते से जुड़ा ईमेल पता दर्ज करें।',
      showPassword: 'पासवर्ड दिखाएं',
      hidePassword: 'पासवर्ड छिपाएं',
      otpTitle: 'अपना ईमेल सत्यापित करें',
      otpSubtitlePrefix: 'इस पते पर भेजा गया 6-अंकीय OTP दर्ज करें:',
      otpInputLabel: '6-अंकीय सत्यापन OTP',
      otpInputPlaceholder: '6-अंकीय कोड दर्ज करें',
      verifyOtpBtn: 'OTP सत्यापित करें और आगे बढ़ें',
      resendOtpBtn: 'OTP पुनः भेजें',
      resendWaitPrefix: 'पुनः भेजने के लिए प्रतीक्षा',
      otpExpiresIn: 'कोड समाप्त होने का समय',
      otpExpiredNotice: 'यह OTP 5 मिनट बाद समाप्त हो गया है। नीचे से नया कोड मांगें।',
      changeDetailsBtn: '← विवरण बदलें',
      errOtpLength: 'कृपया अपने ईमेल पर प्राप्त पूरा 6-अंकीय OTP दर्ज करें।',
      otpSentSuccess: 'ईमेल OTP सफलतापूर्वक सत्यापित हो गया।',
      welcomeHeading: 'स्कीमसाथी में आपका स्वागत है',
      welcomeDescription: 'केंद्र और राज्य सरकार की कल्याणकारी योजनाओं को खोजें, कुछ मिनटों में अपनी पात्रता जांचें और सीधे आधिकारिक पोर्टल पर जाएं।',
      brandTagline: 'खोजें · समझें · आवेदन करें',
      highlight1Title: 'निर्देशित पात्रता और दस्तावेज़ जांच',
      highlight1Desc: 'अपनी प्रोफ़ाइल के अनुसार उपयुक्त योजनाएं और आवश्यक प्रमाणपत्र देखें।',
      highlight2Title: 'आधिकारिक सरकारी पोर्टल अलग एवं स्पष्ट',
      highlight2Desc: 'सत्यापित आधिकारिक जानकारी पृष्ठ और आवेदन लिंक स्पष्ट रूप से अलग दिखते हैं।',
      highlight3Title: 'सिंक किया गया व्यक्तिगत कार्यस्थल',
      highlight3Desc: 'योजनाएं सहेजें और अपने दस्तावेज़ों की तैयारी कभी भी ट्रैक करें।',
      cardLoginTitle: 'नागरिक पोर्टल लॉगिन',
      cardRegisterTitle: 'नया नागरिक खाता बनाएं',
      cardRegisterSubtitle: 'योजनाएं सहेजने, पात्रता जांचने और दस्तावेज़ ट्रैक करने के लिए साइन अप करें।',
      adminLoginBtn: 'प्रशासक लॉगिन',
      adminTitle: 'प्रशासक लॉगिन',
      adminSubtitle: 'योजना रिकॉर्ड और सत्यापन प्रबंधित करने के लिए अपने अधिकृत प्रशासक ईमेल से साइन इन करें।',
      adminBackCitizen: '← नागरिक लॉगिन पर वापस जाएं',
      errNameRequired: 'कृपया अपना पूरा नाम दर्ज करें (कम से कम 2 अक्षर)।',
      errValidEmail: 'कृपया वैध ईमेल पता दर्ज करें (जैसे name@example.in)।',
      errPasswordRequired: 'कृपया अपना पासवर्ड दर्ज करें।',
      errPasswordMin: 'कम से कम 6 अक्षरों का पासवर्ड बनाएं।',
      portalOverviewAria: 'स्कीमसाथी पोर्टल परिचय',
      authModeAria: 'प्रमाणीकरण विकल्प',
      footerPortalTitle: 'स्कीमसाथी नागरिक सूचना पोर्टल',
      registryBadge: 'स्कीमसाथी रजिस्ट्री',
      errResendOtp: 'अभी OTP पुनः नहीं भेजा जा सका।',
      otpResentPrefix: 'एक नया 6-अंकीय OTP इस ईमेल पर भेजा गया है:',
      errLoginFailed: 'साइन इन विफल रहा। कृपया अपना ईमेल और पासवर्ड जांचें।',
      errEmailVerifyRequired: 'साइन इन करने के लिए ईमेल सत्यापन आवश्यक है।',
      errNetworkSignIn: 'साइन इन करते समय नेटवर्क त्रुटि हुई।',
      errRegFailed: 'पंजीकरण विफल रहा।',
      errConfirmEmailFallback: 'साइन इन करने से पहले खाता पुष्टि के लिए अपना ईमेल जांचें।',
      errNetworkReg: 'खाता पंजीकृत करते समय नेटवर्क त्रुटि हुई।',
      errOtpVerifyInvalid: 'अमान्य या समय-समाप्त सत्यापन कोड।',
      errNetworkOtpVerify: 'OTP सत्यापित करते समय नेटवर्क त्रुटि हुई।',
      errOtpResendFailed: 'सत्यापन कोड पुनः नहीं भेजा जा सका।',
      errNetworkOtpResend: 'OTP पुनः भेजते समय नेटवर्क त्रुटि हुई।',
      errResetInit: 'पासवर्ड रीसेट प्रारंभ नहीं किया जा सका।',
      errNetworkReset: 'रीसेट ईमेल भेजते समय नेटवर्क त्रुटि हुई।',
    },
    admin: {
      title: 'स्कीमसाथी प्रशासक कंसोल',
      subtitle: 'रजिस्ट्री संचालन और सत्यापन कार्यस्थल',
      viewCitizenPortal: 'नागरिक पोर्टल देखें',
      navDashboard: 'डैशबोर्ड',
      navManage: 'योजनाएं प्रबंधित करें',
      navAdd: 'नई योजना जोड़ें',
      navRules: 'पात्रता नियम',
      navVerify: 'डेटा सत्यापन',
      navAnalytics: 'विश्लेषण',
      adminRequiredBanner: 'योजनाएं जोड़ने, सत्यापित करने, हटाने या CSV आयात करने के लिए प्रशासक साइन-इन आवश्यक है।',
      signInAsAdmin: 'प्रशासक के रूप में साइन इन करें',
      kpiTotal: 'कुल योजनाएं',
      kpiActive: 'सक्रिय योजनाएं',
      kpiPending: 'सत्यापन लंबित',
      kpiUsers: 'कुल उपयोगकर्ता',
      kpiRecommendations: 'सुझाव',
      schemesByCategory: 'श्रेणी अनुसार योजनाएं',
      weeklyActivity: 'साप्ताहिक सुझाव गतिविधि',
      ruleMatrixTitle: 'सक्रिय नियम अवलोकन',
      verifyQueueTitle: 'डेटा सत्यापन कतार',
      manageSchemesTitle: 'सरकारी योजनाएं प्रबंधित करें',
      syncNote: 'बदलाव खोज, सुझाव और पात्रता जांच में तुरंत लागू होते हैं।',
      csvTemplate: 'CSV टेम्पलेट',
      importing: 'आयात हो रहा है...',
      importCsv: 'CSV आयात करें',
      closeForm: 'फ़ॉर्म बंद करें',
      addScheme: 'योजना जोड़ें',
      schemeNameLabel: 'योजना का नाम *',
      categoryLabel: 'श्रेणी',
      officialUrlLabel: 'आधिकारिक पोर्टल URL *',
      saveBtn: 'सहेजें',
      cancelBtn: 'रद्द करें',
      colName: 'योजना का नाम',
      colCategory: 'श्रेणी',
      colState: 'राज्य',
      colVerification: 'सत्यापन',
      colStatus: 'स्थिति',
      colActions: 'कार्रवाई',
      errMissingFields: 'कृपया योजना का नाम और आधिकारिक पोर्टल URL दोनों दर्ज करें।',
      okSchemeAdded: 'योजना सहेजी गई और सत्यापन लंबित के रूप में चिह्नित की गई।',
      supabaseCardTitle: 'Supabase कनेक्शन',
      notConfigured: 'कॉन्फ़िगर नहीं है',
      connectedReady: 'जुड़ा हुआ (public.schemes तैयार)',
      setupRequired: 'सेटअप आवश्यक',
      authApiLabel: 'Auth API',
      reachable: 'उपलब्ध',
      unavailable: 'अनुपलब्ध',
      tableLabel: 'तालिका',
      exists: 'मौजूद है',
      notCreatedYet: 'अभी नहीं बनी है',
      activeReadSource: 'सक्रिय डेटा स्रोत',
      recheckBtn: 'पुनः जांचें',
      verifiedUrlsKpi: 'सत्यापित URL',
      manualReviewSuffix: 'मैनुअल समीक्षा',
      officialUrlsVerifiedKpi: 'सत्यापित आधिकारिक URL',
      applyPortalsVerifiedKpi: 'सत्यापित आवेदन पोर्टल',
      officialUrlInputLabel: 'आधिकारिक वेबसाइट URL',
      appUrlInputLabel: 'आवेदन पोर्टल URL (वैकल्पिक)',
      appUrlPlaceholder: 'https://... (PDF नहीं)',
      editUrlsTitle: 'URL और सत्यापन संपादित करें:',
      closeEditorAria: 'संपादक बंद करें',
      officialUrlPlaceholder: 'https://example.gov.in (myScheme नहीं)',
      appUrlPortalPlaceholder: 'https://... (केवल पोर्टल, PDF नहीं)',
      guidelineUrlLabel: 'दिशानिर्देश PDF URL',
      statusLabel: 'स्थिति',
      saving: 'सहेजा जा रहा है...',
      officialUrlPendingMeta: 'आधिकारिक URL लंबित',
      applyPortalVerifiedMeta: 'आवेदन पोर्टल सत्यापित',
      applyStatusPrefix: 'आवेदन:',
      editUrlsForAria: 'URL संपादित करें:',
      errUpdateUrls: 'योजना URL अपडेट नहीं किए जा सके।',
      okUpdatedUrlsPrefix: 'Supabase में',
      okUpdatedUrlsSuffix: 'के URL अपडेट किए गए।',
      errSignInAdd: 'योजना जोड़ने के लिए कृपया प्रशासक खाते से साइन इन करें।',
      errAddFailed: 'Supabase में योजना नहीं जोड़ी जा सकी।',
      errNetworkAdd: 'योजना बनाते समय नेटवर्क त्रुटि हुई।',
      errSignInUpdateUrls: 'योजना URL अपडेट करने के लिए प्रशासक साइन-इन आवश्यक है।',
      errNetworkUpdateUrls: 'योजना URL अपडेट करते समय नेटवर्क त्रुटि हुई।',
      errSignInStatus: 'योजना स्थिति अपडेट करने के लिए प्रशासक साइन-इन आवश्यक है।',
      errUpdateStatus: 'योजना स्थिति अपडेट नहीं की जा सकी।',
      errNetworkStatus: 'योजना स्थिति अपडेट करते समय नेटवर्क त्रुटि हुई।',
      errSignInVerify: 'योजना सत्यापित करने के लिए प्रशासक साइन-इन आवश्यक है।',
      errUpdateVerify: 'सत्यापन स्थिति अपडेट नहीं की जा सकी।',
      errNetworkVerify: 'सत्यापन स्थिति अपडेट करते समय नेटवर्क त्रुटि हुई।',
      errSignInDelete: 'योजना हटाने के लिए प्रशासक साइन-इन आवश्यक है।',
      errDeleteFailed: 'योजना हटाई नहीं जा सकी।',
      okDeleted: 'Supabase से योजना हटा दी गई।',
      errNetworkDelete: 'योजना हटाते समय नेटवर्क त्रुटि हुई।',
      errSignInCsv: 'CSV फ़ाइल आयात करने के लिए प्रशासक साइन-इन आवश्यक है।',
      errCsvFailed: 'CSV आयात विफल रहा।',
      errNetworkCsv: 'CSV अपलोड के दौरान नेटवर्क त्रुटि हुई।',
      errLoadSchemes: 'सरकारी योजना डेटासेट लोड नहीं किया जा सका।',
      errNetworkLoadSchemes: 'सर्वर से सरकारी योजनाएं प्राप्त करते समय नेटवर्क त्रुटि हुई।',
    },
    enums: {
      categories: {
        'Education & Scholarships': 'शिक्षा एवं छात्रवृत्ति',
        'Agriculture & Farmers': 'कृषि एवं किसान',
        'Women & Child Welfare': 'महिला एवं बाल कल्याण',
        'Employment & Skill Development': 'रोजगार एवं कौशल विकास',
        Healthcare: 'स्वास्थ्य सेवा',
        'Housing & Infrastructure': 'आवास एवं बुनियादी ढांचा',
        'Senior Citizens': 'वरिष्ठ नागरिक',
        'Business & Entrepreneurship': 'व्यवसाय एवं उद्यमिता',
        'Disability & Social Security': 'दिव्यांगता एवं सामाजिक सुरक्षा',
      },
      categoryDescs: {
        'Education & Scholarships': 'छात्रवृत्ति, वित्तीय सहायता और विद्यार्थी सहयोग।',
        'Agriculture & Farmers': 'किसान सहायता, सब्सिडी और कृषि समर्थन।',
        'Women & Child Welfare': 'महिला सशक्तिकरण और बाल विकास योजनाएं।',
        'Employment & Skill Development': 'रोजगार अवसर, प्रशिक्षण और कौशल विकास।',
        Healthcare: 'चिकित्सा सहायता और स्वास्थ्य बीमा योजनाएं।',
        'Housing & Infrastructure': 'आवास सहायता और ग्रामीण विकास।',
        'Senior Citizens': 'पेंशन और वृद्धावस्था कल्याण सहायता।',
        'Business & Entrepreneurship': 'ऋण, सब्सिडी और स्टार्टअप सहायता।',
        'Disability & Social Security': 'सहायक उपकरण, पेंशन और दिव्यांग कल्याण।',
      },
      groups: {
        'Senior Citizens': 'वरिष्ठ नागरिक',
        Students: 'विद्यार्थी',
        Farmers: 'किसान',
        Women: 'महिलाएं',
        'Unemployed Citizens': 'बेरोजगार नागरिक',
        Entrepreneurs: 'उद्यमी',
        'Economically Weaker Sections': 'आर्थिक रूप से कमजोर वर्ग',
        'Persons with Disabilities': 'दिव्यांगजन',
      },
      groupDescs: {
        'Senior Citizens': 'पेंशन, स्वास्थ्य सुरक्षा और वृद्धावस्था सहायता।',
        Students: 'छात्रवृत्ति, शुल्क प्रतिपूर्ति और शैक्षणिक सहायता।',
        Farmers: 'आय सहायता, फसल कल्याण और ग्रामीण सुविधाएं।',
        Women: 'प्रत्यक्ष लाभ अंतरण, सशक्तिकरण और मातृत्व देखभाल।',
        'Unemployed Citizens': 'मजदूरी रोजगार, प्रशिक्षण और आजीविका सहायता।',
        Entrepreneurs: 'बिना गारंटी ऋण, सूक्ष्म उद्यम और स्टार्टअप मदद।',
        'Economically Weaker Sections': 'आवास, स्वास्थ्य और आय-आधारित सामाजिक सुरक्षा।',
        'Persons with Disabilities': 'सहायक उपकरण, यूडीआईडी सहायता और सुगम्यता।',
      },
      occupations: {
        Student: 'विद्यार्थी',
        Farmer: 'किसान',
        'Salaried Employee': 'वेतनभोगी कर्मचारी',
        'Self-employed': 'स्व-रोजगार',
        Unemployed: 'बेरोजगार',
        'Business Owner': 'व्यवसाय स्वामी',
        'Senior Citizen': 'वरिष्ठ नागरिक',
        Other: 'अन्य',
      },
      states: {
        'All India': 'संपूर्ण भारत',
        'Andaman and Nicobar Islands': 'अंडमान और निकोबार द्वीप समूह',
        'Andhra Pradesh': 'आंध्र प्रदेश',
        'Arunachal Pradesh': 'अरुणाचल प्रदेश',
        Assam: 'असम',
        Bihar: 'बिहार',
        Chandigarh: 'चंडीगढ़',
        Chhattisgarh: 'छत्तीसगढ़',
        'Dadra and Nagar Haveli and Daman and Diu': 'दादरा और नगर हवेली और दमन और दीव',
        Delhi: 'दिल्ली',
        Goa: 'गोवा',
        Gujarat: 'गुजरात',
        Haryana: 'हरियाणा',
        'Himachal Pradesh': 'हिमाचल प्रदेश',
        'Jammu and Kashmir': 'जम्मू और कश्मीर',
        Jharkhand: 'झारखंड',
        Karnataka: 'कर्नाटक',
        Kerala: 'केरल',
        Ladakh: 'लद्दाख',
        Lakshadweep: 'लक्षद्वीप',
        'Madhya Pradesh': 'मध्य प्रदेश',
        Maharashtra: 'महाराष्ट्र',
        Manipur: 'मणिपुर',
        Meghalaya: 'मेघालय',
        Mizoram: 'मिजोरम',
        Nagaland: 'नागालैंड',
        Odisha: 'ओडिशा',
        Puducherry: 'पुदुचेरी',
        Punjab: 'पंजाब',
        Rajasthan: 'राजस्थान',
        Sikkim: 'सिक्किम',
        'Tamil Nadu': 'तमिलनाडु',
        Telangana: 'तेलंगाना',
        Tripura: 'त्रिपुरा',
        'Uttar Pradesh': 'उत्तर प्रदेश',
        Uttarakhand: 'उत्तराखंड',
        'West Bengal': 'पश्चिम बंगाल',
      },
      levels: {
        Central: 'केंद्रीय',
        State: 'राज्य',
        'State / UT': 'राज्य / केंद्र शासित प्रदेश',
      },
      applicationModes: {
        Online: 'ऑनलाइन',
        Offline: 'ऑफ़लाइन',
        'Online / Offline': 'ऑनलाइन / ऑफ़लाइन',
        'Online / Official Nodal Office': 'ऑनलाइन / आधिकारिक नोडल कार्यालय',
      },
      socialCategories: {
        General: 'सामान्य',
        OBC: 'अन्य पिछड़ा वर्ग (OBC)',
        SC: 'अनुसूचित जाति (SC)',
        ST: 'अनुसूचित जनजाति (ST)',
        'Prefer not to say': 'नहीं बताना चाहते',
      },
      incomeCategories: {
        'Below Poverty Line (BPL)': 'गरीबी रेखा से नीचे (BPL)',
        'Economically Weaker (Up to ₹2.5L)': 'आर्थिक रूप से कमजोर (₹2.5 लाख तक)',
        'Middle Income (₹2.5L – ₹8L)': 'मध्यम आय (₹2.5 लाख – ₹8 लाख)',
        'Above ₹8L': '₹8 लाख से अधिक',
      },
      educations: {
        'Below Class 10': 'कक्षा 10 से कम',
        'Class 10': 'कक्षा 10',
        'Class 12 / Diploma': 'कक्षा 12 / डिप्लोमा',
        Undergraduate: 'स्नातक',
        Postgraduate: 'स्नातकोत्तर',
      },
      areaTypes: {
        Urban: 'शहरी',
        Rural: 'ग्रामीण',
      },
      genders: {
        Male: 'पुरुष',
        Female: 'महिला',
        Other: 'अन्य',
        'Prefer not to say': 'नहीं बताना चाहते',
      },
      eligibilityStatus: {
        eligible: 'पात्र',
        potential: 'अधिक जानकारी आवश्यक',
        'not-eligible': 'अपात्र',
      },
      ruleStatus: {
        matched: 'मेल खाया',
        unmatched: 'मेल नहीं खाया',
        missing: 'अधूरी जानकारी',
      },
      verification: {
        Verified: 'सत्यापित',
        Pending: 'लंबित',
      },
      days: { Mon: 'सोम', Tue: 'मंगल', Wed: 'बुध', Thu: 'गुरु', Fri: 'शुक्र', Sat: 'शनि', Sun: 'रवि' },
    },
    notifications: [
      {
        id: 'n1',
        title: 'वृद्धावस्था पेंशन (IGNOAPS)',
        description: 'पात्र वरिष्ठ नागरिकों (60+) के लिए मासिक पेंशन मार्गदर्शन',
        targetRoute: '#/schemes/nsap-ignoaps',
      },
      {
        id: 'n2',
        title: 'पीएम-किसान सम्मान निधि',
        description: 'आधिकारिक पोर्टल पर भूमि रिकॉर्ड और ई-केवाईसी शर्तें जांचें',
        targetRoute: '#/eligibility/pm-kisan',
      },
      {
        id: 'n3',
        title: 'दिव्यांगजनों के लिए ADIP योजना',
        description: 'सहायक उपकरण पात्रता और यूडीआईडी दस्तावेज़ सूची',
        targetRoute: '#/documents/sadppfaa',
      },
      {
        id: 'n4',
        title: 'पोस्ट-मैट्रिक छात्रवृत्ति',
        description: 'पात्रता नियम और आधिकारिक आवेदन प्रक्रिया देखें',
        targetRoute: '#/schemes/csspostmsossi',
      },
    ],
    faq: [
      {
        q: 'क्या स्कीमसाथी एक सरकारी वेबसाइट है?',
        a: 'नहीं। स्कीमसाथी एक स्वतंत्र सूचनात्मक मंच है जो नागरिकों को योजनाएं आसानी से खोजने में मदद करता है। यह भारत सरकार से संबद्ध या संचालित नहीं है।',
      },
      {
        q: 'योजनाओं की सिफारिश कैसे की जाती है?',
        a: 'आपके द्वारा दर्ज प्रोफ़ाइल विवरण—जैसे राज्य, आयु, व्यवसाय, शिक्षा, सामाजिक वर्ग, दिव्यांगता स्थिति और पारिवारिक आय—की तुलना प्रकाशित योजना नियमों से की जाती है।',
      },
      {
        q: 'क्या ये सुझाव आधिकारिक स्वीकृति हैं?',
        a: 'नहीं। सभी सुझाव और पात्रता जांच केवल सूचनात्मक मार्गदर्शन हैं। अंतिम पात्रता और आवेदन स्वीकृति केवल संबंधित सरकारी प्राधिकरण तय करते हैं।',
      },
      {
        q: 'कौन-से दस्तावेज़ आवश्यक होते हैं?',
        a: 'आमतौर पर पहचान प्रमाण, पता प्रमाण, आय प्रमाण पत्र, बैंक पासबुक, और योजना के अनुसार वर्ग, यूडीआईडी या शिक्षा प्रमाण पत्र आवश्यक होते हैं।',
      },
      {
        q: 'क्या मैं मंच का उपयोग हिंदी या मराठी में कर सकता हूँ?',
        a: 'हाँ। ऊपर दी गई भाषा चयन सूची या स्कीमसाथी एआई सहायक के भीतर से आप अंग्रेजी, हिंदी और मराठी चुन सकते हैं।',
      },
    ],
    resources: [
      { name: 'राष्ट्रीय भारत पोर्टल (India.gov.in)', description: 'भारतीय सरकारी सेवाओं का केंद्रीय प्रवेश द्वार', url: 'https://www.india.gov.in/' },
      { name: 'SchemeSaathi आवेदन मार्गदर्शिका', description: 'चरण-दर-चरण आधिकारिक आवेदन मार्गदर्शन और दस्तावेज़ सूची', url: '#/guidance' },
      { name: 'डिजिलॉकर (DigiLocker)', description: 'सत्यापित प्रमाण पत्रों के लिए डिजिटल दस्तावेज़ वॉलेट', url: 'https://www.digilocker.gov.in/' },
      { name: 'उमंग (UMANG)', description: 'एकीकृत सरकारी मोबाइल एप्लिकेशन', url: 'https://web.umang.gov.in/' },
    ],
  },

  mr: {
    meta: {
      pageTitle: 'स्कीमसाथी — सरकारी लाभांचे तुमचे प्रवेशद्वार',
      languageName: 'मराठी',
    },
    common: {
      home: 'मुख्यपृष्ठ',
      backToHome: 'मुख्यपृष्ठावर परत जा',
      close: 'बंद करा',
      dismiss: 'काढून टाका',
      cancel: 'रद्द करा',
      save: 'जतन करा',
      edit: 'संपादित करा',
      delete: 'हटवा',
      loading: 'लोड होत आहे...',
      retry: 'पुन्हा प्रयत्न करा',
      optional: 'ऐच्छिक',
      mandatory: 'अनिवार्य',
      required: 'आवश्यक',
      allIndia: 'संपूर्ण भारत',
      notProvided: 'उपलब्ध नाही',
      noSchemesLoaded: 'कोणत्याही योजना लोड झालेल्या नाहीत',
      connectSupabaseHint: 'सध्या सूचीमध्ये कोणत्याही सरकारी योजना उपलब्ध नाहीत. कृपया पुन्हा प्रयत्न करा किंवा बॅकएंड सेटिंग्ज तपासा.',
      lastVerified: 'शेवटची पडताळणी',
      source: 'स्रोत',
      verified: 'पडताळणी पूर्ण',
      pending: 'प्रलंबित',
      active: 'सक्रिय',
      inactive: 'निष्क्रिय',
      viewDetails: 'तपशील पहा',
      checkEligibility: 'पात्रता तपासा',
      documents: 'कागदपत्रे',
      applicationGuide: 'अर्ज मार्गदर्शन',
      applyOfficialWebsite: 'अधिकृत संकेतस्थळावर अर्ज करा',
      themeLight: 'लाइट',
      themeDark: 'डार्क',
      switchedToDark: 'डार्क मोड सुरू केला आहे',
      switchedToLight: 'लाइट मोड सुरू केला आहे',
      signInToSaveProfile: 'तुमचे नागरिक प्रोफाइल कायमस्वरूपी जतन करण्यासाठी साइन इन करा.',
      profileSaved: 'नागरिक प्रोफाइल जतन झाले.',
      signInToSaveSchemes: 'योजना तुमच्या खात्यात जतन करण्यासाठी कृपया साइन इन करा.',
      signInToSyncDocs: 'कागदपत्र तयारी तुमच्या खात्याशी जोडण्यासाठी साइन इन करा.',
      more: 'अधिक',
      yes: 'होय',
      no: 'नाही',
      breadcrumb: 'नेव्हिगेशन मार्ग',
      translatingDetails: 'योजनेचा संपूर्ण तपशील मराठीत अनुवादित होत आहे...',
      translationKeyHint: 'थेट योजना अनुवादासाठी सर्व्हरवर GEMINI_API_KEY आवश्यक आहे.',
      originalEnglishPrefix: 'मूळ इंग्रजी नाव:',
      previous: 'मागील',
      next: 'पुढील',
      page: 'पृष्ठ',
      showing: 'दाखवत आहे',
      of: 'पैकी',
      resetAndRetry: 'रीसेट करा व पुन्हा प्रयत्न करा',
      urlPendingVerification: 'अधिकृत URL पडताळणी प्रलंबित आहे',
    },
    header: {
      skipToMain: 'मुख्य मजकुराकडे जा',
      accessibility: 'सुलभता',
      contactUs: 'संपर्क साधा',
      helpCentre: 'मदत केंद्र',
      decreaseFont: 'फॉन्ट आकार कमी करा',
      resetFont: 'फॉन्ट आकार पूर्ववत करा',
      increaseFont: 'फॉन्ट आकार वाढवा',
      selectLanguage: 'भाषा निवडा',
      signIn: 'साइन इन',
      register: 'नोंदणी',
      brandTagline: 'नागरिक लाभ शोध व्यासपीठ',
      citizenPortalTagline: 'नागरिक पोर्टल',
      navHome: 'मुख्यपृष्ठ',
      navAllSchemes: 'सर्व योजना',
      navEligibilityFinder: 'पात्रता शोधक',
      navFinder: 'योजना शोधा',
      navCategories: 'श्रेण्या',
      navSavedSchemes: 'जतन केलेल्या योजना',
      navAbout: 'आमच्याविषयी',
      navRecommendations: 'शिफारसी',
      navEligibility: 'पात्रता तपासणी',
      navDocuments: 'कागदपत्र यादी',
      navGuidance: 'अर्ज मार्गदर्शन',
      notifications: 'सूचना',
      markAllRead: 'सर्व वाचल्याचे चिन्हांकित करा',
      appearance: 'दिसावट',
      light: 'लाइट',
      dark: 'डार्क',
      fontScale: 'फॉन्ट आकार',
      reset: 'रीसेट',
      citizenSupport: 'नागरिक मदत',
      helplineLabel: 'संदर्भ हेल्पलाइन',
      hoursLabel: 'वेळ: सोम–शनि, सकाळी 9:00 – सायं 6:00',
      askAiAssistant: 'एआय योजना सहाय्यकाला विचारा',
      accountMenu: 'खाते मेनू',
      citizenDashboard: 'नागरिक डॅशबोर्ड',
      recommendations: 'शिफारसी',
      adminConsole: 'प्रशासक कन्सोल',
      signOutSwitch: 'साइन आउट / बदला',
      logout: 'लॉग आउट',
      login: 'लॉग इन',
      getStarted: 'सुरू करा',
      dashboardShort: 'डॅशबोर्ड',
      adminShort: 'प्रशासक',
      signInRegister: 'साइन इन / नोंदणी',
      toggleNav: 'नेव्हिगेशन मेनू उघडा/बंद करा',
      toggleThemeLight: 'लाइट मोड सुरू करा',
      toggleThemeDark: 'डार्क मोड सुरू करा',
      displaySettings: 'प्रदर्शन सेटिंग्ज',
      helpAndSupport: 'मदत व सहाय्य',
      languageLabel: 'भाषा',
      portalContextBadge: 'भारतीय नागरिक लाभ शोध पोर्टल',
      primaryNavAria: 'मुख्य नेव्हिगेशन',
    },
    footer: {
      informationalNoticeLabel: 'माहितीपूर्ण सूचना:',
      compactNotice:
        'स्कीमसाथी हे स्वतंत्र माहितीपूर्ण पोर्टल आहे, अधिकृत सरकारी संकेतस्थळ नाही. नेहमी अधिकृत .gov.in / .nic.in पोर्टलवर तपशील पडताळून पहा.',
      home: 'मुख्यपृष्ठ',
      faq: 'वारंवार विचारले जाणारे प्रश्न',
      applicationGuide: 'अर्ज मार्गदर्शन',
      copyright: '© 2026 स्कीमसाथी',
      brandSub: 'सरकारी लाभांचे तुमचे प्रवेशद्वार',
      about:
        'भारतीय नागरिकांना केंद्र व राज्य कल्याण योजना शोधण्यास, पारदर्शकपणे पात्रता तपासण्यास आणि अधिकृत अर्ज कागदपत्रे तयार करण्यास मदत.',
      independentBadge: 'स्वतंत्र नागरिक योजना शोध पोर्टल',
      platformHeading: 'व्यासपीठ',
      supportHeading: 'मदत व प्रवेश',
      officialResourcesHeading: 'अधिकृत संसाधने',
      finderLink: 'वैयक्तिक योजना शोधक',
      recommendationsLink: 'शिफारस डॅशबोर्ड',
      eligibilityLink: 'पात्रता तपासणी',
      documentsLink: 'कागदपत्र यादी',
      guidanceLink: 'अर्ज मार्गदर्शन',
      dashboardLink: 'नागरिक डॅशबोर्ड',
      faqLink: 'वारंवार विचारले जाणारे प्रश्न',
      aiLink: 'एआय योजना सहाय्यक',
      authLink: 'नागरिक साइन इन / नोंदणी',
      adminLink: 'प्रशासक कन्सोल',
      helpline: 'नागरिक हेल्पलाइन (संदर्भ): 1800-11-XXXX',
      hours: 'मदत वेळ: सोम–शनि, सकाळी 9:00 – सायं 6:00',
      fullDisclaimer:
        'अस्वीकरण: स्कीमसाथी हे माहितीपूर्ण व्यासपीठ आहे आणि भारत सरकार किंवा कोणत्याही राज्य शासनाशी संलग्न नाही. अर्ज नेहमी अधिकृत .gov.in किंवा .nic.in पोर्टलवरच सादर करा.',
      exploreSchemesHeading: 'योजना पहा',
      helpPoliciesHeading: 'मदत व धोरणे',
      privacyLink: 'गोपनीयता धोरण',
      termsLink: 'अटी व शर्ती',
      disclaimerLink: 'अस्वीकरण',
      catalogLicensePrefix: 'मुख्य योजना सूची',
      catalogLicenseMid: 'नोंदी, स्नॅपशॉट',
      catalogLicenseSuffix: 'CC BY 4.0 परवान्याअंतर्गत — श्रेय: SmartDuke Technologies. अधिकृत व अर्ज दुवे सक्रिय करण्यापूर्वी काटेकोरपणे तपासले जातात.',
      compactCatalogPrefix: 'सूची',
      datasetSourceShort: 'डेटासेट स्रोत',
      datasetSourceFull: 'भारतीय सरकारी योजना 2025 (Hugging Face)',
      closeDialogAria: 'संवाद बंद करा',
      privacyTitle: 'गोपनीयता व डेटा संरक्षण सूचना',
      privacyBody: [
        'स्कीमसाथी नागरिकांना आधार क्रमांक, बँक खाते तपशील किंवा आर्थिक माहिती न घेता योजना शोधण्याची व पात्रता तपासण्याची सुविधा देते.',
        'खाते तयार करताना तुमच्या जतन केलेल्या योजना, कागदपत्र यादी आणि प्रोफाइल सिंक करण्यासाठी फक्त 6-अंकी ईमेल OTP पडताळणी वापरली जाते.',
        'अनिवार्य नोंदणीशिवायही तुम्ही योजना पाहू शकता आणि तुमच्या ब्राउझरमध्ये बुकमार्क जतन करू शकता.',
      ],
      termsTitle: 'वापराच्या अटी',
      termsBody: [
        'स्कीमसाथी हे नागरिकांना भारतीय केंद्र व राज्य कल्याणकारी योजना समजून घेण्यासाठी मदत करणारे स्वतंत्र माहितीपूर्ण पोर्टल आहे.',
        'पात्रता जुळवणी व सारांश प्रसिद्ध योजना निकषांवर आधारित माहितीपूर्ण मार्गदर्शन आहेत. अंतिम पात्रता, अर्ज मंजुरी व लाभ वितरण केवळ संबंधित शासकीय विभागच ठरवतात.',
        'कोणताही अर्ज सादर करण्यापूर्वी नेहमी पडताळलेल्या .gov.in किंवा .nic.in पोर्टलवर सध्याची मार्गदर्शक तत्त्वे व अंतिम मुदत तपासा.',
      ],
      disclaimerTitle: 'स्वतंत्र व्यासपीठ अस्वीकरण',
      disclaimerBody: [
        'स्कीमसाथी हे भारत सरकारचे किंवा कोणत्याही राज्य शासनाचे अधिकृत संकेतस्थळ नाही व कोणत्याही मंत्रालयाशी संलग्न नाही.',
        'अधिकृत संकेतस्थळ दुवे पडताळलेली सरकारी माहिती पृष्ठे उघडतात; थेट ऑनलाइन अर्ज दुवा निश्चित झाल्यावरच अर्ज बटण दिसते. ऑफलाइन किंवा संशोधन प्रलंबित योजना संबंधित विभागीय कार्यालयात तपासाव्यात.',
      ],
    },
    assistant: {
      title: 'स्कीमसाथी एआय सहाय्यक',
      subtitle: 'बहुभाषिक नागरिक मार्गदर्शन',
      greeting:
        'नमस्कार! मी तुम्हाला सरकारी योजना शोधण्यासाठी, पात्रता अटी समजून घेण्यासाठी, कागदपत्रे तयार करण्यासाठी आणि अधिकृत अर्ज प्रक्रियेसाठी मदत करू शकतो.',
      placeholder: 'योजना, पात्रता किंवा कागदपत्रांबद्दल विचारा...',
      thinking: 'पडताळलेले योजना मार्गदर्शन तपासत आहे...',
      clearConversation: 'संभाषण साफ करा',
      closeAssistant: 'सहाय्यक बंद करा',
      sendMessage: 'संदेश पाठवा',
      toggleLabel: 'एआय सहाय्यक उघडा/बंद करा',
      triggerLabel: 'एआय सहाय्यक',
      languageSelectLabel: 'सहाय्यक भाषा',
      roleLabel: 'भूमिका',
      roleGuide: 'योजना मार्गदर्शक',
      roleEligibility: 'पात्रता विश्लेषक',
      roleDocuments: 'कागदपत्र मार्गदर्शक',
      modeLabel: 'गती',
      modeFast: 'जलद (Flash-Lite)',
      modeBalanced: 'संतुलित (Helium)',
      modeDetailed: 'सविस्तर (Helium High)',
      suggestedPrompts: [
        'ज्येष्ठ नागरिक पेन्शन?',
        'दिव्यांगजन मदत योजना?',
        'शेतकरी व ग्रामीण रोजगार?',
        'माझ्यासाठी पात्रता?',
      ],
      errorGeneric: 'सध्या एआय सहाय्यकाशी संपर्क होऊ शकला नाही. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.',
      errorNetwork: 'स्कीमसाथी एआय सहाय्यकाशी संपर्क साधताना नेटवर्क त्रुटी आली. कृपया इंटरनेट तपासून पुन्हा प्रयत्न करा.',
      errorMissingKey:
        'सर्व्हरवर GEMINI_API_KEY कॉन्फिगर केलेली नसल्यामुळे एआय सहाय्यक उपलब्ध नाही. कृपया Settings → Secrets मध्ये ती जोडून सर्व्हर पुन्हा सुरू करा.',
      configNoticeTitle: 'एपीआय कॉन्फिगरेशन आवश्यक',
      configNoticeBody:
        'सर्व्हरवर सध्या GEMINI_API_KEY सेट नाही. थेट एआय उत्तरांसाठी Settings → Secrets मध्ये ती कॉन्फिगर करा.',
      freeTierNote: 'Gemini Helium व Flash-Lite वापरले जात आहे.',
      multiTurnHint: 'पुढील प्रश्न या संभाषणाचा संदर्भ लक्षात ठेवतात.',
      copyLabel: 'उत्तर कॉपी करा',
      copiedLabel: 'कॉपी केले',
    },
    home: {
      heroBadge: 'नागरिक कल्याण योजना शोध पोर्टल',
      heroTitle: 'सरकारी योजना शोधा. तुमचे हक्काचे लाभ मिळवा.',
      heroDesc:
        'सरकारी योजनांची माहिती घ्या, तुमची पात्रता तपासा आणि एकाच ठिकाणी अधिकृत माहिती व अर्ज पोर्टलपर्यंत पोहोचा.',
      heroCta1: 'माझ्या योजना शोधा',
      heroCta2: 'सर्व योजना पहा',
      heroFeature1: 'सोप्या भाषेत मार्गदर्शन',
      heroFeature2: 'अधिकृत पोर्टल दुवे',
      heroFeature3: 'EN / हिंदी / मराठी',
      heroImgAlt: 'लॅपटॉपवर सरकारी कल्याण योजना पाहणारा भारतीय नागरिक',
      heroFallbackTitle: 'स्कीमसाथी नागरिक पोर्टल',
      heroFallbackDesc: 'भारतभरातील केंद्र आणि राज्य कल्याण योजनांचा एकत्रित शोध.',
      cardActiveSchemes: 'सक्रिय योजना',
      cardEligibilityTitle: 'नियमानुसार',
      cardEligibilitySub: 'पात्रता तपासणी',
      cardDocTitle: '5-टप्पी',
      cardDocSub: 'कागदपत्र मार्गदर्शक',
      popoverSchemesTitle: 'सक्रिय कल्याण योजना',
      popoverSchemesBody:
        'शिक्षण, कृषी, आरोग्य, गृहनिर्माण, महिला कल्याण, दिव्यांग सहाय्य आणि उद्योजकतेतील केंद्र व राज्य योजना—अधिकृत .gov.in पोर्टलशी जोडलेल्या.',
      popoverSchemesCta: 'योजना निर्देशिका पहा',
      popoverEligTitle: 'पारदर्शक पात्रता जुळवणी',
      popoverEligBody:
        'तुमचे वय, राज्य, व्यवसाय, शिक्षण, सामाजिक प्रवर्ग, दिव्यांगत्व स्थिती आणि कौटुंबिक उत्पन्न यांची प्रत्येक योजनेच्या अटींशी तुलना करा.',
      popoverEligCta: 'पात्रता तपासणी उघडा',
      popoverDocTitle: 'परस्परसंवादी कागदपत्र यादी',
      popoverDocBody:
        'आधार, अधिवास प्रमाणपत्र, उत्पन्न दाखला, बँक पासबुक, यूडीआयडी आणि जात प्रमाणपत्राची तयारी तपासा.',
      popoverDocCta: 'कागदपत्रे तयार करा',
      searchTitle: 'तुमच्यासाठी योग्य सरकारी योजना शोधा',
      searchSubtitle: 'तुमच्या गरजांनुसार पडताळलेल्या केंद्र व राज्य योजना शोधा.',
      showingCount: 'दाखवत आहे',
      ofActive: 'पैकी',
      searchPlaceholder: 'योजनेचे नाव, मंत्रालय किंवा शब्दाने शोधा...',
      citizenGroupLabel: 'नागरिक गट:',
      popularLabel: 'लोकप्रिय:',
      popularTags: [
        { key: 'Scholarship', label: 'शिष्यवृत्ती' },
        { key: 'Farmer', label: 'शेतकरी' },
        { key: 'Women', label: 'महिला' },
        { key: 'Employment', label: 'रोजगार' },
        { key: 'Health', label: 'आरोग्य' },
        { key: 'Business', label: 'व्यवसाय' },
      ],
      allStates: 'सर्व राज्ये',
      allAgeGroups: 'सर्व वयोगट',
      age18_25: '18–25 वर्षे',
      age26_59: '26–59 वर्षे',
      age60Plus: '60+ ज्येष्ठ नागरिक',
      allOccupations: 'सर्व व्यवसाय',
      anyIncome: 'कोणतेही उत्पन्न',
      income25L: '₹2.5 लाख पर्यंत',
      income8L: '₹8 लाख पर्यंत',
      incomeNoLimit: 'उत्पन्न मर्यादा नाही',
      anyEducation: 'कोणतेही शिक्षण',
      eduClass10: 'इयत्ता 10+',
      eduGraduate: 'पदवीधर',
      eduAny: 'किमान अट नाही',
      allCategories: 'सर्व श्रेण्या',
      resetFilters: 'फिल्टर रीसेट करा',
      loadingSchemes: 'सरकारी योजना लोड होत आहेत...',
      connectionRequired: 'योजना सूची अनुपलब्ध',
      retryConnection: 'पुन्हा प्रयत्न करा',
      noSchemesMatch: 'निवडलेल्या फिल्टरनुसार कोणतीही योजना आढळली नाही',
      noSchemesMatchHint: 'सर्व उपलब्ध योजना पाहण्यासाठी शोध बदला किंवा फिल्टर रीसेट करा.',
      showAllActive: 'सर्व सक्रिय योजना दाखवा',
      keyBenefit: 'मुख्य लाभ',
      browseCategoriesTitle: 'श्रेणीनुसार योजना पहा',
      browseCategoriesSub: 'नागरिक जीवन टप्पा आणि सहाय्य क्षेत्रानुसार कल्याण योजना शोधा.',
      discoverGroupsTitle: 'नागरिक गटानुसार शोधा',
      discoverGroupsSub:
        'बऱ्याच योजना एकापेक्षा जास्त गटांसाठी असतात—तुमचे परिणाम मर्यादित न करता कोणताही गट निवडा.',
      schemeSingular: 'योजना',
      schemePlural: 'योजना',
      howItWorksTitle: 'स्कीमसाथी कसे कार्य करते',
      howItWorksSub: 'प्रोफाइल शोधापासून अधिकृत सरकारी संकेतस्थळापर्यंत चार सोपे टप्पे.',
      steps: [
        {
          step: '01',
          title: 'तुमचे नागरिक प्रोफाइल तयार करा',
          desc: 'वय, राज्य, व्यवसाय, शिक्षण आणि कौटुंबिक उत्पन्न यासारखी मूलभूत माहिती भरा.',
        },
        {
          step: '02',
          title: 'जुळणाऱ्या योजना मिळवा',
          desc: 'पात्र, अधिक माहिती आवश्यक आणि अपात्र गटांमध्ये वैयक्तिक शिफारसी पहा.',
        },
        {
          step: '03',
          title: 'पात्रता नियम तपासा',
          desc: 'तुमच्या प्रोफाइलनुसार प्रत्येक योजनेच्या अटींची पारदर्शक तुलना करा.',
        },
        {
          step: '04',
          title: 'तयारी करा व अधिकृत अर्ज करा',
          desc: 'कागदपत्र यादी तयार करा आणि थेट अधिकृत .gov.in संकेतस्थळावर जा.',
        },
      ],
      whyChooseTitle: 'स्कीमसाथी का निवडावे',
      whyChooseSub: 'स्पष्टता, सुलभता आणि विश्वासार्ह लोकहित मार्गदर्शनासाठी तयार.',
      whyFeatures: [
        {
          title: 'सोप्या भाषेत सारांश',
          desc: 'गुंतागुंतीचे शासकीय नियम सोप्या लाभ व पात्रता मुद्द्यांमध्ये समजावले आहेत.',
        },
        {
          title: 'नियमानुसार पारदर्शकता',
          desc: 'योजना का जुळते, कुठे अडचण आहे किंवा कोणती माहिती बाकी आहे हे स्पष्ट दिसते.',
        },
        {
          title: 'बहुभाषिक अनुभव',
          desc: 'संपूर्ण व्यासपीठ व एआय चॅटमध्ये इंग्रजी, हिंदी आणि मराठीत सहज बदला.',
        },
        {
          title: 'संवेदनशील माहिती संकलन नाही',
          desc: 'आधार क्रमांक, ओटीपी किंवा बँक तपशील न देता योजना शोधा.',
        },
        {
          title: 'थेट अधिकृत पोर्टल दुवे',
          desc: 'प्रत्येक योजना कार्ड पडताळलेल्या .gov.in किंवा .nic.in संकेतस्थळाशी जोडलेले आहे.',
        },
      ],
      officialResourcesTitle: 'अधिकृत सरकारी संसाधने',
      officialResourcesSub: 'प्रमुख भारतीय डिजिटल शासन पोर्टल थेट उघडा.',
      faqTitle: 'वारंवार विचारले जाणारे प्रश्न',
      faqSub: 'स्कीमसाथी योजना शोधात कशी मदत करते याची झटपट उत्तरे.',
      closeCardDetails: 'कार्ड तपशील बंद करा',
      searchSchemesBtn: 'योजना शोधा',
      heroPortraitTitle: 'नागरिक कल्याण प्रवेश',
      heroPortraitSub: 'केंद्र व राज्य लाभ निर्देशिका',
      trustFeature1Desc: 'लाभ, पात्रता निकष व आवश्यक कागदपत्रे',
      trustFeature2Title: 'अधिकृत व अर्ज दुवे स्वतंत्र ठेवलेले',
      trustFeature2Desc: 'पडताळलेली सरकारी माहिती पृष्ठे विरुद्ध थेट अर्ज पोर्टल',
      trustFeature3DescPrefix: 'सर्व',
      trustFeature3DescSuffix: 'योजना राज्य, स्तर व गरजेनुसार फिल्टर करा',
      browseAllCountPrefix: 'सर्व',
      browseAllCountSuffix: 'योजना पहा',
      verifiedOfficialListings: 'पडताळलेल्या अधिकृत नोंदी',
      featuredHeading: 'प्रमुख सरकारी योजना',
      featuredSubPrefix: 'पडताळलेले अधिकृत सरकारी पोर्टल असलेल्या प्रमुख योजना. निर्देशिकेतील सर्व',
      featuredSubSuffix: 'योजना पहा.',
      exploreAllSchemesBtn: 'सर्व योजना पहा',
      removeSavedAria: 'जतन केलेल्यांमधून काढून टाका',
      saveSchemeAria: 'योजना जतन करा',
      officialAndApplyVerified: 'अधिकृत व अर्ज पोर्टल पडताळलेले',
      verifiedOfficialWebsite: 'पडताळलेले अधिकृत संकेतस्थळ',
      catalogEntry: 'सूची नोंद',
      stateSectionEyebrow: 'केंद्र व राज्य व्याप्ती',
      stateSectionTitle: 'राज्य किंवा केंद्रशासित प्रदेशानुसार योजना शोधा',
      stateSectionDesc: 'लागू नागरिक लाभ पाहण्यासाठी केंद्रीय योजना किंवा तुमचे राज्य / केंद्रशासित प्रदेश निवडा.',
      chooseStateAria: 'राज्य किंवा केंद्रशासित प्रदेश निवडा',
      selectAnyStateOption: 'कोणतेही राज्य / केंद्रशासित प्रदेश निवडा...',
      allIndiaCentralOption: 'संपूर्ण भारत (केंद्रीय योजना)',
      viewStateSchemesBtn: 'राज्य योजना पहा',
      allIndiaCentralShort: 'संपूर्ण भारत (केंद्रीय)',
      finderIntroEyebrow: 'मार्गदर्शित पात्रता शोध',
      finderIntroTitle: 'तुम्ही पात्र ठरू शकता अशा सरकारी योजना शोधा.',
      finderIntroDesc:
        'तुमचे वय, राज्य, व्यवसाय, कौटुंबिक उत्पन्न आणि शिक्षणाबद्दल काही सोप्या प्रश्नांची उत्तरे द्या. आमचे पारदर्शक नियम इंजिन प्रत्येक योजनेची नियमानुसार तपासणी करते.',
      startFinderBtn: 'पात्रता शोधक सुरू करा',
      checkRulesBtn: 'विशिष्ट योजना नियम तपासा',
      finderHighlights: [
        { title: 'नियमानुसार जुळवणी', desc: 'जुळलेले / अपूर्ण / न जुळणारे निकष स्पष्ट दिसतात' },
        { title: 'कागदपत्र यादी', desc: 'आधार, उत्पन्न, अधिवास व यूडीआईडी पुरावे तपासा' },
        { title: 'आधार क्रमांक आवश्यक नाही', desc: 'बँक तपशील न देता निश्चिंतपणे योजना पहा' },
        { title: 'अधिकृत पोर्टल दुवे', desc: 'पडताळलेले सरकारी पोर्टल दुवे स्वतंत्र व स्पष्ट' },
      ],
      simpleProcessEyebrow: 'सोपी प्रक्रिया',
      howSteps: [
        {
          num: 'टप्पा 01',
          title: 'योग्य योजना शोधा',
          desc: 'श्रेणी, ठिकाण, मंत्रालय किंवा नागरिक प्रोफाइलनुसार केंद्र व राज्य योजना शोधा.',
        },
        {
          num: 'टप्पा 02',
          title: 'निकष व कागदपत्रे समजून घ्या',
          desc: 'सोप्या भाषेत लाभ, पारदर्शक पात्रता तपासणी व अनिवार्य प्रमाणपत्रे पहा.',
        },
        {
          num: 'टप्पा 03',
          title: 'पडताळलेल्या अधिकृत पोर्टलला भेट द्या',
          desc: 'तयार झाल्यावर थेट पडताळलेल्या सरकारी माहिती पृष्ठावर किंवा अर्ज पोर्टलवर जा.',
        },
      ],
      aboutEyebrow: 'स्कीमसाथी विषयी',
      aboutIndependentSuffix: 'स्कीमसाथी हे स्वतंत्र माहितीपूर्ण शोध पोर्टल आहे आणि कोणत्याही सरकारी विभागाशी संलग्न नाही.',
      browseDirectoryBtn: 'योजना निर्देशिका पहा',
    },
    allSchemes: {
      pageTitle: 'सर्व सरकारी योजना निर्देशिका',
      pageSubtitlePrefix: 'नाव, मंत्रालय, श्रेणी किंवा लाभार्थी गटानुसार',
      pageSubtitleSuffix: 'केंद्र व राज्य कल्याण योजना शोधा. अधिकृत व अर्ज दुवे पडताळणी पूर्ण असल्यासच उघडतात.',
      matchingSchemesSuffix: 'जुळणाऱ्या योजना',
      verifiedOfficialUrlsSuffix: 'पडताळलेले अधिकृत URL',
      searchPlaceholder: 'योजनेचे नाव, विभाग, मंत्रालय किंवा शब्दाने शोधा...',
      searchAria: 'सर्व सरकारी योजना शोधा',
      clearSearchAria: 'शोध साफ करा',
      filterDirectory: 'निर्देशिका फिल्टर करा',
      reset: 'रीसेट',
      govLevel: 'शासन स्तर',
      levelAll: 'सर्व',
      levelCentral: 'केंद्रीय',
      levelStateUt: 'राज्य / केंद्रशासित',
      stateUtLabel: 'राज्य / केंद्रशासित प्रदेश',
      allIndiaCentral: 'संपूर्ण भारत (केंद्रीय)',
      categoryLabel: 'श्रेणी',
      beneficiaryGroup: 'लाभार्थी गट',
      allGroups: 'सर्व नागरिक गट',
      portalVerification: 'पोर्टल पडताळणी',
      filterAll: 'सर्व योजना',
      filterVerifiedLinks: 'पडताळलेले अधिकृत दुवे',
      filterPendingResearch: 'संशोधन प्रलंबित',
      needPersonalisedTitle: 'वैयक्तिक शिफारसी हव्या आहेत?',
      needPersonalisedDesc: 'आमच्या मार्गदर्शित पात्रता शोधकामध्ये तुमचे वय, उत्पन्न, राज्य आणि व्यवसाय भरा.',
      openFinderCta: 'पात्रता शोधक उघडा →',
      catalogRecordsSuffix: 'सूची नोंदी',
      filtersBtn: 'फिल्टर',
      sortAria: 'योजना क्रमवारी',
      sortVerifiedFirst: 'क्रम: पडताळलेल्या प्रथम',
      sortNameAsc: 'क्रम: नाव (अ–ज्ञ / A–Z)',
      sortNameDesc: 'क्रम: नाव (ज्ञ–अ / Z–A)',
      filterSchemesTitle: 'योजना फिल्टर करा',
      closeFiltersAria: 'फिल्टर बंद करा',
      zeroSchemesFound: '0 योजना आढळल्या',
      sortByLabel: 'क्रमवारी:',
      sortRelevanceVerified: 'सुसंगतता व पडताळलेल्या प्रथम',
      sortSchemeAZ: 'योजनेचे नाव (A–Z)',
      sortSchemeZA: 'योजनेचे नाव (Z–A)',
      unableToLoadDir: 'निर्देशिका लोड होऊ शकली नाही',
      verifiedOfficialAndApp: 'पडताळलेले अधिकृत व अर्ज पोर्टल',
      verifiedOfficialSource: 'पडताळलेला अधिकृत स्रोत',
      officialLinkPending: 'अधिकृत दुवा पडताळणी प्रलंबित',
      removeSavedAriaPrefix: 'जतन केलेल्यांमधून काढून टाका:',
      saveSchemeAriaPrefix: 'योजना जतन करा:',
      errLoadDir: 'सरकारी योजना लोड करता आल्या नाहीत.',
      errNetworkDir: 'योजना निर्देशिका लोड करताना नेटवर्क त्रुटी आली.',
    },
    picker: {
      searchPrefix: 'सर्व',
      searchSuffix: 'योजनांमध्ये नाव, राज्य किंवा मंत्रालयानुसार शोधा...',
      clearAria: 'योजना शोध साफ करा',
    },
    finder: {
      breadcrumb: 'वैयक्तिक योजना शोधक',
      title: 'वैयक्तिक योजना शोधक',
      subtitle: 'तुमच्या प्रोफाइलनुसार केंद्र व राज्य योजना शोधण्यासाठी काही सोप्या प्रश्नांची उत्तरे द्या.',
      stepOf: 'टप्पा',
      completePct: 'पूर्ण',
      stepPersonal: 'वैयक्तिक',
      stepProfessional: 'व्यावसायिक',
      stepFinancial: 'आर्थिक',
      stepEducation: 'शिक्षण व आवडी',
      personalHeading: 'वैयक्तिक माहिती',
      personalSub: 'वय मर्यादा, लिंग/दिव्यांग तरतुदी आणि राज्य अधिवास अटी तपासण्यासाठी उपयुक्त.',
      fullName: 'पूर्ण नाव',
      fullNamePlaceholder: 'तुमचे पूर्ण नाव लिहा',
      ageLabel: 'वय (वर्षे)',
      agePlaceholder: 'उदा. 24',
      genderLabel: 'लिंग',
      stateLabel: 'राज्य / केंद्रशासित प्रदेश',
      selectState: 'राज्य निवडा',
      districtLabel: 'जिल्हा / शहर',
      districtPlaceholder: 'उदा. पुणे',
      areaTypeLabel: 'क्षेत्र प्रकार',
      socialCategoryLabel: 'सामाजिक प्रवर्ग (ऐच्छिक)',
      pwdLabel: 'दिव्यांग व्यक्ती (PwD)',
      pwdHint: 'ऐच्छिक — 40%+ दिव्यांगत्व / यूडीआईडी योजनांच्या अचूक तपासणीसाठी.',
      disabilityPctLabel: 'दिव्यांगत्व टक्केवारी (0–100%)',
      disabilityPctPlaceholder: 'उदा. 40',
      professionalHeading: 'व्यावसायिक प्रोफाइल',
      professionalSub: 'लक्षित अनुदान, पेन्शन व रोजगार योजना पाहण्यासाठी मुख्य व्यवसाय निवडा.',
      financialHeading: 'आर्थिक माहिती',
      financialSub: 'बऱ्याच शिष्यवृत्ती, पेन्शन, गृहनिर्माण व आरोग्य योजना कौटुंबिक उत्पन्नावर आधारित असतात.',
      annualIncomeLabel: 'वार्षिक कौटुंबिक उत्पन्न (₹)',
      annualIncomePlaceholder: 'उदा. 310000',
      incomeCategoryLabel: 'उत्पन्न गट',
      selectCategory: 'गट निवडा',
      ewsLabel: 'माझ्याकडे वैध EWS / BPL प्रमाणपत्र आहे',
      ewsHint: 'ऐच्छिक — शुल्क सवलत व उत्पन्न-आधारित सुरक्षा योजनांसाठी उपयुक्त.',
      eduHeading: 'शिक्षण व कल्याण आवडी',
      eduSub: 'तुमची शैक्षणिक पात्रता आणि लागू नागरिक गट निवडा.',
      highestEduLabel: 'उच्चतम शिक्षण',
      selectQualification: 'पात्रता निवडा',
      currentEduLabel: 'सध्याचा अभ्यासक्रम / स्थिती',
      currentEduPlaceholder: 'उदा. बी.टेक तृतीय वर्ष',
      groupsLabel: 'लागू / आवडीचे नागरिक गट',
      groupsHint: 'जितके गट लागू असतील तितके निवडा—शिफारसी केवळ एका गटापुरत्या मर्यादित नाहीत.',
      categoriesLabel: 'आवडीच्या योजना श्रेण्या',
      supportingHeading: 'ऐच्छिक सहाय्यक पुष्टी',
      suppCatCert: 'वैध जात / प्रवर्ग प्रमाणपत्र व 75% उपस्थिती नोंद आहे',
      suppLand: 'शेती जमीन नोंद (7/12 उतारा / खतौनी) उपलब्ध आहे',
      suppBusiness: 'कर्ज योजनांसाठी व्यवसाय आराखडा / कोटेशन तयार आहे',
      notesLabel: 'अतिरिक्त नोंदी (ऐच्छिक)',
      notesPlaceholder: 'कोणतेही विशिष्ट उद्दिष्ट (उदा. ज्येष्ठ पेन्शन, सहाय्यक साधने, दुग्ध अनुदान)...',
      saveAccountConsent: 'साइन इन असल्यास हे प्रोफाइल तुमच्या स्कीमसाथी खात्यात जतन करा (आधार किंवा बँक तपशील आवश्यक नाही).',
      previous: 'मागे',
      nextStep: 'पुढील टप्पा',
      submitBtn: 'माझ्या पात्र योजना शोधा',
      errName: 'शिफारसींसाठी कृपया तुमचे पूर्ण नाव लिहा.',
      errAge: 'कृपया 1 ते 120 वर्षांमधील वैध वय लिहा.',
      errState: 'कृपया तुमचे राज्य किंवा केंद्रशासित प्रदेश निवडा.',
      errDistrict: 'कृपया तुमचा जिल्हा किंवा शहर लिहा.',
      errOccupation: 'कृपया तुमचा मुख्य व्यवसाय निवडा.',
      errIncome: 'कृपया अंदाजे वार्षिक कौटुंबिक उत्पन्न लिहा (नसल्यास 0 लिहा).',
      errIncomeCategory: 'कृपया तुमचा उत्पन्न गट निवडा.',
      errEducation: 'कृपया तुमची उच्चतम शैक्षणिक पात्रता निवडा.',
    },
    recommendations: {
      title: 'तुमच्यासाठी शिफारस केलेल्या योजना',
      matchedFor: 'प्रोफाइल:',
      perYear: '/वर्ष',
      editProfile: 'नागरिक प्रोफाइल संपादित करा',
      disclaimerLabel: 'केवळ माहितीपूर्ण मार्गदर्शन:',
      disclaimerBody:
        'खालील परिणाम अधिकृत नियमांनुसार तुमच्या प्रोफाइलवरून काढले आहेत. अंतिम पात्रता व मंजुरी केवळ संबंधित शासकीय विभाग ठरवतात.',
      kpiTotal: 'तपासलेल्या एकूण योजना',
      kpiEligible: 'पात्र',
      kpiPotential: 'अधिक माहिती आवश्यक',
      kpiSaved: 'जतन केलेल्या योजना',
      tabAll: 'सर्व',
      savedBtn: 'जतन केले',
      saveBtn: 'योजना जतन करा',
      keyBenefits: 'मुख्य लाभ',
      criteriaCheck: 'पात्रता तपासणी',
      matchedSuffix: 'जुळले',
      requiredDocuments: 'आवश्यक कागदपत्रे',
      docsListed: 'कागदपत्रे सूचीबद्ध',
      mandatorySuffix: 'अनिवार्य',
      previewChecklist: 'यादी पहा',
      emptyFilter: 'या फिल्टरमध्ये सध्या कोणतीही योजना नाही.',
      viewAllReviewed: 'सर्व तपासलेल्या योजना पहा',
      filterPlaceholder: 'जुळणाऱ्या योजना फिल्टर करा...',
      levelAria: 'शासन स्तर',
      allLevelsOption: 'सर्व स्तर (केंद्र व राज्य)',
      centralSchemesOption: 'केंद्रीय योजना',
      stateSchemesOption: 'राज्य / केंद्रशासित योजना',
      stateAria: 'राज्य फिल्टर',
      categoryAria: 'श्रेणी फिल्टर',
      evaluatingText: 'तुमच्या प्रोफाइलनुसार योजनांची तपासणी सुरू आहे...',
      forGroupsPrefix: 'लक्षित गट:',
      verifyDocsOnPortal: 'अधिकृत पोर्टलवर आवश्यक कागदपत्रे तपासा',
      officialWebsitePrefix: 'अधिकृत संकेतस्थळ:',
      errCompute: 'वैयक्तिक शिफारसी तयार करता आल्या नाहीत.',
      errNetwork: 'तुमच्या प्रोफाइलशी योजना जुळवताना नेटवर्क त्रुटी आली.',
    },
    details: {
      breadcrumbSchemes: 'योजना',
      targetGroupsLabel: 'लक्षित गट:',
      overviewTitle: 'योजनेचा आढावा व उद्दिष्टे',
      coreObjectives: 'मुख्य उद्दिष्टे',
      benefitsTitle: 'लाभ व आर्थिक सहाय्य',
      eligibilityTitle: 'पात्रता निकष',
      compareProfile: 'माझ्या प्रोफाइलशी तुलना करा',
      documentsTitle: 'आवश्यक कागदपत्रे',
      openChecklist: 'परस्परसंवादी यादी उघडा',
      howToApplyTitle: 'अर्ज कसा करावा',
      applicationWindow: 'अर्ज कालावधी',
      importantConditions: 'महत्त्वाच्या अटी',
      yourStatus: 'तुमची पात्रता स्थिती',
      matchedWord: 'जुळले',
      unmatchedWord: 'असफल',
      missingInfoWord: 'माहिती अपूर्ण',
      primaryBenefit: 'मुख्य लाभ',
      documentReadiness: 'कागदपत्र तयारी',
      readySuffix: 'तयार',
      checkDetailedElig: 'सविस्तर पात्रता तपासा',
      prepareChecklist: 'कागदपत्र यादी तयार करा',
      applicationGuidance: 'अर्ज मार्गदर्शन',
      savedToPortal: 'पोर्टलमध्ये जतन',
      saveScheme: 'योजना जतन करा',
      officialSourceLabel: 'अधिकृत स्रोत',
      verifiedWord: 'पडताळलेले',
      loadingDetails: 'योजना तपशील लोड होत आहे...',
      notFoundText: 'विनंती केलेली योजना डेटासेटमध्ये सापडली नाही.',
      browseHintText: 'उपलब्ध योजना पाहण्यासाठी कृपया मुख्यपृष्ठावर परत जा.',
      pendingVerificationLabel: 'पडताळणी प्रलंबित',
      verificationNoteLabel: 'पडताळणी नोंद:',
      verificationNoticeLabel: 'पडताळणी सूचना:',
      verificationNoticeText: 'अर्ज सादर करण्यापूर्वी अधिकृत सरकारी संकेतस्थळावर अंतिम पात्रता अटी, लाभाची रक्कम व आवश्यक कागदपत्रे नक्की तपासा.',
      deptMinistryHeading: 'विभाग व मंत्रालय',
      ministryLabel: 'मंत्रालय',
      relevantMinistryFallback: 'संबंधित केंद्रीय / राज्य मंत्रालय',
      implementingDeptLabel: 'अंमलबजावणी विभाग',
      notSpecifiedFallback: 'स्नॅपशॉटमध्ये नमूद नाही',
      coverageLevelLabel: 'व्याप्ती व स्तर',
      applicationModeLabel: 'अर्ज माध्यम',
      onlineOrNodalFallback: 'ऑनलाइन / अधिकृत नोडल कार्यालय',
      exclusionsTitle: 'अपवाद / कोण पात्र ठरणार नाही',
      docsNotListedFallback: 'या डेटासेट स्नॅपशॉटमध्ये विशिष्ट कागदपत्रांची यादी दिलेली नाही. कृपया अधिकृत पोर्टलवर आवश्यक कागदपत्रांची खात्री करा.',
      stepsNotListedFallback: 'या डेटासेट स्नॅपशॉटमध्ये सविस्तर अर्ज टप्पे दिलेले नाहीत. अधिकृत सूचनांसाठी उजवीकडील अधिकृत संकेतस्थळ किंवा अर्ज पोर्टल दुवे पहा.',
      faqHeading: 'वारंवार विचारले जाणारे प्रश्न',
      appPortalLabel: 'अर्ज पोर्टल:',
      guidelinePdfLabel: 'अधिकृत मार्गदर्शिका (PDF)',
    },
    eligibility: {
      title: 'पात्रता तपासणी',
      subtitle: 'तुमच्या सक्रिय नागरिक प्रोफाइलसोबत नियमानुसार पारदर्शक तुलना.',
      editProfileInputs: 'प्रोफाइल माहिती बदला',
      selectSchemeLabel: 'तपासणीसाठी सरकारी योजना निवडा',
      kpiMatched: 'जुळणारे निकष',
      kpiUnmatched: 'न जुळणारे निकष',
      kpiMissing: 'अपूर्ण माहिती',
      tableTitle: 'नियमानुसार तपशील',
      overallLabel: 'एकूण निष्कर्ष:',
      colCriterion: 'निकष',
      colProfile: 'तुमचे प्रोफाइल',
      colRequirement: 'योजनेची अट',
      colStatus: 'स्थिती',
      colExplanation: 'स्पष्टीकरण',
      confirmExtraPrefix: 'सहाय्यक अटीची पुष्टी करा:',
      nextStepLabel: 'पुढील टप्पा:',
      nextStepConfirm: 'अंतिम पात्रतेची खात्री नेहमी येथे करा:',
      schemeDetailsBtn: 'योजना तपशील',
      applicationGuideBtn: 'अर्ज मार्गदर्शक',
      prepareDocsBtn: 'कागदपत्रे तयार करा',
      loadingCriteria: 'योजना पात्रता निकष लोड होत आहेत...',
    },
    documents: {
      breadcrumb: 'कागदपत्र यादी',
      title: 'कागदपत्र तयारी यादी',
      subtitle: 'अधिकृत सरकारी संकेतस्थळावर जाण्यापूर्वी तुमची तयारी तपासा.',
      saveBtn: 'यादी प्रगती जतन करा',
      savedNoticePrefix: 'कागदपत्र प्रगती नोंदवली',
      savedNoticeSuffix: 'तयार. खात्यात जतन करण्यासाठी साइन इन करा.',
      activeSchemeLabel: 'सक्रिय योजना कागदपत्र यादी',
      readinessTitle: 'तयारी प्रगती',
      readyOfTotal: 'तयार',
      readyBadge: 'तयार',
      pendingBadge: 'प्रलंबित',
      howToObtain: 'कसे मिळवावे:',
      nextStripTitle: 'पुढील: 5-टप्पी अर्ज मार्गदर्शन',
      nextStripSub: 'अनिवार्य कागदपत्रे तयार झाल्यावर या टप्प्यांचे पालन करा.',
      openFullGuide: 'पूर्ण मार्गदर्शिका उघडा',
      fiveSteps: [
        { num: '1', title: 'नोंदणी', desc: 'मोबाईल ओटीपीने अधिकृत संकेतस्थळावर खाते तयार करा.' },
        { num: '2', title: 'फॉर्म भरा', desc: 'वैयक्तिक, उत्पन्न व बँक खाते तपशील भरा.' },
        { num: '3', title: 'कागदपत्रे अपलोड', desc: 'तयार कागदपत्रांच्या स्पष्ट PDF/JPG प्रती जोडा.' },
        { num: '4', title: 'पडताळणी व सादर', desc: 'माहिती तपासून पावती क्रमांक जतन करा.' },
        { num: '5', title: 'स्थिती पहा', desc: 'अधिकृत पोर्टलवर अर्जाची स्थिती तपासा.' },
      ],
      loadingChecklist: 'कागदपत्र यादी लोड होत आहे...',
      docsNotListedPrefix: 'या डेटासेट स्नॅपशॉटमध्ये विशिष्ट आवश्यक कागदपत्रे दिलेली नाहीत. कृपया थेट',
      officialPortalWord: 'अधिकृत पोर्टल',
      officialWebsitePending: 'अधिकृत सरकारी संकेतस्थळ (पडताळणी प्रलंबित)',
    },
    guidance: {
      breadcrumb: 'अर्ज मार्गदर्शन',
      title: 'टप्प्याटप्प्याने अर्ज मार्गदर्शन',
      subtitle: 'योजनेसाठी अधिकृत अर्ज मार्गदर्शक:',
      guidingForLabel: 'निवडलेली योजना',
      steps: [
        {
          num: '01',
          title: 'अधिकृत सरकारी संकेतस्थळावर जा',
          desc: 'वैयक्तिक माहिती भरण्यापूर्वी पत्ता HTTPS व .gov.in किंवा .nic.in डोमेनवर असल्याची खात्री करा.',
          tip: 'शोध जाहिरातींवर क्लिक न करता अधिकृत पोर्टल थेट बुकमार्क करा.',
        },
        {
          num: '02',
          title: 'नागरिक नोंदणी पूर्ण करा',
          desc: 'सक्रिय मोबाईल क्रमांक व ईमेलने नोंदणी करून वन-टाइम रजिस्ट्रेशन (OTR) किंवा अर्जदार आयडी मिळवा.',
          tip: 'आधारशी जोडलेला मोबाईल क्रमांक वापरा म्हणजे एसएमएस सूचना थेट मिळतील.',
        },
        {
          num: '03',
          title: 'प्रोफाइल व योजना निवड भरा',
          desc: 'अधिकृत प्रमाणपत्रांनुसार नाव, पत्ता, उत्पन्न व व्यवसायाचा अचूक तपशील भरून योजना निवडा.',
          tip: 'नाव व जन्मतारीख आधार कार्ड व बँक पासबुकशी तंतोतंत जुळत असल्याची खात्री करा.',
        },
        {
          num: '04',
          title: 'स्पष्ट सहाय्यक कागदपत्रे अपलोड करा',
          desc: 'पोर्टलच्या आकार मर्यादेत स्पष्ट PDF/JPG अपलोड करा व अधिवास, उत्पन्न, यूडीआईडी किंवा जमीन नोंद वैध असल्याचे तपासा.',
          tip: 'डिजिलॉकरवरील प्रमाणपत्रे बहुतेक प्रमुख पोर्टलवर स्वीकारली जातात.',
        },
        {
          num: '05',
          title: 'अर्ज सादर करा व स्थिती पहा',
          desc: 'अंतिम सादरीकरणापूर्वी सर्व तपशील तपासा व अर्ज आयडी असलेली PDF पावती डाउनलोड करून डीबीटी/मंजुरी स्थिती पहा.',
          tip: 'कार्यालयीन पडताळणीसाठी पावतीची प्रिंट प्रत जपून ठेवा.',
        },
      ],
      verifiedPortalBadge: 'पडताळलेले अधिकृत संकेतस्थळ',
      readyTitle: 'अधिकृत संकेतस्थळावर अर्ज करण्यासाठी तयार?',
      readyBodyPrefix: 'स्कीमसाथी सरकारी अर्ज स्वीकारत नाही. अधिकृत नोंदणीसाठी थेट',
      readyBodySuffix: 'येथे जा.',
      securityTitle: 'सुरक्षा सूचना:',
      securityBody:
        'योजना मंजुरीची हमी देणाऱ्या कोणत्याही मध्यस्थाला पैसे देऊ नका व तुमचा OTP, ATM PIN, UPI PIN किंवा बँक पासवर्ड कधीही शेअर करू नका.',
      loadingGuidance: 'अर्ज मार्गदर्शन लोड होत आहे...',
      officialProcedurePrefix: 'अधिकृत अर्ज प्रक्रिया',
      visitIndiaGov: 'India.gov.in ला भेट द्या',
      guidelinePdfShort: 'मार्गदर्शिका PDF',
    },
    dashboard: {
      overview: 'आढावा',
      myProfile: 'माझे प्रोफाइल',
      recommendedSchemes: 'शिफारस केलेल्या योजना',
      savedSchemes: 'जतन केलेल्या योजना',
      eligibilityHistory: 'पात्रता इतिहास',
      documentChecklist: 'कागदपत्र यादी',
      aiAssistant: 'एआय सहाय्यक',
      logout: 'लॉग आउट',
      namaste: 'नमस्कार',
      welcomeSub: 'तुमच्या वैयक्तिक योजना, जतन केलेले कार्यक्रम आणि कागदपत्र तयारी एकाच ठिकाणी पहा.',
      profileCompletion: 'प्रोफाइल पूर्णता',
      updateProfile: 'प्रोफाइल अद्ययावत करा',
      viewMatched: 'जुळणाऱ्या योजना पहा →',
      openSaved: 'जतन यादी उघडा →',
      continueChecklist: 'यादी पुढे सुरू ठेवा →',
      documentsReady: 'तयार कागदपत्रे',
      topRecommended: 'प्रमुख शिफारस केलेल्या योजना',
      viewAll: 'सर्व पहा',
      rulesMatched: 'नियम जुळले',
      openDetails: 'तपशील उघडा',
      recentActivity: 'अलीकडील घडामोडी',
      noSavedYet: 'तुम्ही अद्याप कोणतीही योजना जतन केलेली नाही.',
      browseRecommendations: 'शिफारसी पहा',
      detailsBtn: 'तपशील',
      eligibilityBtn: 'पात्रता',
      colScheme: 'योजना',
      colStatus: 'स्थिती',
      colRulesMatched: 'जुळलेले नियम',
      colChecked: 'तपासणी वेळ',
      colAction: 'कृती',
      recheck: 'पुन्हा तपासा',
      signInRequiredTitle: 'नागरिक कार्यक्षेत्रासाठी साइन इन आवश्यक आहे',
      signInRequiredDesc: 'जतन केलेल्या योजना, पात्रता इतिहास आणि सिंक केलेले प्रोफाइल पाहण्यासाठी 6-अंकी ईमेल OTP सह साइन इन करा.',
      signInRequiredBtn: 'ईमेल OTP सह साइन इन करा',
      browserBookmarksSub: 'या ब्राउझरमध्ये जतन केलेल्या सरकारी योजना.',
      signInToSync: 'सिंक करण्यासाठी साइन इन करा',
      citizenMember: 'नागरिक सदस्य',
      verifiedAccountBadge: 'पडताळलेले नागरिक खाते',
    },
    auth: {
      backToHome: 'मुख्यपृष्ठावर परत जा',
      portalTitle: 'स्कीमसाथी पोर्टल',
      portalSubtitle: 'तुमच्या वैयक्तिक योजना कार्यक्षेत्रासाठी साइन इन करा.',
      setupTitle: 'सेटअप आवश्यक:',
      setupBodySuffix: 'Settings → Secrets मध्ये जोडून खाते प्रमाणीकरण व डेटाबेस सिंक सुरू करा.',
      smtpSetupTitle: 'Gmail SMTP सेटअप आवश्यक:',
      smtpSetupBody: 'थेट 6-अंकी ईमेल OTP पाठवण्यासाठी Settings → Secrets मध्ये GMAIL_USER आणि GMAIL_APP_PASSWORD जोडा.',
      signIn: 'साइन इन',
      register: 'नोंदणी',
      emailLabel: 'ईमेल पत्ता',
      emailPlaceholder: 'you@example.in',
      passwordLabel: 'पासवर्ड',
      passwordPlaceholder: 'तुमचा पासवर्ड लिहा',
      forgotPassword: 'पासवर्ड विसरलात?',
      signInBtn: 'पोर्टलवर साइन इन करा',
      fullNameLabel: 'पूर्ण नाव',
      fullNamePlaceholder: 'तुमचे पूर्ण नाव लिहा',
      createPasswordLabel: 'पासवर्ड तयार करा',
      minCharsPlaceholder: 'किमान 6 अक्षरे',
      confirmPasswordLabel: 'पासवर्डची पुष्टी करा',
      reenterPlaceholder: 'पासवर्ड पुन्हा लिहा',
      createAccountBtn: 'नागरिक खाते तयार करा',
      resetTitle: 'पासवर्ड रीसेट करा',
      resetSubtitle: 'पुनर्प्राप्ती सूचनांसाठी तुमचा नोंदणीकृत ईमेल लिहा.',
      sendResetBtn: 'रीसेट सूचना पाठवा',
      backToSignIn: 'साइन इनवर परत जा',
      adminNote: 'प्रशासक खाती ईमेल साइन-इन वापरतात',
      continueGuest: 'अतिथी म्हणून पुढे जा →',
      errEmailPwd: 'कृपया ईमेल पत्ता आणि पासवर्ड दोन्ही लिहा.',
      errRegisterFields: 'पूर्ण नाव, वैध ईमेल आणि किमान 6 अक्षरांचा पासवर्ड लिहा.',
      errPwdMismatch: 'पासवर्ड जुळत नाहीत. कृपया पुन्हा लिहा.',
      errForgotEmail: 'कृपया तुमच्या खात्याशी जोडलेला ईमेल पत्ता लिहा.',
      showPassword: 'पासवर्ड दाखवा',
      hidePassword: 'पासवर्ड लपवा',
      otpTitle: 'तुमचा ईमेल पडताळा',
      otpSubtitlePrefix: 'या पत्त्यावर पाठवलेला 6-अंकी OTP लिहा:',
      otpInputLabel: '6-अंकी पडताळणी OTP',
      otpInputPlaceholder: '6-अंकी कोड लिहा',
      verifyOtpBtn: 'OTP पडताळा आणि पुढे जा',
      resendOtpBtn: 'OTP पुन्हा पाठवा',
      resendWaitPrefix: 'पुन्हा पाठवण्यासाठी थांबा',
      otpExpiresIn: 'कोड कालबाह्य होण्यास',
      otpExpiredNotice: 'हा OTP 5 मिनिटांनंतर कालबाह्य झाला आहे. खालील बटणावरून नवीन कोड मागवा.',
      changeDetailsBtn: '← तपशील बदला',
      errOtpLength: 'कृपया तुमच्या ईमेलवर आलेला पूर्ण 6-अंकी OTP लिहा.',
      otpSentSuccess: 'ईमेल OTP यशस्वीरित्या पडताळला गेला.',
      welcomeHeading: 'स्कीमसाथी मध्ये तुमचे स्वागत आहे',
      welcomeDescription: 'केंद्र आणि राज्य शासनाच्या कल्याणकारी योजना शोधा, काही मिनिटांत पात्रता तपासा आणि थेट अधिकृत सरकारी पोर्टलवर जा.',
      brandTagline: 'शोधा · समजून घ्या · अर्ज करा',
      highlight1Title: 'मार्गदर्शित पात्रता व कागदपत्र तपासणी',
      highlight1Desc: 'तुमच्या प्रोफाइलनुसार योग्य योजना आणि आवश्यक कागदपत्रांची यादी पहा.',
      highlight2Title: 'अधिकृत सरकारी संकेतस्थळे स्वतंत्र व स्पष्ट',
      highlight2Desc: 'पडताळलेले अधिकृत माहिती पृष्ठ आणि थेट अर्ज पोर्टल स्वतंत्रपणे दाखवले जातात.',
      highlight3Title: 'सिंक केलेले वैयक्तिक कार्यक्षेत्र',
      highlight3Desc: 'योजना जतन करा आणि कागदपत्रांची तयारी केव्हाही पहा.',
      cardLoginTitle: 'नागरिक पोर्टल लॉगिन',
      cardRegisterTitle: 'नवीन नागरिक खाते तयार करा',
      cardRegisterSubtitle: 'योजना जतन करण्यासाठी, पात्रता तपासण्यासाठी आणि कागदपत्रे पाहण्यासाठी साइन अप करा.',
      adminLoginBtn: 'प्रशासक लॉगिन',
      adminTitle: 'प्रशासक लॉगिन',
      adminSubtitle: 'योजना नोंदी व पडताळणी व्यवस्थापित करण्यासाठी अधिकृत प्रशासक ईमेलने साइन इन करा.',
      adminBackCitizen: '← नागरिक लॉगिनवर परत जा',
      errNameRequired: 'कृपया तुमचे पूर्ण नाव लिहा (किमान 2 अक्षरे).',
      errValidEmail: 'कृपया वैध ईमेल पत्ता लिहा (उदा. name@example.in).',
      errPasswordRequired: 'कृपया तुमचा पासवर्ड लिहा.',
      errPasswordMin: 'किमान 6 अक्षरांचा पासवर्ड तयार करा.',
      portalOverviewAria: 'स्कीमसाथी पोर्टल परिचय',
      authModeAria: 'प्रमाणीकरण पर्याय',
      footerPortalTitle: 'स्कीमसाथी नागरिक माहिती पोर्टल',
      registryBadge: 'स्कीमसाथी रजिस्ट्री',
      errResendOtp: 'सध्या OTP पुन्हा पाठवता आला नाही.',
      otpResentPrefix: 'नवीन 6-अंकी OTP या ईमेलवर पाठवला आहे:',
      errLoginFailed: 'साइन इन अयशस्वी झाले. कृपया तुमचा ईमेल व पासवर्ड तपासा.',
      errEmailVerifyRequired: 'साइन इन करण्यासाठी ईमेल पडताळणी आवश्यक आहे.',
      errNetworkSignIn: 'साइन इन करताना नेटवर्क त्रुटी आली.',
      errRegFailed: 'नोंदणी अयशस्वी झाली.',
      errConfirmEmailFallback: 'साइन इन करण्यापूर्वी खाते पुष्टीसाठी तुमचा ईमेल तपासा.',
      errNetworkReg: 'खाते नोंदणी करताना नेटवर्क त्रुटी आली.',
      errOtpVerifyInvalid: 'अवैध किंवा कालबाह्य पडताळणी कोड.',
      errNetworkOtpVerify: 'OTP पडताळताना नेटवर्क त्रुटी आली.',
      errOtpResendFailed: 'पडताळणी कोड पुन्हा पाठवता आला नाही.',
      errNetworkOtpResend: 'OTP पुन्हा पाठवताना नेटवर्क त्रुटि आली.',
      errResetInit: 'पासवर्ड रीसेट सुरू करता आले नाही.',
      errNetworkReset: 'रीसेट ईमेल पाठवताना नेटवर्क त्रुटी आली.',
    },
    admin: {
      title: 'स्कीमसाथी प्रशासक कन्सोल',
      subtitle: 'रजिस्ट्री संचालन व पडताळणी कार्यक्षेत्र',
      viewCitizenPortal: 'नागरिक पोर्टल पहा',
      navDashboard: 'डॅशबोर्ड',
      navManage: 'योजना व्यवस्थापित करा',
      navAdd: 'नवीन योजना जोडा',
      navRules: 'पात्रता नियम',
      navVerify: 'डेटा पडताळणी',
      navAnalytics: 'विश्लेषण',
      adminRequiredBanner: 'योजना तयार करण्यासाठी, पडताळणीसाठी, हटवण्यासाठी किंवा CSV आयातीसाठी प्रशासक साइन-इन आवश्यक आहे.',
      signInAsAdmin: 'प्रशासक म्हणून साइन इन करा',
      kpiTotal: 'एकूण योजना',
      kpiActive: 'सक्रिय योजना',
      kpiPending: 'पडताळणी प्रलंबित',
      kpiUsers: 'एकूण वापरकर्ते',
      kpiRecommendations: 'शिफारसी',
      schemesByCategory: 'श्रेणीनुसार योजना',
      weeklyActivity: 'साप्ताहिक शिफारस घडामोडी',
      ruleMatrixTitle: 'सक्रिय नियम आढावा',
      verifyQueueTitle: 'डेटा पडताळणी रांग',
      manageSchemesTitle: 'सरकारी योजना व्यवस्थापित करा',
      syncNote: 'बदल शोध, शिफारसी आणि पात्रता तपासणीत त्वरित दिसून येतात.',
      csvTemplate: 'CSV नमुना',
      importing: 'आयात होत आहे...',
      importCsv: 'CSV आयात करा',
      closeForm: 'फॉर्म बंद करा',
      addScheme: 'योजना जोडा',
      schemeNameLabel: 'योजनेचे नाव *',
      categoryLabel: 'श्रेणी',
      officialUrlLabel: 'अधिकृत पोर्टल URL *',
      saveBtn: 'जतन करा',
      cancelBtn: 'रद्द करा',
      colName: 'योजनेचे नाव',
      colCategory: 'श्रेणी',
      colState: 'राज्य',
      colVerification: 'पडताळणी',
      colStatus: 'स्थिती',
      colActions: 'कृती',
      errMissingFields: 'कृपया योजनेचे नाव आणि अधिकृत पोर्टल URL दोन्ही लिहा.',
      okSchemeAdded: 'योजना जतन झाली व पडताळणी प्रलंबित म्हणून चिन्हांकित केली.',
      supabaseCardTitle: 'Supabase जोडणी',
      notConfigured: 'कॉन्फिगर केलेले नाही',
      connectedReady: 'जोडलेले (public.schemes तयार)',
      setupRequired: 'सेटअप आवश्यक',
      authApiLabel: 'Auth API',
      reachable: 'उपलब्ध',
      unavailable: 'अनुपलब्ध',
      tableLabel: 'तक्ता',
      exists: 'अस्तित्वात आहे',
      notCreatedYet: 'अद्याप तयार नाही',
      activeReadSource: 'सक्रिय डेटा स्रोत',
      recheckBtn: 'पुन्हा तपासा',
      verifiedUrlsKpi: 'पडताळलेले URL',
      manualReviewSuffix: 'हाताने तपासणी',
      officialUrlsVerifiedKpi: 'पडताळलेले अधिकृत URL',
      applyPortalsVerifiedKpi: 'पडताळलेले अर्ज पोर्टल',
      officialUrlInputLabel: 'अधिकृत संकेतस्थळ URL',
      appUrlInputLabel: 'अर्ज पोर्टल URL (ऐच्छिक)',
      appUrlPlaceholder: 'https://... (PDF नको)',
      editUrlsTitle: 'URL व पडताळणी संपादित करा:',
      closeEditorAria: 'संपादक बंद करा',
      officialUrlPlaceholder: 'https://example.gov.in (myScheme नको)',
      appUrlPortalPlaceholder: 'https://... (फक्त पोर्टल, PDF नको)',
      guidelineUrlLabel: 'मार्गदर्शिका PDF URL',
      statusLabel: 'स्थिती',
      saving: 'जतन होत आहे...',
      officialUrlPendingMeta: 'अधिकृत URL प्रलंबित',
      applyPortalVerifiedMeta: 'अर्ज पोर्टल पडताळलेले',
      applyStatusPrefix: 'अर्ज:',
      editUrlsForAria: 'URL संपादित करा:',
      errUpdateUrls: 'योजना URL अद्ययावत करता आले नाहीत.',
      okUpdatedUrlsPrefix: 'Supabase मध्ये',
      okUpdatedUrlsSuffix: 'चे URL अद्ययावत केले.',
      errSignInAdd: 'योजना जोडण्यासाठी कृपया प्रशासक खात्याने साइन इन करा.',
      errAddFailed: 'Supabase मध्ये योजना जोडता आली नाही.',
      errNetworkAdd: 'योजना तयार करताना नेटवर्क त्रुटी आली.',
      errSignInUpdateUrls: 'योजना URL अद्ययावत करण्यासाठी प्रशासक साइन-इन आवश्यक आहे.',
      errNetworkUpdateUrls: 'योजना URL अद्ययावत करताना नेटवर्क त्रुटी आली.',
      errSignInStatus: 'योजना स्थिती बदलण्यासाठी प्रशासक साइन-इन आवश्यक आहे.',
      errUpdateStatus: 'योजना स्थिती बदलता आली नाही.',
      errNetworkStatus: 'योजना स्थिती बदलताना नेटवर्क त्रुटी आली.',
      errSignInVerify: 'योजना पडताळणीसाठी प्रशासक साइन-इन आवश्यक आहे.',
      errUpdateVerify: 'पडताळणी स्थिती बदलता आली नाही.',
      errNetworkVerify: 'पडताळणी स्थिती बदलताना नेटवर्क त्रुटी आली.',
      errSignInDelete: 'योजना हटवण्यासाठी प्रशासक साइन-इन आवश्यक आहे.',
      errDeleteFailed: 'योजना हटवता आली नाही.',
      okDeleted: 'Supabase मधून योजना हटवली.',
      errNetworkDelete: 'योजना हटवताना नेटवर्क त्रुटी आली.',
      errSignInCsv: 'CSV फाइल आयात करण्यासाठी प्रशासक साइन-इन आवश्यक आहे.',
      errCsvFailed: 'CSV आयात अयशस्वी झाली.',
      errNetworkCsv: 'CSV अपलोड दरम्यान नेटवर्क त्रुटी आली.',
      errLoadSchemes: 'सरकारी योजना डेटासेट लोड करता आला नाही.',
      errNetworkLoadSchemes: 'सर्व्हरवरून सरकारी योजना आणताना नेटवर्क त्रुटी आली.',
    },
    enums: {
      categories: {
        'Education & Scholarships': 'शिक्षण व शिष्यवृत्ती',
        'Agriculture & Farmers': 'कृषी व शेतकरी',
        'Women & Child Welfare': 'महिला व बाल कल्याण',
        'Employment & Skill Development': 'रोजगार व कौशल्य विकास',
        Healthcare: 'आरोग्य सेवा',
        'Housing & Infrastructure': 'गृहनिर्माण व पायाभूत सुविधा',
        'Senior Citizens': 'ज्येष्ठ नागरिक',
        'Business & Entrepreneurship': 'व्यवसाय व उद्योजकता',
        'Disability & Social Security': 'दिव्यांगत्व व सामाजिक सुरक्षा',
      },
      categoryDescs: {
        'Education & Scholarships': 'शिष्यवृत्ती, आर्थिक सहाय्य व विद्यार्थी मदत.',
        'Agriculture & Farmers': 'शेतकरी मदत, अनुदान व कृषी सहाय्य.',
        'Women & Child Welfare': 'महिला सक्षमीकरण व बाल विकास योजना.',
        'Employment & Skill Development': 'रोजगार संधी, प्रशिक्षण व कौशल्य विकास.',
        Healthcare: 'वैद्यकीय मदत व आरोग्य विमा योजना.',
        'Housing & Infrastructure': 'गृहनिर्माण सहाय्य व ग्रामीण विकास.',
        'Senior Citizens': 'पेन्शन व वृद्धावस्था कल्याण सहाय्य.',
        'Business & Entrepreneurship': 'कर्ज, अनुदान व स्टार्टअप मदत.',
        'Disability & Social Security': 'सहाय्यक साधने, पेन्शन व दिव्यांग कल्याण.',
      },
      groups: {
        'Senior Citizens': 'ज्येष्ठ नागरिक',
        Students: 'विद्यार्थी',
        Farmers: 'शेतकरी',
        Women: 'महिला',
        'Unemployed Citizens': 'बेरोजगार नागरिक',
        Entrepreneurs: 'उद्योजक',
        'Economically Weaker Sections': 'आर्थिकदृष्ट्या दुर्बल घटक',
        'Persons with Disabilities': 'दिव्यांगजन',
      },
      groupDescs: {
        'Senior Citizens': 'पेन्शन, आरोग्य सुरक्षा व वृद्धावस्था मदत.',
        Students: 'शिष्यवृत्ती, शुल्क प्रतिपूर्ती व शैक्षणिक मदत.',
        Farmers: 'उत्पन्न आधार, पीक कल्याण व ग्रामीण सुविधा.',
        Women: 'थेट लाभ हस्तांतरण, सक्षमीकरण व मातृत्व काळजी.',
        'Unemployed Citizens': 'मजुरी रोजगार, प्रशिक्षण व उपजीविका सहाय्य.',
        Entrepreneurs: 'विनातारण कर्ज, सूक्ष्म उद्योग व स्टार्टअप मदत.',
        'Economically Weaker Sections': 'गृहनिर्माण, आरोग्य व उत्पन्न-आधारित सामाजिक सुरक्षा.',
        'Persons with Disabilities': 'सहाय्यक साधने, यूडीआईडी मदत व सुलभता.',
      },
      occupations: {
        Student: 'विद्यार्थी',
        Farmer: 'शेतकरी',
        'Salaried Employee': 'पगारदार कर्मचारी',
        'Self-employed': 'स्वयंरोजगार',
        Unemployed: 'बेरोजगार',
        'Business Owner': 'व्यवसाय मालक',
        'Senior Citizen': 'ज्येष्ठ नागरिक',
        Other: 'इतर',
      },
      states: {
        'All India': 'संपूर्ण भारत',
        'Andaman and Nicobar Islands': 'अंदमान आणि निकोबार बेटे',
        'Andhra Pradesh': 'आंध्र प्रदेश',
        'Arunachal Pradesh': 'अरुणाचल प्रदेश',
        Assam: 'आसाम',
        Bihar: 'बिहार',
        Chandigarh: 'चंदीगड',
        Chhattisgarh: 'छत्तीसगड',
        'Dadra and Nagar Haveli and Daman and Diu': 'दादरा व नगर हवेली आणि दमण व दीव',
        Delhi: 'दिल्ली',
        Goa: 'गोवा',
        Gujarat: 'गुजरात',
        Haryana: 'हरियाणा',
        'Himachal Pradesh': 'हिमाचल प्रदेश',
        'Jammu and Kashmir': 'जम्मू आणि काश्मीर',
        Jharkhand: 'झारखंड',
        Karnataka: 'कर्नाटक',
        Kerala: 'केरळ',
        Ladakh: 'लडाख',
        Lakshadweep: 'लक्षद्वीप',
        'Madhya Pradesh': 'मध्य प्रदेश',
        Maharashtra: 'महाराष्ट्र',
        Manipur: 'मणिपूर',
        Meghalaya: 'मेघालय',
        Mizoram: 'मिझोरम',
        Nagaland: 'नागालँड',
        Odisha: 'ओडिशा',
        Puducherry: 'पुद्दुचेरी',
        Punjab: 'पंजाब',
        Rajasthan: 'राजस्थान',
        Sikkim: 'सिक्कीम',
        'Tamil Nadu': 'तमिळनाडू',
        Telangana: 'तेलंगणा',
        Tripura: 'त्रिपुरा',
        'Uttar Pradesh': 'उत्तर प्रदेश',
        Uttarakhand: 'उत्तराखंड',
        'West Bengal': 'पश्चिम बंगाल',
      },
      levels: {
        Central: 'केंद्रीय',
        State: 'राज्य',
        'State / UT': 'राज्य / केंद्रशासित प्रदेश',
      },
      applicationModes: {
        Online: 'ऑनलाइन',
        Offline: 'ऑफलाइन',
        'Online / Offline': 'ऑनलाइन / ऑफलाइन',
        'Online / Official Nodal Office': 'ऑनलाइन / अधिकृत नोडल कार्यालय',
      },
      socialCategories: {
        General: 'खुला प्रवर्ग (General)',
        OBC: 'इतर मागास वर्ग (OBC)',
        SC: 'अनुसूचित जाती (SC)',
        ST: 'अनुसूचित जमाती (ST)',
        'Prefer not to say': 'सांगू इच्छित नाही',
      },
      incomeCategories: {
        'Below Poverty Line (BPL)': 'दारिद्र्यरेषेखालील (BPL)',
        'Economically Weaker (Up to ₹2.5L)': 'आर्थिकदृष्ट्या दुर्बल (₹2.5 लाख पर्यंत)',
        'Middle Income (₹2.5L – ₹8L)': 'मध्यम उत्पन्न (₹2.5 लाख – ₹8 लाख)',
        'Above ₹8L': '₹8 लाखांपेक्षा जास्त',
      },
      educations: {
        'Below Class 10': 'इयत्ता 10 पेक्षा कमी',
        'Class 10': 'इयत्ता 10',
        'Class 12 / Diploma': 'इयत्ता 12 / डिप्लोमा',
        Undergraduate: 'पदवीधर',
        Postgraduate: 'पदव्युत्तर',
      },
      areaTypes: {
        Urban: 'शहरी',
        Rural: 'ग्रामीण',
      },
      genders: {
        Male: 'पुरुष',
        Female: 'महिला',
        Other: 'इतर',
        'Prefer not to say': 'सांगू इच्छित नाही',
      },
      eligibilityStatus: {
        eligible: 'पात्र',
        potential: 'अधिक माहिती आवश्यक',
        'not-eligible': 'अपात्र',
      },
      ruleStatus: {
        matched: 'जुळले',
        unmatched: 'जुळले नाही',
        missing: 'अपूर्ण माहिती',
      },
      verification: {
        Verified: 'पडताळलेले',
        Pending: 'प्रलंबित',
      },
      days: { Mon: 'सोम', Tue: 'मंगळ', Wed: 'बुध', Thu: 'गुरु', Fri: 'शुक्र', Sat: 'शनि', Sun: 'रवि' },
    },
    notifications: [
      {
        id: 'n1',
        title: 'वृद्धापकाळ पेन्शन (IGNOAPS)',
        description: 'पात्र ज्येष्ठ नागरिकांसाठी (60+) मासिक पेन्शन मार्गदर्शन',
        targetRoute: '#/schemes/nsap-ignoaps',
      },
      {
        id: 'n2',
        title: 'पीएम-किसान सन्मान निधी',
        description: 'अधिकृत पोर्टलवर जमीन नोंद व ई-केवायसी अटी तपासा',
        targetRoute: '#/eligibility/pm-kisan',
      },
      {
        id: 'n3',
        title: 'दिव्यांगजनांसाठी ADIP योजना',
        description: 'सहाय्यक साधने पात्रता व यूडीआईडी कागदपत्र यादी',
        targetRoute: '#/documents/sadppfaa',
      },
      {
        id: 'n4',
        title: 'पोस्ट-मॅट्रिक शिष्यवृत्ती',
        description: 'पात्रता नियम व अधिकृत अर्ज प्रक्रिया पहा',
        targetRoute: '#/schemes/csspostmsossi',
      },
    ],
    faq: [
      {
        q: 'स्कीमसाथी हे सरकारी संकेतस्थळ आहे का?',
        a: 'नाही. स्कीमसाथी हे नागरिकांना योजना सहज शोधता याव्यात यासाठी तयार केलेले स्वतंत्र माहितीपूर्ण व्यासपीठ आहे. ते भारत सरकारशी संलग्न किंवा संचालित नाही.',
      },
      {
        q: 'योजनांची शिफारस कशी केली जाते?',
        a: 'तुम्ही भरलेल्या प्रोफाइल माहितीची—जसे की राज्य, वय, व्यवसाय, शिक्षण, सामाजिक प्रवर्ग, दिव्यांगत्व स्थिती आणि कौटुंबिक उत्पन्न—प्रकाशित योजना नियमांशी तुलना केली जाते.',
      },
      {
        q: 'या शिफारसी म्हणजे अधिकृत मंजुरी आहे का?',
        a: 'नाही. सर्व शिफारसी आणि पात्रता तपासणी केवळ माहितीपूर्ण मार्गदर्शन आहे. अंतिम पात्रता आणि मंजुरी केवळ संबंधित शासकीय प्राधिकरण ठरवतात.',
      },
      {
        q: 'कोणती कागदपत्रे आवश्यक असतात?',
        a: 'सामान्यतः ओळखपत्र, पत्ता पुरावा, उत्पन्न दाखला, बँक पासबुक आणि योजनेनुसार प्रवर्ग, यूडीआईडी किंवा शिक्षण प्रमाणपत्रे लागतात.',
      },
      {
        q: 'मी हे व्यासपीठ हिंदी किंवा मराठीत वापरू शकतो का?',
        a: 'होय. वरील भाषा निवड सूचीमधून किंवा स्कीमसाथी एआय सहाय्यकामधून तुम्ही इंग्रजी, हिंदी आणि मराठी निवडू शकता.',
      },
    ],
    resources: [
      { name: 'राष्ट्रीय भारत पोर्टल (India.gov.in)', description: 'भारतीय सरकारी सेवांचे केंद्रीय प्रवेशद्वार', url: 'https://www.india.gov.in/' },
      { name: 'SchemeSaathi अर्ज मार्गदर्शन', description: 'टप्प्याटप्प्याने अधिकृत अर्ज मार्गदर्शन व कागदपत्र यादी', url: '#/guidance' },
      { name: 'डिजिलॉकर (DigiLocker)', description: 'पडताळलेल्या प्रमाणपत्रांसाठी डिजिटल दस्तऐवज वॉलेट', url: 'https://www.digilocker.gov.in/' },
      { name: 'उमंग (UMANG)', description: 'एकत्रित सरकारी मोबाईल ॲप', url: 'https://web.umang.gov.in/' },
    ],
  },
};

export function getTranslations(language: Language): TranslationBundle {
  return TRANSLATIONS[language] || TRANSLATIONS.en;
}

export function translateValue(
  map: Record<string, string>,
  key: string | undefined | null,
): string {
  if (!key) return '';
  return map[key] || key;
}
