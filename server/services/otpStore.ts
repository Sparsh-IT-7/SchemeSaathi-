import crypto from 'crypto';
import type { OtpPurpose } from './mailer.ts';

export interface PendingSignupPayload {
  kind: 'signup';
  name: string;
  email: string;
  password: string;
}

export interface PendingLoginPayload {
  kind: 'login';
  userId: string;
  email: string;
  displayName: string;
  role: 'citizen' | 'admin';
  accessToken: string;
  refreshToken: string;
  expiresAt: number | null;
}

export type PendingAuthPayload = PendingSignupPayload | PendingLoginPayload;

interface ChallengeRecord {
  id: string;
  email: string;
  purpose: OtpPurpose;
  otpHash: string;
  encryptedPayload: string;
  attempts: number;
  maxAttempts: number;
  resendCount: number;
  maxResends: number;
  createdAt: number;
  lastSentAt: number;
  expiresAt: number;
  graceExpiresAt: number;
}

export interface OtpChallengeConfig {
  otpTtlMs?: number;
  resendCooldownMs?: number;
  graceWindowMs?: number;
  maxAttempts?: number;
  maxResends?: number;
  rateLimitWindowMs?: number;
  maxRequestsPerWindow?: number;
  secret?: string;
}

export type CreateChallengeResult =
  | {
      ok: true;
      challengeId: string;
      otp: string;
      otpHash: string;
      maskedEmail: string;
      expiresAt: number;
      expiresInSeconds: number;
      resendCooldownSeconds: number;
    }
  | {
      ok: false;
      code: 'RATE_LIMITED';
      retryAfterSeconds: number;
      error: string;
    };

export type ResendChallengeResult =
  | {
      ok: true;
      challengeId: string;
      otp: string;
      otpHash: string;
      maskedEmail: string;
      expiresAt: number;
      expiresInSeconds: number;
      resendCooldownSeconds: number;
      resendsRemaining: number;
    }
  | {
      ok: false;
      code: 'NOT_FOUND' | 'EXPIRED' | 'COOLDOWN_ACTIVE' | 'MAX_RESENDS_EXCEEDED' | 'RATE_LIMITED';
      retryAfterSeconds?: number;
      error: string;
    };

export type VerifyChallengeResult =
  | {
      ok: true;
      payload: PendingAuthPayload;
      otpHash: string;
    }
  | {
      ok: false;
      code: 'NOT_FOUND' | 'EXPIRED' | 'TOO_MANY_ATTEMPTS' | 'INVALID_OTP';
      remainingAttempts?: number;
      error: string;
    };

export function maskEmail(email: string): string {
  const clean = email.trim().toLowerCase();
  const [local, domain] = clean.split('@');
  if (!local || !domain) return clean;
  if (local.length <= 2) {
    return `${local[0]}***@${domain}`;
  }
  return `${local.slice(0, 2)}${'*'.repeat(Math.min(5, Math.max(2, local.length - 2)))}@${domain}`;
}

export function generateSecureOtp(): string {
  return String(crypto.randomInt(100000, 1000000));
}

function deriveSecretKey(explicitSecret?: string): Buffer {
  const envSecret = (explicitSecret ?? process.env.OTP_SECRET ?? '').trim();
  if (envSecret.length >= 16) {
    return crypto.createHash('sha256').update(envSecret).digest();
  }
  return crypto.randomBytes(32);
}

export class OtpChallengeManager {
  private readonly otpTtlMs: number;
  private readonly resendCooldownMs: number;
  private readonly graceWindowMs: number;
  private readonly maxAttempts: number;
  private readonly maxResends: number;
  private readonly rateLimitWindowMs: number;
  private readonly maxRequestsPerWindow: number;
  private readonly secretKey: Buffer;
  private readonly challenges = new Map<string, ChallengeRecord>();
  private readonly requestLogs = new Map<string, number[]>();

  constructor(config: OtpChallengeConfig = {}) {
    this.otpTtlMs = config.otpTtlMs ?? 5 * 60 * 1000; // 5 minutes
    this.resendCooldownMs = config.resendCooldownMs ?? 30 * 1000; // 30 seconds
    this.graceWindowMs = config.graceWindowMs ?? 15 * 60 * 1000; // 15 minutes max challenge lifetime for resends
    this.maxAttempts = config.maxAttempts ?? 5;
    this.maxResends = config.maxResends ?? 3;
    this.rateLimitWindowMs = config.rateLimitWindowMs ?? 15 * 60 * 1000;
    this.maxRequestsPerWindow = config.maxRequestsPerWindow ?? 6;
    this.secretKey = deriveSecretKey(config.secret);
  }

  private prune(now = Date.now()): void {
    for (const [id, record] of this.challenges.entries()) {
      if (now > record.graceExpiresAt) {
        this.challenges.delete(id);
      }
    }
    for (const [key, timestamps] of this.requestLogs.entries()) {
      const recent = timestamps.filter((ts) => now - ts < this.rateLimitWindowMs);
      if (recent.length === 0) {
        this.requestLogs.delete(key);
      } else if (recent.length !== timestamps.length) {
        this.requestLogs.set(key, recent);
      }
    }
  }

  public hashOtp(challengeId: string, email: string, purpose: OtpPurpose, otp: string): string {
    return crypto
      .createHmac('sha256', this.secretKey)
      .update(`${challengeId}:${email.trim().toLowerCase()}:${purpose}:${otp.trim()}`)
      .digest('hex');
  }

  private verifyOtpHash(
    challengeId: string,
    email: string,
    purpose: OtpPurpose,
    otp: string,
    expectedHex: string,
  ): boolean {
    const candidateHex = this.hashOtp(challengeId, email, purpose, otp);
    const a = Buffer.from(candidateHex, 'hex');
    const b = Buffer.from(expectedHex, 'hex');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }

  public encryptPayload(payload: PendingAuthPayload): string {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', this.secretKey, iv);
    const serialized = JSON.stringify(payload);
    const encrypted = Buffer.concat([cipher.update(serialized, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return `${iv.toString('base64')}.${tag.toString('base64')}.${encrypted.toString('base64')}`;
  }

  public decryptPayload(token: string): PendingAuthPayload {
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new Error('Malformed encrypted challenge payload.');
    }
    const [ivB64, tagB64, dataB64] = parts;
    const iv = Buffer.from(ivB64, 'base64');
    const tag = Buffer.from(tagB64, 'base64');
    const data = Buffer.from(dataB64, 'base64');
    const decipher = crypto.createDecipheriv('aes-256-gcm', this.secretKey, iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
    return JSON.parse(decrypted) as PendingAuthPayload;
  }

  private checkAndRecordRateLimit(email: string, clientIp: string, now: number): { allowed: true } | { allowed: false; retryAfterSeconds: number } {
    const keys = [`email:${email.trim().toLowerCase()}`];
    if (clientIp && clientIp !== 'unknown') {
      keys.push(`ip:${clientIp}`);
    }

    for (const key of keys) {
      const recent = (this.requestLogs.get(key) ?? []).filter((ts) => now - ts < this.rateLimitWindowMs);
      if (recent.length >= this.maxRequestsPerWindow) {
        const oldest = recent[0];
        const retryAfterSeconds = Math.max(1, Math.ceil((oldest + this.rateLimitWindowMs - now) / 1000));
        return { allowed: false, retryAfterSeconds };
      }
    }

    for (const key of keys) {
      const recent = (this.requestLogs.get(key) ?? []).filter((ts) => now - ts < this.rateLimitWindowMs);
      recent.push(now);
      this.requestLogs.set(key, recent);
    }

    return { allowed: true };
  }

  public createChallenge(params: {
    email: string;
    purpose: OtpPurpose;
    payload: PendingAuthPayload;
    clientIp?: string;
    now?: number;
  }): CreateChallengeResult {
    const now = params.now ?? Date.now();
    this.prune(now);

    const normalizedEmail = params.email.trim().toLowerCase();
    const rateCheck = this.checkAndRecordRateLimit(normalizedEmail, params.clientIp || 'unknown', now);
    if (!rateCheck.allowed) {
      return {
        ok: false,
        code: 'RATE_LIMITED',
        retryAfterSeconds: rateCheck.retryAfterSeconds,
        error: `Too many OTP requests. Please wait ${rateCheck.retryAfterSeconds} seconds before trying again.`,
      };
    }

    // Invalidate older unconsumed challenges for the same email + purpose
    for (const [existingId, existing] of this.challenges.entries()) {
      if (existing.email === normalizedEmail && existing.purpose === params.purpose) {
        this.challenges.delete(existingId);
      }
    }

    const challengeId = crypto.randomUUID();
    const otp = generateSecureOtp();
    const otpHash = this.hashOtp(challengeId, normalizedEmail, params.purpose, otp);
    const expiresAt = now + this.otpTtlMs;

    this.challenges.set(challengeId, {
      id: challengeId,
      email: normalizedEmail,
      purpose: params.purpose,
      otpHash,
      encryptedPayload: this.encryptPayload(params.payload),
      attempts: 0,
      maxAttempts: this.maxAttempts,
      resendCount: 0,
      maxResends: this.maxResends,
      createdAt: now,
      lastSentAt: now,
      expiresAt,
      graceExpiresAt: now + this.graceWindowMs,
    });

    return {
      ok: true,
      challengeId,
      otp,
      otpHash,
      maskedEmail: maskEmail(normalizedEmail),
      expiresAt,
      expiresInSeconds: Math.round(this.otpTtlMs / 1000),
      resendCooldownSeconds: Math.round(this.resendCooldownMs / 1000),
    };
  }

  public discardChallenge(challengeId: string): void {
    this.challenges.delete(challengeId);
  }

  public prepareResend(params: {
    challengeId: string;
    email: string;
    purpose: OtpPurpose;
    clientIp?: string;
    now?: number;
  }): ResendChallengeResult {
    const now = params.now ?? Date.now();
    this.prune(now);

    const normalizedEmail = params.email.trim().toLowerCase();
    const record = this.challenges.get(params.challengeId);
    if (!record || record.email !== normalizedEmail || record.purpose !== params.purpose) {
      return {
        ok: false,
        code: 'NOT_FOUND',
        error: 'Verification session not found or already completed. Please restart the sign-in or registration flow.',
      };
    }

    if (now > record.graceExpiresAt) {
      this.challenges.delete(record.id);
      return {
        ok: false,
        code: 'EXPIRED',
        error: 'Your verification session expired. Please submit your details again to start a fresh verification.',
      };
    }

    const cooldownRemainingMs = record.lastSentAt + this.resendCooldownMs - now;
    if (cooldownRemainingMs > 0) {
      const retryAfterSeconds = Math.ceil(cooldownRemainingMs / 1000);
      return {
        ok: false,
        code: 'COOLDOWN_ACTIVE',
        retryAfterSeconds,
        error: `Please wait ${retryAfterSeconds} seconds before requesting a new OTP.`,
      };
    }

    if (record.resendCount >= record.maxResends) {
      return {
        ok: false,
        code: 'MAX_RESENDS_EXCEEDED',
        error: 'Maximum OTP resend limit reached for this session. Please restart sign-in or registration.',
      };
    }

    const rateCheck = this.checkAndRecordRateLimit(normalizedEmail, params.clientIp || 'unknown', now);
    if (!rateCheck.allowed) {
      return {
        ok: false,
        code: 'RATE_LIMITED',
        retryAfterSeconds: rateCheck.retryAfterSeconds,
        error: `Too many OTP requests. Please wait ${rateCheck.retryAfterSeconds} seconds before trying again.`,
      };
    }

    const newOtp = generateSecureOtp();
    record.otpHash = this.hashOtp(record.id, normalizedEmail, record.purpose, newOtp);
    record.attempts = 0;
    record.resendCount += 1;
    record.lastSentAt = now;
    record.expiresAt = now + this.otpTtlMs;

    return {
      ok: true,
      challengeId: record.id,
      otp: newOtp,
      otpHash: record.otpHash,
      maskedEmail: maskEmail(normalizedEmail),
      expiresAt: record.expiresAt,
      expiresInSeconds: Math.round(this.otpTtlMs / 1000),
      resendCooldownSeconds: Math.round(this.resendCooldownMs / 1000),
      resendsRemaining: Math.max(0, record.maxResends - record.resendCount),
    };
  }

  public verifyChallenge(params: {
    challengeId: string;
    email: string;
    purpose: OtpPurpose;
    otp: string;
    now?: number;
  }): VerifyChallengeResult {
    const now = params.now ?? Date.now();
    this.prune(now);

    const normalizedEmail = params.email.trim().toLowerCase();
    const record = this.challenges.get(params.challengeId);
    if (!record || record.email !== normalizedEmail || record.purpose !== params.purpose) {
      return {
        ok: false,
        code: 'NOT_FOUND',
        error: 'Verification challenge not found or already used. Please request a new OTP.',
      };
    }

    if (now > record.expiresAt) {
      return {
        ok: false,
        code: 'EXPIRED',
        error: 'Your OTP has expired after 5 minutes. Click "Resend OTP" to receive a new code.',
      };
    }

    if (record.attempts >= record.maxAttempts) {
      this.challenges.delete(record.id);
      return {
        ok: false,
        code: 'TOO_MANY_ATTEMPTS',
        error: 'Too many invalid OTP attempts. Please restart verification to get a new code.',
      };
    }

    const cleanOtp = params.otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      record.attempts += 1;
      const remaining = Math.max(0, record.maxAttempts - record.attempts);
      if (remaining === 0) {
        this.challenges.delete(record.id);
        return {
          ok: false,
          code: 'TOO_MANY_ATTEMPTS',
          error: 'Too many invalid OTP attempts. Please restart verification to get a new code.',
        };
      }
      return {
        ok: false,
        code: 'INVALID_OTP',
        remainingAttempts: remaining,
        error: `Please enter the valid 6-digit OTP (${remaining} attempt${remaining === 1 ? '' : 's'} remaining).`,
      };
    }

    const matches = this.verifyOtpHash(record.id, normalizedEmail, record.purpose, cleanOtp, record.otpHash);
    if (!matches) {
      record.attempts += 1;
      const remaining = Math.max(0, record.maxAttempts - record.attempts);
      if (remaining === 0) {
        this.challenges.delete(record.id);
        return {
          ok: false,
          code: 'TOO_MANY_ATTEMPTS',
          error: 'Too many invalid OTP attempts. Please restart verification to get a new code.',
        };
      }
      return {
        ok: false,
        code: 'INVALID_OTP',
        remainingAttempts: remaining,
        error: `Invalid OTP. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`,
      };
    }

    const payload = this.decryptPayload(record.encryptedPayload);
    const otpHash = record.otpHash;
    this.challenges.delete(record.id);

    return {
      ok: true,
      payload,
      otpHash,
    };
  }
}

export const otpManager = new OtpChallengeManager();
