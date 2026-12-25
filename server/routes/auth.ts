import { Router, type Request } from 'express';
import {
  createAdminClient,
  createAnonClient,
  createUserClient,
  isAdminEmail,
} from '../supabase.ts';
import { requireAuth, requireSupabaseConfigured } from '../middleware/auth.ts';
import { mapProfileRowToClient } from '../mappers.ts';
import { isSmtpConfigured, sendOtpEmail, type OtpPurpose } from '../services/mailer.ts';
import { otpManager } from '../services/otpStore.ts';

const router = Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

async function isEmailRegisteredInSupabase(email: string): Promise<boolean> {
  const adminClient = createAdminClient();
  if (!adminClient) return false;

  try {
    const { data: profileMatch } = await adminClient
      .from('profiles')
      .select('id')
      .ilike('email', email)
      .maybeSingle();

    if (profileMatch?.id) {
      return true;
    }

    const { data: usersPage } = await adminClient.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });
    if (usersPage?.users?.some((u) => (u.email || '').trim().toLowerCase() === email)) {
      return true;
    }
  } catch {
    // Non-blocking lookup
  }
  return false;
}

async function recordOtpAudit(params: {
  challengeId: string;
  email: string;
  purpose: OtpPurpose;
  otpHash: string;
  expiresAtMs: number;
  consumed?: boolean;
}): Promise<void> {
  const adminClient = createAdminClient();
  if (!adminClient) return;

  try {
    if (params.consumed) {
      await adminClient
        .from('otp_verifications')
        .update({ consumed_at: new Date().toISOString() })
        .eq('id', params.challengeId);
    } else {
      await adminClient.from('otp_verifications').upsert(
        {
          id: params.challengeId,
          email: params.email,
          purpose: params.purpose,
          otp_hash: params.otpHash,
          attempts: 0,
          max_attempts: 5,
          expires_at: new Date(params.expiresAtMs).toISOString(),
        },
        { onConflict: 'id' },
      );
    }
  } catch {
    // Audit table may not be migrated yet; never block OTP authentication
  }
}

// Step 1 of Sign Up: Validate input, check duplicates, send 6-digit OTP via Gmail SMTP
// Account is NOT created until /api/auth/verify-otp succeeds.
router.post('/register', requireSupabaseConfigured, async (req, res) => {
  try {
    const name = String(req.body?.name ?? '').trim();
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');

    if (!name || name.length < 2 || name.length > 100) {
      res.status(400).json({ error: 'Please enter your full name (2–100 characters).' });
      return;
    }
    if (!email || !EMAIL_REGEX.test(email) || email.length > 254) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters long.' });
      return;
    }

    const alreadyRegistered = await isEmailRegisteredInSupabase(email);
    if (alreadyRegistered) {
      res.status(409).json({
        error: 'An account with this email address is already registered. Please sign in instead.',
        code: 'EMAIL_ALREADY_EXISTS',
      });
      return;
    }

    if (!isSmtpConfigured()) {
      res.status(503).json({
        error:
          'Email OTP verification is not configured on the server yet. Add GMAIL_USER and GMAIL_APP_PASSWORD under Settings -> Secrets.',
        code: 'SMTP_NOT_CONFIGURED',
      });
      return;
    }

    const challenge = otpManager.createChallenge({
      email,
      purpose: 'signup',
      payload: { kind: 'signup', name, email, password },
      clientIp: getClientIp(req),
    });

    if (!challenge.ok) {
      res.status(429).json({
        error: challenge.error,
        code: challenge.code,
        retryAfterSeconds: challenge.retryAfterSeconds,
      });
      return;
    }

    const mailResult = await sendOtpEmail({
      to: email,
      recipientName: name,
      otp: challenge.otp,
      purpose: 'signup',
      expiresMinutes: 5,
    });

    if (!mailResult.ok) {
      otpManager.discardChallenge(challenge.challengeId);
      const statusCode = mailResult.code === 'SMTP_NOT_CONFIGURED' ? 503 : 502;
      res.status(statusCode).json({
        error: mailResult.error,
        code: mailResult.code,
      });
      return;
    }

    void recordOtpAudit({
      challengeId: challenge.challengeId,
      email,
      purpose: 'signup',
      otpHash: challenge.otpHash,
      expiresAtMs: challenge.expiresAt,
    });

    res.status(200).json({
      otpRequired: true,
      purpose: 'signup',
      challengeId: challenge.challengeId,
      maskedEmail: challenge.maskedEmail,
      expiresInSeconds: challenge.expiresInSeconds,
      resendCooldownSeconds: challenge.resendCooldownSeconds,
      message: `We sent a 6-digit verification OTP to ${challenge.maskedEmail}. Enter it within 5 minutes to activate your account.`,
    });
  } catch {
    res.status(500).json({ error: 'Unable to initiate registration right now.' });
  }
});

// Step 1 of Login: Verify email & password with Supabase Auth, then send 6-digit OTP via Gmail SMTP.
// Tokens are NOT returned until /api/auth/verify-otp succeeds.
router.post('/login', requireSupabaseConfigured, async (req, res) => {
  try {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');

    if (!email || !EMAIL_REGEX.test(email) || !password) {
      res.status(400).json({ error: 'Please enter a valid email address and password.' });
      return;
    }

    const anon = createAnonClient();
    const { data, error } = await anon.auth.signInWithPassword({ email, password });

    if (error || !data.session || !data.user) {
      res.status(401).json({ error: error?.message || 'Invalid email or password.' });
      return;
    }

    if (!isSmtpConfigured()) {
      res.status(503).json({
        error:
          'Email OTP verification is required to sign in, but Gmail SMTP is not configured on the server. Add GMAIL_USER and GMAIL_APP_PASSWORD under Settings -> Secrets.',
        code: 'SMTP_NOT_CONFIGURED',
      });
      return;
    }

    const user = data.user;
    const dbClient = createAdminClient() ?? createUserClient(data.session.access_token);
    const { data: profileRow } = await dbClient
      .from('profiles')
      .select('name, role')
      .eq('id', user.id)
      .maybeSingle();

    let role: 'citizen' | 'admin' = profileRow?.role === 'admin' ? 'admin' : 'citizen';
    if (isAdminEmail(email) && role !== 'admin') {
      role = 'admin';
      const adminClient = createAdminClient();
      if (adminClient) {
        await adminClient.from('profiles').update({ role: 'admin' }).eq('id', user.id);
      }
    }

    const displayName =
      typeof profileRow?.name === 'string' && profileRow.name.trim()
        ? profileRow.name.trim()
        : typeof user.user_metadata?.name === 'string' && user.user_metadata.name.trim()
          ? user.user_metadata.name.trim()
          : email.split('@')[0];

    const challenge = otpManager.createChallenge({
      email,
      purpose: 'login',
      payload: {
        kind: 'login',
        userId: user.id,
        email,
        displayName,
        role,
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token,
        expiresAt: data.session.expires_at ?? null,
      },
      clientIp: getClientIp(req),
    });

    if (!challenge.ok) {
      res.status(429).json({
        error: challenge.error,
        code: challenge.code,
        retryAfterSeconds: challenge.retryAfterSeconds,
      });
      return;
    }

    const mailResult = await sendOtpEmail({
      to: email,
      recipientName: displayName,
      otp: challenge.otp,
      purpose: 'login',
      expiresMinutes: 5,
    });

    if (!mailResult.ok) {
      otpManager.discardChallenge(challenge.challengeId);
      const statusCode = mailResult.code === 'SMTP_NOT_CONFIGURED' ? 503 : 502;
      res.status(statusCode).json({
        error: mailResult.error,
        code: mailResult.code,
      });
      return;
    }

    void recordOtpAudit({
      challengeId: challenge.challengeId,
      email,
      purpose: 'login',
      otpHash: challenge.otpHash,
      expiresAtMs: challenge.expiresAt,
    });

    res.json({
      otpRequired: true,
      purpose: 'login',
      challengeId: challenge.challengeId,
      maskedEmail: challenge.maskedEmail,
      expiresInSeconds: challenge.expiresInSeconds,
      resendCooldownSeconds: challenge.resendCooldownSeconds,
      message: `We sent a 6-digit login verification code to ${challenge.maskedEmail}. Enter it within 5 minutes to sign in.`,
    });
  } catch {
    res.status(500).json({ error: 'Unable to sign in right now.' });
  }
});

// Step 2 (Sign Up & Login): Verify 6-digit OTP and activate/authenticate user
router.post('/verify-otp', requireSupabaseConfigured, async (req, res) => {
  try {
    const challengeId = String(req.body?.challengeId ?? '').trim();
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const otp = String(req.body?.otp ?? '').trim();
    const purpose = req.body?.purpose === 'signup' ? 'signup' : req.body?.purpose === 'login' ? 'login' : null;

    if (!challengeId || !email || !EMAIL_REGEX.test(email) || !purpose) {
      res.status(400).json({ error: 'Invalid verification request parameters.' });
      return;
    }
    if (!/^\d{6}$/.test(otp)) {
      res.status(400).json({ error: 'Please enter the 6-digit numeric verification code.' });
      return;
    }

    const result = otpManager.verifyChallenge({ challengeId, email, purpose, otp });
    if (!result.ok) {
      const status =
        result.code === 'NOT_FOUND'
          ? 404
          : result.code === 'EXPIRED'
            ? 410
            : result.code === 'TOO_MANY_ATTEMPTS'
              ? 429
              : 401;
      res.status(status).json({
        error: result.error,
        code: result.code,
        remainingAttempts: result.remainingAttempts,
      });
      return;
    }

    void recordOtpAudit({
      challengeId,
      email,
      purpose,
      otpHash: result.otpHash,
      expiresAtMs: Date.now(),
      consumed: true,
    });

    const payload = result.payload;

    if (payload.kind === 'signup') {
      const anon = createAnonClient();
      const adminClient = createAdminClient();
      const assignedRole: 'citizen' | 'admin' = isAdminEmail(payload.email) ? 'admin' : 'citizen';

      if (adminClient) {
        const { data: created, error: createError } = await adminClient.auth.admin.createUser({
          email: payload.email,
          password: payload.password,
          email_confirm: true,
          user_metadata: {
            name: payload.name,
            email_otp_verified: true,
            email_otp_verified_at: new Date().toISOString(),
          },
        });

        if (createError || !created.user) {
          const msg = createError?.message || 'Could not create verified account.';
          const isDup = /already|exists|registered/i.test(msg);
          res.status(isDup ? 409 : 400).json({
            error: isDup ? 'An account with this email already exists. Please sign in instead.' : msg,
            code: isDup ? 'EMAIL_ALREADY_EXISTS' : 'SIGNUP_FAILED',
          });
          return;
        }

        await adminClient.from('profiles').upsert(
          {
            id: created.user.id,
            email: payload.email,
            name: payload.name,
            role: assignedRole,
          },
          { onConflict: 'id' },
        );

        const { data: signInData, error: signInErr } = await anon.auth.signInWithPassword({
          email: payload.email,
          password: payload.password,
        });

        if (signInErr || !signInData.session) {
          res.status(201).json({
            ok: true,
            emailConfirmationRequired: false,
            requiresManualSignIn: true,
            message: 'Your email has been verified and your account is active. Please sign in.',
            user: {
              id: created.user.id,
              email: payload.email,
              name: payload.name,
              role: assignedRole,
            },
          });
          return;
        }

        res.status(201).json({
          ok: true,
          emailConfirmationRequired: false,
          user: {
            id: created.user.id,
            email: payload.email,
            name: payload.name,
            role: assignedRole,
          },
          accessToken: signInData.session.access_token,
          refreshToken: signInData.session.refresh_token,
          expiresAt: signInData.session.expires_at ?? null,
        });
        return;
      }

      // Fallback when SUPABASE_SERVICE_ROLE_KEY is not configured: create user via anon.auth.signUp ONLY AFTER OTP passes
      const { data, error } = await anon.auth.signUp({
        email: payload.email,
        password: payload.password,
        options: {
          data: {
            name: payload.name,
            email_otp_verified: true,
            email_otp_verified_at: new Date().toISOString(),
          },
        },
      });

      if (error) {
        const isDup = /already|exists|registered/i.test(error.message || '');
        res.status(isDup ? 409 : 400).json({
          error: isDup
            ? 'An account with this email already exists. Please sign in instead.'
            : error.message || 'Could not register account.',
          code: isDup ? 'EMAIL_ALREADY_EXISTS' : 'SIGNUP_FAILED',
        });
        return;
      }

      const user = data.user;
      if (!user) {
        res.status(400).json({ error: 'Registration did not return a user record.' });
        return;
      }

      // Supabase returns empty identities array when an existing confirmed email signs up again
      if (Array.isArray(user.identities) && user.identities.length === 0) {
        res.status(409).json({
          error: 'An account with this email is already registered. Please sign in instead.',
          code: 'EMAIL_ALREADY_EXISTS',
        });
        return;
      }

      if (data.session?.access_token) {
        const userClient = createUserClient(data.session.access_token);
        await userClient.from('profiles').upsert(
          { id: user.id, email: payload.email, name: payload.name, role: 'citizen' },
          { onConflict: 'id' },
        );

        res.status(201).json({
          ok: true,
          emailConfirmationRequired: false,
          user: { id: user.id, email: payload.email, name: payload.name, role: assignedRole },
          accessToken: data.session.access_token,
          refreshToken: data.session.refresh_token,
          expiresAt: data.session.expires_at ?? null,
        });
        return;
      }

      res.status(201).json({
        ok: true,
        emailConfirmationRequired: true,
        message:
          'OTP verified and account created! Supabase also requires confirming your inbox link (or disable Confirm Email in Supabase Auth) before signing in.',
        user: { id: user.id, email: payload.email, name: payload.name, role: assignedRole },
      });
      return;
    }

    // Login OTP verified -> validate/refresh held Supabase session and issue tokens to client
    const anon = createAnonClient();
    let activeAccessToken = payload.accessToken;
    let activeRefreshToken = payload.refreshToken;
    let activeExpiresAt = payload.expiresAt;

    const { data: userCheck, error: userErr } = await anon.auth.getUser(activeAccessToken);
    if (userErr || !userCheck?.user) {
      const { data: refreshed, error: refreshErr } = await anon.auth.refreshSession({
        refresh_token: activeRefreshToken,
      });
      if (refreshErr || !refreshed.session) {
        res.status(401).json({
          error: 'Your verification took too long and the underlying session expired. Please sign in again.',
        });
        return;
      }
      activeAccessToken = refreshed.session.access_token;
      activeRefreshToken = refreshed.session.refresh_token;
      activeExpiresAt = refreshed.session.expires_at ?? null;
    }

    const dbClient = createAdminClient() ?? createUserClient(activeAccessToken);
    const { data: profileRow } = await dbClient
      .from('profiles')
      .select('*')
      .eq('id', payload.userId)
      .maybeSingle();

    res.json({
      ok: true,
      user: {
        id: payload.userId,
        email: payload.email,
        name: payload.displayName,
        role: payload.role,
      },
      profile: profileRow ? mapProfileRowToClient(profileRow as Record<string, unknown>) : null,
      accessToken: activeAccessToken,
      refreshToken: activeRefreshToken,
      expiresAt: activeExpiresAt,
    });
  } catch {
    res.status(500).json({ error: 'Unable to verify OTP right now.' });
  }
});

// Resend a fresh 6-digit OTP for an active signup or login challenge (with cooldown)
router.post('/resend-otp', requireSupabaseConfigured, async (req, res) => {
  try {
    const challengeId = String(req.body?.challengeId ?? '').trim();
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const purpose = req.body?.purpose === 'signup' ? 'signup' : req.body?.purpose === 'login' ? 'login' : null;

    if (!challengeId || !email || !EMAIL_REGEX.test(email) || !purpose) {
      res.status(400).json({ error: 'Invalid resend OTP request parameters.' });
      return;
    }

    if (!isSmtpConfigured()) {
      res.status(503).json({
        error:
          'Email verification service is not configured on the server. Add GMAIL_USER and GMAIL_APP_PASSWORD under Settings -> Secrets.',
        code: 'SMTP_NOT_CONFIGURED',
      });
      return;
    }

    const resend = otpManager.prepareResend({
      challengeId,
      email,
      purpose,
      clientIp: getClientIp(req),
    });

    if (!resend.ok) {
      const status =
        resend.code === 'NOT_FOUND' ? 404 : resend.code === 'EXPIRED' ? 410 : 429;
      res.status(status).json({
        error: resend.error,
        code: resend.code,
        retryAfterSeconds: resend.retryAfterSeconds,
      });
      return;
    }

    const mailResult = await sendOtpEmail({
      to: email,
      recipientName: email.split('@')[0] || 'Citizen',
      otp: resend.otp,
      purpose,
      expiresMinutes: 5,
    });

    if (!mailResult.ok) {
      const statusCode = mailResult.code === 'SMTP_NOT_CONFIGURED' ? 503 : 502;
      res.status(statusCode).json({
        error: mailResult.error,
        code: mailResult.code,
      });
      return;
    }

    void recordOtpAudit({
      challengeId: resend.challengeId,
      email,
      purpose,
      otpHash: resend.otpHash,
      expiresAtMs: resend.expiresAt,
    });

    res.json({
      ok: true,
      challengeId: resend.challengeId,
      purpose,
      maskedEmail: resend.maskedEmail,
      expiresInSeconds: resend.expiresInSeconds,
      resendCooldownSeconds: resend.resendCooldownSeconds,
      resendsRemaining: resend.resendsRemaining,
      message: `A new 6-digit verification code has been sent to ${resend.maskedEmail}.`,
    });
  } catch {
    res.status(500).json({ error: 'Unable to resend OTP right now.' });
  }
});

// Send password recovery email via Supabase Auth
router.post('/forgot-password', requireSupabaseConfigured, async (req, res) => {
  try {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    if (!email || !EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const appUrl = (process.env.APP_URL || '').trim();
    const redirectTo = appUrl.startsWith('http') ? `${appUrl.replace(/\/$/, '')}/#/auth` : undefined;

    const anon = createAnonClient();
    const { error } = await anon.auth.resetPasswordForEmail(email, redirectTo ? { redirectTo } : undefined);
    if (error) {
      res.status(400).json({ error: error.message || 'Could not send reset email.' });
      return;
    }

    res.json({
      message: 'If an account matches this email, Supabase has sent password recovery instructions.',
    });
  } catch {
    res.status(500).json({ error: 'Unable to process password recovery right now.' });
  }
});

// Refresh an expiring Supabase access token
router.post('/refresh', requireSupabaseConfigured, async (req, res) => {
  try {
    const refreshToken = String(req.body?.refreshToken ?? '').trim();
    if (!refreshToken) {
      res.status(400).json({ error: 'Refresh token required.' });
      return;
    }

    const anon = createAnonClient();
    const { data, error } = await anon.auth.refreshSession({ refresh_token: refreshToken });
    if (error || !data.session) {
      res.status(401).json({ error: 'Session expired. Please sign in again.' });
      return;
    }

    res.json({
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      expiresAt: data.session.expires_at ?? null,
    });
  } catch {
    res.status(500).json({ error: 'Could not refresh session.' });
  }
});

// Logout active Supabase session
router.post('/logout', requireAuth, async (req, res) => {
  try {
    const userClient = createUserClient(req.accessToken!);
    await userClient.auth.signOut();
    res.json({ ok: true });
  } catch {
    res.json({ ok: true });
  }
});

// Verify current session and return authenticated user + role
router.get('/me', requireAuth, async (req, res) => {
  try {
    const dbClient = createUserClient(req.accessToken!);
    const { data: profileRow } = await dbClient
      .from('profiles')
      .select('*')
      .eq('id', req.authUser!.id)
      .maybeSingle();

    res.json({
      user: req.authUser,
      profile: profileRow ? mapProfileRowToClient(profileRow as Record<string, unknown>) : null,
    });
  } catch {
    res.status(500).json({ error: 'Could not load current user profile.' });
  }
});

export default router;
