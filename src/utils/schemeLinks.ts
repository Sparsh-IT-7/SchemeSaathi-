import type { Language, Scheme, UrlVerificationStatus } from '../types';

const BLOCKED_DIRECTORY_HOSTS = new Set([
  'cms.myscheme.gov.in',
  'myscheme.gov.in',
  'www.myscheme.gov.in',
  'mygov.com',
  'www.mygov.com',
  'tally.so',
  'docs.google.com',
]);

const DOCUMENT_EXT_REGEX = /\.(pdf|doc|docx|rar|zip|7z|xls|xlsx)(\?|$|#)/i;

export type LinkUnavailableReason =
  | 'missing'
  | 'blocked_directory'
  | 'document_only'
  | 'invalid'
  | 'unverified'
  | 'offline_only'
  | 'not_found'
  | 'needs_manual_review'
  | 'pending_research';

export interface VerifiedLinkInfo {
  isAvailable: boolean;
  url: string | null;
  domain: string | null;
  isDocument: boolean;
  reason?: LinkUnavailableReason;
  verificationNote?: string | null;
}

export type VerifiedApplyInfo = VerifiedLinkInfo;

function mapStatusToUnavailableReason(status?: UrlVerificationStatus): LinkUnavailableReason | null {
  switch (status) {
    case 'OFFLINE_ONLY':
      return 'offline_only';
    case 'NOT_FOUND_AFTER_RESEARCH':
      return 'not_found';
    case 'NEEDS_MANUAL_REVIEW':
      return 'needs_manual_review';
    case 'PENDING_RESEARCH':
      return 'pending_research';
    default:
      return null;
  }
}

export function isSafeExternalUrl(raw?: string | null): boolean {
  if (!raw || typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed || /^(javascript|data|vbscript|file):/i.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return (parsed.protocol === 'https:' || parsed.protocol === 'http:') && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

export function isBlockedDirectoryHost(raw?: string | null): boolean {
  if (!raw || !isSafeExternalUrl(raw)) return false;
  try {
    const host = new URL(raw.trim()).hostname.toLowerCase();
    return (
      BLOCKED_DIRECTORY_HOSTS.has(host) ||
      host.endsWith('.myscheme.gov.in') ||
      host.endsWith('.mygov.com')
    );
  } catch {
    return false;
  }
}

export function isDocumentFileUrl(raw?: string | null): boolean {
  if (!raw || !isSafeExternalUrl(raw)) return false;
  try {
    const parsed = new URL(raw.trim());
    return DOCUMENT_EXT_REGEX.test(parsed.pathname + parsed.search);
  } catch {
    return false;
  }
}

/**
 * Returns a verified Official Government Website URL for scheme information.
 * Rules:
 *  - Evaluates `officialUrlStatus` independently from `applicationUrlStatus`.
 *  - Only opens when `officialUrlStatus === 'VERIFIED'` (or legacy `verificationStatus === 'Verified'`
 *    when `officialUrlStatus` is absent).
 *  - Never returns myScheme or blocked aggregator/form links.
 */
export function getOfficialWebsiteInfo(
  scheme: Pick<Scheme, 'officialUrl' | 'officialPortalUrl' | 'verificationStatus' | 'officialUrlStatus' | 'verificationNote'>,
  options?: { allowPendingExplicit?: boolean },
): VerifiedLinkInfo {
  const allowPendingExplicit = options?.allowPendingExplicit ?? false;
  const explicitRaw = (scheme.officialUrl || '').trim();
  const fallbackRaw = (scheme.officialPortalUrl || '').trim();
  const candidate = explicitRaw || fallbackRaw;
  const note = scheme.verificationNote || null;

  const statusReason = mapStatusToUnavailableReason(scheme.officialUrlStatus);
  if (statusReason && !allowPendingExplicit) {
    return {
      isAvailable: false,
      url: null,
      domain: null,
      isDocument: false,
      reason: statusReason,
      verificationNote: note,
    };
  }

  if (!candidate) {
    return { isAvailable: false, url: null, domain: null, isDocument: false, reason: 'missing', verificationNote: note };
  }
  if (!isSafeExternalUrl(candidate)) {
    return { isAvailable: false, url: null, domain: null, isDocument: false, reason: 'invalid', verificationNote: note };
  }
  if (isBlockedDirectoryHost(candidate)) {
    return { isAvailable: false, url: null, domain: null, isDocument: false, reason: 'blocked_directory', verificationNote: note };
  }

  const parsed = new URL(candidate);
  const domain = parsed.hostname.replace(/^www\./, '');
  const isDoc = DOCUMENT_EXT_REGEX.test(parsed.pathname + parsed.search);

  const isVerifiedOfficial =
    scheme.officialUrlStatus === 'VERIFIED' ||
    (scheme.officialUrlStatus === undefined && scheme.verificationStatus === 'Verified');

  if (!isVerifiedOfficial && !allowPendingExplicit) {
    return {
      isAvailable: false,
      url: null,
      domain,
      isDocument: isDoc,
      reason: 'unverified',
      verificationNote: note,
    };
  }

  return {
    isAvailable: true,
    url: parsed.toString(),
    domain,
    isDocument: isDoc,
    verificationNote: note,
  };
}

/**
 * Returns a verified direct Application Portal URL.
 * Rules:
 *  - Evaluates `applicationUrlStatus` independently (e.g., ab-pmjay has a verified portal
 *    even though its official information page is pending manual review).
 *  - NEVER returns a myScheme/blocked directory URL.
 *  - NEVER treats a PDF / DOC / ZIP guideline file as a direct application portal.
 *  - Only marks direct Apply Now as available when verified as a live portal.
 */
export function getVerifiedApplyInfo(
  scheme: Pick<Scheme, 'applicationUrl' | 'applyUrl' | 'verificationStatus' | 'applicationUrlStatus' | 'verificationNote'>,
): VerifiedLinkInfo {
  const raw = (scheme.applicationUrl || scheme.applyUrl || '').trim();
  const note = scheme.verificationNote || null;

  const statusReason = mapStatusToUnavailableReason(scheme.applicationUrlStatus);
  if (statusReason) {
    return {
      isAvailable: false,
      url: null,
      domain: null,
      isDocument: false,
      reason: statusReason,
      verificationNote: note,
    };
  }

  if (!raw) {
    return { isAvailable: false, url: null, domain: null, isDocument: false, reason: 'missing', verificationNote: note };
  }
  if (!isSafeExternalUrl(raw)) {
    return { isAvailable: false, url: null, domain: null, isDocument: false, reason: 'invalid', verificationNote: note };
  }
  if (isBlockedDirectoryHost(raw)) {
    return { isAvailable: false, url: null, domain: null, isDocument: false, reason: 'blocked_directory', verificationNote: note };
  }

  const parsed = new URL(raw);
  const domain = parsed.hostname.replace(/^www\./, '');
  if (DOCUMENT_EXT_REGEX.test(parsed.pathname + parsed.search)) {
    return {
      isAvailable: false,
      url: null,
      domain,
      isDocument: true,
      reason: 'document_only',
      verificationNote: note,
    };
  }

  const isVerifiedPortal =
    scheme.applicationUrlStatus === 'VERIFIED' ||
    (scheme.applicationUrlStatus === undefined && scheme.verificationStatus === 'Verified');

  if (!isVerifiedPortal) {
    return {
      isAvailable: false,
      url: null,
      domain,
      isDocument: false,
      reason: 'unverified',
      verificationNote: note,
    };
  }

  return {
    isAvailable: true,
    url: parsed.toString(),
    domain,
    isDocument: false,
    verificationNote: note,
  };
}

/**
 * Returns a safe link to an official PDF/guideline document if separately provided.
 * Clearly marked as a guideline document — never presented as a direct application portal.
 */
export function getGuidelineDocumentInfo(
  scheme: Pick<Scheme, 'guidelineUrl' | 'applyUrl'>,
): VerifiedLinkInfo {
  const explicit = (scheme.guidelineUrl || '').trim();
  const legacy = (scheme.applyUrl || '').trim();
  const candidate = explicit || (isDocumentFileUrl(legacy) ? legacy : '');
  if (!candidate || !isSafeExternalUrl(candidate) || isBlockedDirectoryHost(candidate)) {
    return { isAvailable: false, url: null, domain: null, isDocument: true, reason: 'missing' };
  }
  const parsed = new URL(candidate);
  return {
    isAvailable: true,
    url: parsed.toString(),
    domain: parsed.hostname.replace(/^www\./, ''),
    isDocument: true,
  };
}

export function getOfficialWebsiteLabel(language: Language): string {
  if (language === 'hi') return 'आधिकारिक वेबसाइट';
  if (language === 'mr') return 'अधिकृत वेबसाइट';
  return 'Official Website';
}

export function getApplyCtaLabel(info: VerifiedLinkInfo, language: Language): string {
  if (info.isDocument) {
    if (language === 'hi') return 'आधिकारिक दिशानिर्देश PDF देखें';
    if (language === 'mr') return 'अधिकृत मार्गदर्शिका PDF पहा';
    return 'View Official Guideline (PDF)';
  }
  if (language === 'hi') return 'अभी आवेदन करें';
  if (language === 'mr') return 'आता अर्ज करा';
  return 'Apply Now';
}

export function getApplyUnavailableText(
  info: VerifiedLinkInfo,
  language: Language,
  noteOverride?: string | null,
): string {
  const note = (noteOverride ?? info.verificationNote ?? '').trim();
  let baseMsg = '';

  if (info.reason === 'document_only') {
    baseMsg =
      language === 'hi'
        ? 'सीधा ऑनलाइन आवेदन पोर्टल उपलब्ध नहीं है। नीचे आधिकारिक दिशानिर्देश / ऑफलाइन आवेदन प्रक्रिया देखें।'
        : language === 'mr'
          ? 'थेट ऑनलाइन अर्ज पोर्टल उपलब्ध नाही. कृपया खालील अधिकृत मार्गदर्शिका किंवा ऑफलाइन अर्ज प्रक्रिया पहा.'
          : 'Direct online application portal unavailable (listed file is a guideline PDF, not an application portal). Follow the offline or departmental guidance below.';
  } else if (info.reason === 'offline_only') {
    baseMsg =
      language === 'hi'
        ? 'यह योजना केवल ऑफलाइन आवेदन के माध्यम से उपलब्ध है। नीचे दिए गए कार्यालय / बैंक / सीएससी निर्देश देखें।'
        : language === 'mr'
          ? 'ही योजना फक्त ऑफलाइन अर्जाद्वारे उपलब्ध आहे. खालील कार्यालय / बँक / सीएससी सूचना पहा.'
          : 'This scheme accepts offline applications only. Follow the departmental office, bank, or CSC instructions below.';
  } else if (info.reason === 'needs_manual_review') {
    baseMsg =
      language === 'hi'
        ? 'सीधा ऑनलाइन आवेदन पोर्टल अभी पुष्टि के अधीन है। तब तक बैंक / डाकघर या विभागीय आवेदन प्रक्रिया का पालन करें।'
        : language === 'mr'
          ? 'थेट ऑनलाइन अर्ज पोर्टल अद्याप पडताळणीखाली आहे. तोपर्यंत बँक / पोस्ट ऑफिस किंवा विभागीय अर्ज प्रक्रियेचे पालन करा.'
          : 'Direct online application portal requires manual confirmation. Follow bank, post office, or official departmental instructions.';
  } else if (info.reason === 'not_found') {
    baseMsg =
      language === 'hi'
        ? 'सत्यापन जांच के बाद भी कोई सीधा ऑनलाइन आवेदन पोर्टल नहीं मिला। संबंधित विभाग कार्यालय से संपर्क करें।'
        : language === 'mr'
          ? 'पडताळणीनंतरही थेट ऑनलाइन अर्ज पोर्टल आढळले नाही. कृपया संबंधित विभाग कार्यालयाशी संपर्क साधा.'
          : 'No verified online application portal was found after research. Follow offline instructions or contact the department office.';
  } else if (info.reason === 'unverified' || info.reason === 'pending_research') {
    baseMsg =
      language === 'hi'
        ? 'आवेदन लिंक अभी सत्यापन के अधीन है। सत्यापित होने तक नीचे दिए गए आवेदन मार्गदर्शन का पालन करें।'
        : language === 'mr'
          ? 'अर्ज लिंक अद्याप पडताळणीखाली आहे. पडताळणी होईपर्यंत खालील अर्ज मार्गदर्शनाचे पालन करा.'
          : 'Direct application URL is pending verification. Follow the official application guidance or contact your local department office.';
  } else {
    baseMsg =
      language === 'hi'
        ? 'ऑनलाइन आवेदन लिंक अभी उपलब्ध नहीं है। कृपया ऑफलाइन आवेदन निर्देश देखें।'
        : language === 'mr'
          ? 'ऑनलाइन अर्ज लिंक सध्या उपलब्ध नाही. कृपया ऑफलाइन अर्ज सूचना पहा.'
          : 'Direct online application URL is unavailable. Check offline application instructions or your nearest department office / CSC center.';
  }

  return note ? `${baseMsg} (${note})` : baseMsg;
}

export function getOfficialUnavailableText(info: VerifiedLinkInfo, language: Language): string {
  if (info.reason === 'needs_manual_review') {
    return language === 'hi'
      ? 'मैन्युअल समीक्षा लंबित'
      : language === 'mr'
        ? 'मॅन्युअल पडताळणी प्रलंबित'
        : 'Needs manual review';
  }
  if (info.reason === 'not_found') {
    return language === 'hi'
      ? 'आधिकारिक पृष्ठ उपलब्ध नहीं'
      : language === 'mr'
        ? 'अधिकृत पृष्ठ उपलब्ध नाही'
        : 'Not found after research';
  }
  if (info.reason === 'offline_only') {
    return language === 'hi' ? 'केवल ऑफलाइन' : language === 'mr' ? 'फक्त ऑफलाइन' : 'Offline only';
  }
  return language === 'hi' ? 'सत्यापन लंबित' : language === 'mr' ? 'पडताळणी प्रलंबित' : 'Pending verification';
}

export function getGuidanceFallbackLabel(language: Language): string {
  if (language === 'hi') return 'आवेदन मार्गदर्शिका देखें';
  if (language === 'mr') return 'अर्ज मार्गदर्शन पहा';
  return 'View Application Guide';
}

export function getDatasetSourceLabel(language: Language): string {
  if (language === 'hi') return 'आधिकारिक वेबसाइट';
  if (language === 'mr') return 'अधिकृत वेबसाइट';
  return 'Official Website';
}
