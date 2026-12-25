import {
  BeneficiaryGroup,
  Language,
  NotificationItem,
  SchemeCategory,
  SocialCategory,
} from '../types';

export const HERO_IMAGE_PATH = '/src/assets/images/hero_citizen_portal_1798014770463.jpg';

export interface CategoryMeta {
  name: SchemeCategory;
  description: string;
  icon: string;
  iconBg: string;
  iconText: string;
}

export const SCHEME_CATEGORIES: CategoryMeta[] = [
  {
    name: 'Education & Scholarships',
    description: 'Scholarships, financial aid and student support.',
    icon: 'graduation-cap',
    iconBg: 'bg-secondary-container dark:bg-dark-secondary-container',
    iconText: 'text-secondary dark:text-dark-on-secondary-container',
  },
  {
    name: 'Agriculture & Farmers',
    description: 'Farmer assistance, subsidies and agricultural support.',
    icon: 'sprout',
    iconBg: 'bg-success-container dark:bg-dark-success-container',
    iconText: 'text-on-success-container dark:text-dark-on-success-container',
  },
  {
    name: 'Women & Child Welfare',
    description: 'Women empowerment and child development schemes.',
    icon: 'heart-handshake',
    iconBg: 'bg-accent-container dark:bg-dark-accent-container',
    iconText: 'text-on-accent-container dark:text-dark-on-accent-container',
  },
  {
    name: 'Employment & Skill Development',
    description: 'Job opportunities, training and skill development.',
    icon: 'briefcase',
    iconBg: 'bg-secondary-container dark:bg-dark-secondary-container',
    iconText: 'text-secondary dark:text-dark-on-secondary-container',
  },
  {
    name: 'Healthcare',
    description: 'Medical assistance and health insurance schemes.',
    icon: 'heart-pulse',
    iconBg: 'bg-error-container dark:bg-dark-error-container',
    iconText: 'text-on-error-container dark:text-dark-on-error-container',
  },
  {
    name: 'Housing & Infrastructure',
    description: 'Housing support and rural development.',
    icon: 'home',
    iconBg: 'bg-secondary-container dark:bg-dark-secondary-container',
    iconText: 'text-secondary dark:text-dark-on-secondary-container',
  },
  {
    name: 'Senior Citizens',
    description: 'Pension and welfare assistance.',
    icon: 'users',
    iconBg: 'bg-warning-container dark:bg-dark-warning-container',
    iconText: 'text-on-warning-container dark:text-dark-on-warning-container',
  },
  {
    name: 'Business & Entrepreneurship',
    description: 'Loans, subsidies and startup assistance.',
    icon: 'store',
    iconBg: 'bg-accent-container dark:bg-dark-accent-container',
    iconText: 'text-on-accent-container dark:text-dark-on-accent-container',
  },
  {
    name: 'Disability & Social Security',
    description: 'Assistive devices, pensions and disability welfare.',
    icon: 'accessibility',
    iconBg: 'bg-secondary-container dark:bg-dark-secondary-container',
    iconText: 'text-secondary dark:text-dark-on-secondary-container',
  },
];

export interface BeneficiaryGroupMeta {
  name: BeneficiaryGroup;
  description: string;
  icon: string;
}

export const BENEFICIARY_GROUPS: BeneficiaryGroupMeta[] = [
  {
    name: 'Senior Citizens',
    description: 'Pensions, health security and old-age assistance.',
    icon: 'users',
  },
  {
    name: 'Students',
    description: 'Scholarships, fee reimbursement and academic aid.',
    icon: 'graduation-cap',
  },
  {
    name: 'Farmers',
    description: 'Income support, crop welfare and rural infrastructure.',
    icon: 'sprout',
  },
  {
    name: 'Women',
    description: 'Direct benefit transfers, empowerment and maternity care.',
    icon: 'heart-handshake',
  },
  {
    name: 'Unemployed Citizens',
    description: 'Wage employment, training and livelihood support.',
    icon: 'briefcase',
  },
  {
    name: 'Entrepreneurs',
    description: 'Collateral-free credit, micro-enterprise and startup aid.',
    icon: 'store',
  },
  {
    name: 'Economically Weaker Sections',
    description: 'Housing, healthcare and income-tested social protection.',
    icon: 'home',
  },
  {
    name: 'Persons with Disabilities',
    description: 'Assistive aids, UDID-linked support and accessibility.',
    icon: 'accessibility',
  },
];

export const SOCIAL_CATEGORIES: SocialCategory[] = [
  'General',
  'OBC',
  'SC',
  'ST',
  'Prefer not to say',
];

export const INDIAN_STATES = [
  'Andaman and Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export const OCCUPATION_OPTIONS = [
  'Student',
  'Farmer',
  'Salaried Employee',
  'Self-employed',
  'Unemployed',
  'Business Owner',
  'Senior Citizen',
  'Other',
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'Old Age Pension (IGNOAPS)',
    description: 'Monthly pension guidance for eligible senior citizens (60+)',
    targetRoute: '#/schemes/nsap-ignoaps',
    read: false,
  },
  {
    id: 'n2',
    title: 'PM-KISAN Samman Nidhi',
    description: 'Review landholding & e-KYC requirements on the official portal',
    targetRoute: '#/eligibility/pm-kisan',
    read: false,
  },
  {
    id: 'n3',
    title: 'ADIP Scheme for PwD',
    description: 'Assistive device eligibility & UDID document checklist',
    targetRoute: '#/documents/sadppfaa',
    read: false,
  },
  {
    id: 'n4',
    title: 'Post-Matric Scholarship',
    description: 'Check eligibility rules and official application procedure',
    targetRoute: '#/schemes/csspostmsossi',
    read: false,
  },
];

export const OFFICIAL_RESOURCES = [
  {
    name: 'National Portal of India (India.gov.in)',
    description: 'Central gateway to Indian government services',
    url: 'https://www.india.gov.in/',
  },
  {
    name: 'SchemeSaathi Application Guide',
    description: 'Step-by-step official application guidance & checklists',
    url: '#/guidance',
  },
  {
    name: 'DigiLocker',
    description: 'Digital document wallet for verified certificates',
    url: 'https://www.digilocker.gov.in/',
  },
  {
    name: 'UMANG',
    description: 'Unified Mobile Application for New-age Governance',
    url: 'https://web.umang.gov.in/',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Is SchemeSaathi a government website?',
    a: 'No. SchemeSaathi is an independent informational platform prototype created to help citizens discover schemes more easily. It is not affiliated with or operated by the Government of India.',
  },
  {
    q: 'How are schemes recommended?',
    a: 'Recommendations are matched against the profile attributes you enter—such as state, age, occupation, education, and family income—compared with published scheme eligibility rules.',
  },
  {
    q: 'Are recommendations official approvals?',
    a: 'No. All recommendations and eligibility checks are informational guidance only. Final eligibility and application approval are determined solely by the relevant government authorities.',
  },
  {
    q: 'What documents are required?',
    a: 'Commonly required documents include identity proof, address proof, income certificate, bank passbook, and category or education certificates depending on the scheme. Use our Document Checklist page to prepare.',
  },
  {
    q: 'Can I use the platform in Hindi or Marathi?',
    a: 'Yes. Use the language selector in the top utility bar or inside the SchemeSaathi AI Assistant to switch between English, हिंदी (Hindi), and मराठी (Marathi).',
  },
];

export const I18N_COPY: Record<
  Language,
  {
    heroBadge: string;
    heroTitle: string;
    heroDesc: string;
    heroCta1: string;
    heroCta2: string;
    searchTitle: string;
    searchSubtitle: string;
    navHome: string;
    navFinder: string;
    navCategories: string;
    navRecommendations: string;
    navEligibility: string;
    navDocuments: string;
    navGuidance: string;
    assistantGreeting: string;
    assistantPlaceholder: string;
  }
> = {
  en: {
    heroBadge: 'AI-POWERED GOVERNMENT SCHEME DISCOVERY',
    heroTitle: 'Government Benefits Made Simple for Every Citizen.',
    heroDesc:
      'Discover government schemes that match your profile. Check your eligibility, understand required documents and get guided through the application process – all in one place.',
    heroCta1: 'Find My Schemes',
    heroCta2: 'Explore All Schemes',
    searchTitle: 'Find the Right Government Scheme for You',
    searchSubtitle: 'Search verified central and state programmes relevant to your needs.',
    navHome: 'Home',
    navFinder: 'Find Schemes',
    navCategories: 'Categories',
    navRecommendations: 'Recommendations',
    navEligibility: 'Eligibility Checker',
    navDocuments: 'Document Checklist',
    navGuidance: 'Application Guide',
    assistantGreeting:
      'Namaste! I can help you discover government schemes, understand eligibility requirements and find application guidance.',
    assistantPlaceholder: 'Ask about schemes or eligibility...',
  },
  hi: {
    heroBadge: 'एआई-संचालित सरकारी योजना खोज मंच',
    heroTitle: 'हर नागरिक के लिए सरकारी लाभ अब आसान।',
    heroDesc:
      'अपनी प्रोफ़ाइल के अनुसार सरकारी योजनाएं खोजें, पात्रता जांचें, आवश्यक दस्तावेज़ समझें और आवेदन प्रक्रिया में मार्गदर्शन प्राप्त करें।',
    heroCta1: 'मेरी योजनाएं खोजें',
    heroCta2: 'सभी योजनाएं देखें',
    searchTitle: 'अपने लिए सही सरकारी योजना खोजें',
    searchSubtitle: 'अपनी आवश्यकताओं के अनुरूप सत्यापित केंद्र और राज्य योजनाएं खोजें।',
    navHome: 'होम',
    navFinder: 'योजनाएं खोजें',
    navCategories: 'श्रेणियाँ',
    navRecommendations: 'सुझाव',
    navEligibility: 'पात्रता जांच',
    navDocuments: 'दस्तावेज़ सूची',
    navGuidance: 'आवेदन मार्गदर्शिका',
    assistantGreeting:
      'नमस्ते! मैं आपको सरकारी योजनाएं खोजने, पात्रता शर्तों को समझने और आवेदन मार्गदर्शन पाने में मदद कर सकता हूँ।',
    assistantPlaceholder: 'योजनाओं या पात्रता के बारे में पूछें...',
  },
  mr: {
    heroBadge: 'एआय-आधारित सरकारी योजना शोध व्यासपीठ',
    heroTitle: 'प्रत्येक नागरिकासाठी सरकारी लाभ आता सोपे.',
    heroDesc:
      'तुमच्या प्रोफाइलनुसार सरकारी योजना शोधा, पात्रता तपासा, आवश्यक कागदपत्रे समजून घ्या आणि अर्ज प्रक्रियेचे मार्गदर्शन मिळवा.',
    heroCta1: 'माझ्या योजना शोधा',
    heroCta2: 'सर्व योजना पहा',
    searchTitle: 'तुमच्यासाठी योग्य सरकारी योजना शोधा',
    searchSubtitle: 'तुमच्या गरजांनुसार पडताळलेल्या केंद्र व राज्य योजना शोधा.',
    navHome: 'मुख्यपृष्ठ',
    navFinder: 'योजना शोधा',
    navCategories: 'श्रेण्या',
    navRecommendations: 'शिफारसी',
    navEligibility: 'पात्रता तपासणी',
    navDocuments: 'कागदपत्र यादी',
    navGuidance: 'अर्ज मार्गदर्शन',
    assistantGreeting:
      'नमस्कार! मी तुम्हाला सरकारी योजना शोधण्यासाठी, पात्रता अटी समजून घेण्यासाठी आणि अर्ज मार्गदर्शनासाठी मदत करू शकतो.',
    assistantPlaceholder: 'योजना किंवा पात्रतेबद्दल विचारा...',
  },
};
