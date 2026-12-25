import { createClient, SupabaseClient } from '@supabase/supabase-js';

export interface SupabaseEnvStatus {
  configured: boolean;
  hasUrl: boolean;
  hasAnonKey: boolean;
  hasServiceRoleKey: boolean;
  projectRef: string | null;
  missingVars: string[];
}

export function getSupabaseUrl(): string {
  return (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
}

export function getSupabasePublishableKey(): string {
  return (
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    ''
  ).trim();
}

export function extractSupabaseProjectRef(url: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const match = parsed.hostname.match(/^([a-z0-9-]+)\.supabase\.co$/i);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

export function getSupabaseEnvStatus(): SupabaseEnvStatus {
  const url = getSupabaseUrl();
  const key = getSupabasePublishableKey();
  const hasUrl = Boolean(url);
  const hasAnonKey = Boolean(key);
  const hasServiceRoleKey = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());
  const missingVars: string[] = [];
  if (!hasUrl) missingVars.push('SUPABASE_URL');
  if (!hasAnonKey) missingVars.push('SUPABASE_PUBLISHABLE_KEY');
  return {
    configured: hasUrl && hasAnonKey,
    hasUrl,
    hasAnonKey,
    hasServiceRoleKey,
    projectRef: extractSupabaseProjectRef(url),
    missingVars,
  };
}

export function getPublicSupabaseConfig(): {
  configured: boolean;
  url: string | null;
  publishableKey: string | null;
  projectRef: string | null;
} {
  const url = getSupabaseUrl();
  const publishableKey = getSupabasePublishableKey();
  // Guardrail: never accidentally leak a secret/service_role key to browsers
  const isSecretLike = /^(sb_secret_|service_role)/i.test(publishableKey);
  if (!url || !publishableKey || isSecretLike) {
    return { configured: false, url: null, publishableKey: null, projectRef: extractSupabaseProjectRef(url) };
  }
  return {
    configured: true,
    url,
    publishableKey,
    projectRef: extractSupabaseProjectRef(url),
  };
}

export function isAdminEmail(email: string | undefined | null): boolean {
  if (!email) return false;
  const raw = process.env.ADMIN_EMAILS || '';
  const allowlist = raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return allowlist.includes(email.trim().toLowerCase());
}

export function createAnonClient(): SupabaseClient {
  const url = getSupabaseUrl();
  const anonKey = getSupabasePublishableKey();
  if (!url || !anonKey) {
    throw new Error('Supabase credentials (SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY) are not configured.');
  }
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export function createUserClient(accessToken: string): SupabaseClient {
  const url = getSupabaseUrl();
  const anonKey = getSupabasePublishableKey();
  if (!url || !anonKey) {
    throw new Error('Supabase credentials (SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY) are not configured.');
  }
  return createClient(url, anonKey, {
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export function createAdminClient(): SupabaseClient | null {
  const url = getSupabaseUrl();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export function isValidHttpUrl(input: string): { valid: boolean; normalized: string; domain: string } {
  const candidate = input.trim();
  if (!candidate) return { valid: false, normalized: '', domain: '' };
  if (/^(javascript|data|vbscript|file):/i.test(candidate)) {
    return { valid: false, normalized: '', domain: '' };
  }
  try {
    const parsed = new URL(candidate.startsWith('http://') || candidate.startsWith('https://') ? candidate : `https://${candidate}`);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { valid: false, normalized: '', domain: '' };
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return { valid: false, normalized: '', domain: '' };
    }
    return {
      valid: true,
      normalized: parsed.toString(),
      domain: parsed.hostname.replace(/^www\./, ''),
    };
  } catch {
    return { valid: false, normalized: '', domain: '' };
  }
}

export function formatRelativeTimestamp(iso: string | undefined): string {
  if (!iso) return 'Just now';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recently';
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? '' : 's'} ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export interface SupabaseHealthReport {
  connected: boolean;
  reachable: boolean;
  authReachable: boolean;
  tableExists: boolean;
  schemesCount: number | null;
  verifiedCount: number | null;
  projectRef: string | null;
  missingVars: string[];
  errorCode: string | null;
  error: string | null;
}

export async function probeSupabaseHealth(): Promise<SupabaseHealthReport> {
  const status = getSupabaseEnvStatus();
  if (!status.configured) {
    return {
      connected: false,
      reachable: false,
      authReachable: false,
      tableExists: false,
      schemesCount: null,
      verifiedCount: null,
      projectRef: status.projectRef,
      missingVars: status.missingVars,
      errorCode: 'MISSING_ENV',
      error: `Missing environment variables: ${status.missingVars.join(', ')}. Add them in Settings -> Secrets.`,
    };
  }

  const url = getSupabaseUrl();
  const key = getSupabasePublishableKey();

  let authReachable = false;
  try {
    const authRes = await fetch(`${url.replace(/\/$/, '')}/auth/v1/settings`, {
      headers: { apikey: key },
    });
    authReachable = authRes.ok;
  } catch {
    return {
      connected: false,
      reachable: false,
      authReachable: false,
      tableExists: false,
      schemesCount: null,
      verifiedCount: null,
      projectRef: status.projectRef,
      missingVars: [],
      errorCode: 'NETWORK_ERROR',
      error: 'Unable to reach Supabase project URL.',
    };
  }

  try {
    const anon = createAnonClient();
    // Avoid `head: true` because PostgREST/supabase-js v2 can return 204 No Content with error=null for missing tables
    const { count, error } = await anon.from('schemes').select('id', { count: 'exact' }).limit(1);
    if (error) {
      const code = error.code || 'QUERY_ERROR';
      const isMissingTable = code === 'PGRST205' || /could not find the table/i.test(error.message || '');
      return {
        connected: false,
        reachable: true,
        authReachable,
        tableExists: false,
        schemesCount: null,
        verifiedCount: null,
        projectRef: status.projectRef,
        missingVars: [],
        errorCode: code,
        error: isMissingTable
          ? 'Connected to Supabase project, but public.schemes table does not exist yet. Run supabase/migrations/001_schemesaathi_integration.sql in the Supabase SQL Editor.'
          : `Connected to Supabase project, but query failed (${code}): ${error.message}`,
      };
    }

    let verifiedCount: number | null = null;
    const { count: vCount, error: vErr } = await anon
      .from('schemes')
      .select('id', { count: 'exact' })
      .eq('verification_status', 'Verified')
      .limit(1);
    if (!vErr && typeof vCount === 'number') {
      verifiedCount = vCount;
    }

    return {
      connected: true,
      reachable: true,
      authReachable,
      tableExists: true,
      schemesCount: typeof count === 'number' ? count : 0,
      verifiedCount,
      projectRef: status.projectRef,
      missingVars: [],
      errorCode: null,
      error: null,
    };
  } catch {
    return {
      connected: false,
      reachable: authReachable,
      authReachable,
      tableExists: false,
      schemesCount: null,
      verifiedCount: null,
      projectRef: status.projectRef,
      missingVars: [],
      errorCode: 'UNKNOWN_ERROR',
      error: 'Unable to complete Supabase table health check.',
    };
  }
}
