import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cachedClient: SupabaseClient | null = null;
let initPromise: Promise<SupabaseClient | null> | null = null;

function isSafePublishableKey(key: string): boolean {
  return Boolean(key) && !/^(sb_secret_|service_role)/i.test(key);
}

/**
 * Returns a singleton browser-safe Supabase client initialized from:
 *   1. Vite build-time env vars (VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY)
 *   2. Public runtime config endpoint (/api/config/supabase) when only server env vars are set
 *
 * Never uses or accepts a secret or service-role key.
 */
export async function getBrowserSupabaseClient(): Promise<SupabaseClient | null> {
  if (cachedClient) return cachedClient;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const envUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
    const envKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '').trim();

    if (envUrl && isSafePublishableKey(envKey)) {
      cachedClient = createClient(envUrl, envKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      });
      return cachedClient;
    }

    try {
      const res = await fetch('/api/config/supabase');
      if (!res.ok) return null;
      const cfg = (await res.json()) as {
        configured?: boolean;
        url?: string | null;
        publishableKey?: string | null;
      };
      if (cfg.configured && cfg.url && cfg.publishableKey && isSafePublishableKey(cfg.publishableKey)) {
        cachedClient = createClient(cfg.url, cfg.publishableKey, {
          auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false,
          },
        });
        return cachedClient;
      }
    } catch {
      return null;
    }
    return null;
  })();

  const result = await initPromise;
  if (!result) initPromise = null;
  return result;
}
