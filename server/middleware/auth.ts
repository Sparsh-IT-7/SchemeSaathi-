import type { Request, Response, NextFunction } from 'express';
import { createAdminClient, createAnonClient, createUserClient, getSupabaseEnvStatus, isAdminEmail } from '../supabase.ts';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: 'citizen' | 'admin';
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthenticatedUser;
      accessToken?: string;
    }
  }
}

export function requireSupabaseConfigured(_req: Request, res: Response, next: NextFunction): void {
  const status = getSupabaseEnvStatus();
  if (!status.configured) {
    res.status(503).json({
      error: `Supabase is not configured yet. Please add ${status.missingVars.join(' and ')} under Settings -> Secrets.`,
      missingVars: status.missingVars,
    });
    return;
  }
  next();
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token || null;
}

export async function resolveUserFromToken(token: string): Promise<AuthenticatedUser | null> {
  const anon = createAnonClient();
  const { data, error } = await anon.auth.getUser(token);
  if (error || !data?.user) return null;

  const user = data.user;
  const email = (user.email || '').toLowerCase();
  const fallbackName =
    typeof user.user_metadata?.name === 'string' && user.user_metadata.name.trim()
      ? user.user_metadata.name.trim()
      : email.split('@')[0] || 'Citizen';

  const dbClient = createAdminClient() ?? createUserClient(token);
  const { data: profile } = await dbClient
    .from('profiles')
    .select('name, role')
    .eq('id', user.id)
    .maybeSingle();

  let role: 'citizen' | 'admin' = profile?.role === 'admin' ? 'admin' : 'citizen';

  // Server-side allowlist override (never driven by client input)
  if (isAdminEmail(email) && role !== 'admin') {
    role = 'admin';
    const adminClient = createAdminClient();
    if (adminClient) {
      await adminClient.from('profiles').update({ role: 'admin' }).eq('id', user.id);
    }
  }

  return {
    id: user.id,
    email,
    name: typeof profile?.name === 'string' && profile.name.trim() ? profile.name.trim() : fallbackName,
    role,
  };
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const status = getSupabaseEnvStatus();
  if (!status.configured) {
    res.status(503).json({
      error: `Supabase is not configured yet. Please add ${status.missingVars.join(' and ')} under Settings -> Secrets.`,
      missingVars: status.missingVars,
    });
    return;
  }

  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }

  try {
    const authUser = await resolveUserFromToken(token);
    if (!authUser) {
      res.status(401).json({ error: 'Your session is invalid or expired. Please sign in again.' });
      return;
    }
    req.authUser = authUser;
    req.accessToken = token;
    next();
  } catch {
    res.status(500).json({ error: 'Unable to verify authentication session right now.' });
  }
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const status = getSupabaseEnvStatus();
  const token = extractBearerToken(req);
  if (!status.configured || !token) {
    next();
    return;
  }
  try {
    const authUser = await resolveUserFromToken(token);
    if (authUser) {
      req.authUser = authUser;
      req.accessToken = token;
    }
  } catch {
    // Ignore optional auth failures
  }
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.authUser) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (req.authUser.role !== 'admin') {
    res.status(403).json({ error: 'Administrator access required for this action.' });
    return;
  }
  next();
}
