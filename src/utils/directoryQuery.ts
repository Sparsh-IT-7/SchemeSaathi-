import type { AllSchemesQuery, RouteState, Scheme } from '../types';

export function parseAllSchemesParams(params: URLSearchParams): AllSchemesQuery {
  const sortRaw = params.get('sort') || '';
  const sort: AllSchemesQuery['sort'] =
    sortRaw === 'name-asc' || sortRaw === 'name-desc' || sortRaw === 'verified' ? sortRaw : 'verified';
  const verifiedRaw = params.get('verified') || '';
  const verified: AllSchemesQuery['verified'] =
    verifiedRaw === 'Verified' || verifiedRaw === 'Pending' ? verifiedRaw : '';

  return {
    q: params.get('q') || undefined,
    category: params.get('category') || undefined,
    state: params.get('state') || undefined,
    level: params.get('level') || undefined,
    group: params.get('group') || undefined,
    occupation: params.get('occupation') || undefined,
    ageGroup: params.get('ageGroup') || undefined,
    incomeFilter: params.get('incomeFilter') || undefined,
    verified: verified || undefined,
    sort: sort === 'verified' ? undefined : sort,
  };
}

export function buildAllSchemesQueryString(query?: AllSchemesQuery): string {
  if (!query) return '';
  const params = new URLSearchParams();
  if (query.q?.trim()) params.set('q', query.q.trim());
  if (query.category?.trim()) params.set('category', query.category.trim());
  if (query.state?.trim()) params.set('state', query.state.trim());
  if (query.level?.trim()) params.set('level', query.level.trim());
  if (query.group?.trim()) params.set('group', query.group.trim());
  if (query.occupation?.trim()) params.set('occupation', query.occupation.trim());
  if (query.ageGroup?.trim()) params.set('ageGroup', query.ageGroup.trim());
  if (query.incomeFilter?.trim()) params.set('incomeFilter', query.incomeFilter.trim());
  if (query.verified === 'Verified' || query.verified === 'Pending') params.set('verified', query.verified);
  if (query.sort && query.sort !== 'verified') params.set('sort', query.sort);
  const str = params.toString();
  return str ? `?${str}` : '';
}

export function parseHashRoute(hashInput?: string): RouteState {
  const sourceHash =
    typeof hashInput === 'string'
      ? hashInput
      : typeof window !== 'undefined'
        ? window.location.hash
        : '';
  const rawHash = sourceHash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = rawHash.split('?');
  const params = new URLSearchParams(queryPart || '');
  const segments = pathPart.split('/').filter(Boolean);

  if (segments.length === 0) {
    return { page: 'home', section: params.get('section') || undefined };
  }
  const head = segments[0];
  const second = segments[1];

  switch (head) {
    case 'finder':
      return { page: 'finder' };
    case 'recommendations':
      return { page: 'recommendations' };
    case 'schemes': {
      const explicitId = second || params.get('scheme') || undefined;
      if (explicitId) {
        return { page: 'scheme-details', schemeId: decodeURIComponent(explicitId) };
      }
      return {
        page: 'all-schemes',
        query: parseAllSchemesParams(params),
      };
    }
    case 'eligibility':
      return { page: 'eligibility', schemeId: second || params.get('scheme') || undefined };
    case 'documents':
      return { page: 'documents', schemeId: second || params.get('scheme') || undefined };
    case 'guidance':
      return { page: 'guidance', schemeId: second || params.get('scheme') || undefined };
    case 'dashboard':
      return { page: 'dashboard', tab: params.get('tab') || 'overview' };
    case 'admin':
      return { page: 'admin', tab: params.get('tab') || 'dashboard' };
    case 'auth':
      return { page: 'auth', tab: params.get('tab') || 'login' };
    default:
      return { page: 'home' };
  }
}

export function buildHash(route: RouteState): string {
  switch (route.page) {
    case 'home':
      return route.section ? `#/?section=${encodeURIComponent(route.section)}` : '#/';
    case 'all-schemes':
      return `#/schemes${buildAllSchemesQueryString(route.query)}`;
    case 'finder':
      return '#/finder';
    case 'recommendations':
      return '#/recommendations';
    case 'scheme-details':
      return route.schemeId ? `#/schemes/${encodeURIComponent(route.schemeId)}` : '#/schemes';
    case 'eligibility':
      return route.schemeId ? `#/eligibility/${encodeURIComponent(route.schemeId)}` : '#/eligibility';
    case 'documents':
      return route.schemeId ? `#/documents/${encodeURIComponent(route.schemeId)}` : '#/documents';
    case 'guidance':
      return route.schemeId ? `#/guidance/${encodeURIComponent(route.schemeId)}` : '#/guidance';
    case 'dashboard':
      return route.tab && route.tab !== 'overview' ? `#/dashboard?tab=${encodeURIComponent(route.tab)}` : '#/dashboard';
    case 'admin':
      return route.tab && route.tab !== 'dashboard' ? `#/admin?tab=${encodeURIComponent(route.tab)}` : '#/admin';
    case 'auth':
      return route.tab && route.tab !== 'login' ? `#/auth?tab=${encodeURIComponent(route.tab)}` : '#/auth';
  }
}

export function getVerificationScore(scheme: Pick<Scheme, 'officialUrlStatus' | 'applicationUrlStatus' | 'verificationStatus' | 'officialUrl' | 'applicationUrl' | 'isSelected200'>): number {
  const hasOfficial =
    scheme.officialUrlStatus === 'VERIFIED' ||
    (scheme.verificationStatus === 'Verified' && Boolean(scheme.officialUrl));
  const hasPortal = scheme.applicationUrlStatus === 'VERIFIED' && Boolean(scheme.applicationUrl);
  return (hasOfficial && hasPortal ? 200 : hasOfficial || hasPortal ? 120 : 0) + (scheme.isSelected200 ? 30 : 0);
}

export function sortSchemesList<
  T extends Pick<
    Scheme,
    'name' | 'officialUrlStatus' | 'applicationUrlStatus' | 'verificationStatus' | 'officialUrl' | 'applicationUrl' | 'isSelected200'
  >,
>(items: T[], sort: AllSchemesQuery['sort'] = 'verified'): T[] {
  const copy = [...items];
  if (sort === 'name-asc') {
    return copy.sort((a, b) => a.name.localeCompare(b.name));
  }
  if (sort === 'name-desc') {
    return copy.sort((a, b) => b.name.localeCompare(a.name));
  }
  return copy.sort((a, b) => getVerificationScore(b) - getVerificationScore(a) || a.name.localeCompare(b.name));
}
