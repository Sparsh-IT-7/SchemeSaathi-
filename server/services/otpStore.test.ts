import crypto from 'crypto';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { generateSecureOtp, maskEmail, OtpChallengeManager } from './otpStore.ts';

function createTestManager(overrides: Partial<ConstructorParameters<typeof OtpChallengeManager>[0]> = {}) {
  return new OtpChallengeManager({
    secret: crypto.randomBytes(32).toString('hex'),
    ...overrides,
  });
}

describe('OtpChallengeManager & OTP security helpers', () => {
  it('generates CSPRNG 6-digit numeric OTPs', () => {
    for (let i = 0; i < 20; i++) {
      const otp = generateSecureOtp();
      assert.match(otp, /^\d{6}$/);
      const num = Number(otp);
      assert.ok(num >= 100000 && num <= 999999);
    }
  });

  it('masks email addresses cleanly without exposing full local part', () => {
    assert.equal(maskEmail('aarav.sharma@gmail.com'), 'aa*****@gmail.com');
    assert.equal(maskEmail('ab@gov.in'), 'a***@gov.in');
  });

  it('encrypts pending signup payload and verifies valid OTP once (single-use)', () => {
    const manager = createTestManager();
    const t0 = 1_700_000_000_000;

    const created = manager.createChallenge({
      email: 'Citizen@Example.in',
      purpose: 'signup',
      payload: {
        kind: 'signup',
        name: 'Asha Devi',
        email: 'citizen@example.in',
        password: 'StrongPassword#2026',
      },
      clientIp: '127.0.0.1',
      now: t0,
    });

    assert.equal(created.ok, true);
    if (!created.ok) return;

    assert.match(created.otp, /^\d{6}$/);
    assert.equal(created.expiresInSeconds, 300);
    assert.equal(created.resendCooldownSeconds, 30);

    // Wrong OTP rejected with remainingAttempts
    const wrong = manager.verifyChallenge({
      challengeId: created.challengeId,
      email: 'citizen@example.in',
      purpose: 'signup',
      otp: created.otp === '123456' ? '654321' : '123456',
      now: t0 + 10_000,
    });
    assert.equal(wrong.ok, false);
    if (!wrong.ok) {
      assert.equal(wrong.code, 'INVALID_OTP');
      assert.equal(wrong.remainingAttempts, 4);
    }

    // Correct OTP succeeds and decrypts payload
    const verified = manager.verifyChallenge({
      challengeId: created.challengeId,
      email: 'citizen@example.in',
      purpose: 'signup',
      otp: created.otp,
      now: t0 + 20_000,
    });
    assert.equal(verified.ok, true);
    if (verified.ok) {
      assert.equal(verified.payload.kind, 'signup');
      if (verified.payload.kind === 'signup') {
        assert.equal(verified.payload.name, 'Asha Devi');
        assert.equal(verified.payload.email, 'citizen@example.in');
        assert.equal(verified.payload.password, 'StrongPassword#2026');
      }
    }

    // Replay must fail (single-use)
    const replay = manager.verifyChallenge({
      challengeId: created.challengeId,
      email: 'citizen@example.in',
      purpose: 'signup',
      otp: created.otp,
      now: t0 + 25_000,
    });
    assert.equal(replay.ok, false);
    if (!replay.ok) {
      assert.equal(replay.code, 'NOT_FOUND');
    }
  });

  it('rejects OTPs expired past 5 minutes', () => {
    const manager = createTestManager();
    const t0 = 1_700_000_000_000;

    const created = manager.createChallenge({
      email: 'user@example.in',
      purpose: 'login',
      payload: {
        kind: 'login',
        userId: 'u-1',
        email: 'user@example.in',
        displayName: 'User',
        role: 'citizen',
        accessToken: 'tok-1',
        refreshToken: 'ref-1',
        expiresAt: null,
      },
      now: t0,
    });
    assert.equal(created.ok, true);
    if (!created.ok) return;

    const expired = manager.verifyChallenge({
      challengeId: created.challengeId,
      email: 'user@example.in',
      purpose: 'login',
      otp: created.otp,
      now: t0 + 5 * 60 * 1000 + 1,
    });
    assert.equal(expired.ok, false);
    if (!expired.ok) {
      assert.equal(expired.code, 'EXPIRED');
    }
  });

  it('locks challenge after max invalid attempts', () => {
    const manager = createTestManager({ maxAttempts: 3 });
    const t0 = 1_700_000_000_000;

    const created = manager.createChallenge({
      email: 'lock@example.in',
      purpose: 'login',
      payload: {
        kind: 'login',
        userId: 'u-2',
        email: 'lock@example.in',
        displayName: 'Lock',
        role: 'citizen',
        accessToken: 'tok-2',
        refreshToken: 'ref-2',
        expiresAt: null,
      },
      now: t0,
    });
    assert.equal(created.ok, true);
    if (!created.ok) return;

    const wrongOtp = created.otp === '000000' ? '111111' : '000000';
    for (let i = 0; i < 2; i++) {
      const attempt = manager.verifyChallenge({
        challengeId: created.challengeId,
        email: 'lock@example.in',
        purpose: 'login',
        otp: wrongOtp,
        now: t0 + 1000,
      });
      assert.equal(attempt.ok, false);
      if (!attempt.ok) assert.equal(attempt.code, 'INVALID_OTP');
    }

    const thirdAttempt = manager.verifyChallenge({
      challengeId: created.challengeId,
      email: 'lock@example.in',
      purpose: 'login',
      otp: wrongOtp,
      now: t0 + 2000,
    });
    assert.equal(thirdAttempt.ok, false);
    if (!thirdAttempt.ok) assert.equal(thirdAttempt.code, 'TOO_MANY_ATTEMPTS');

    // Even real OTP cannot succeed after lockout
    const afterLock = manager.verifyChallenge({
      challengeId: created.challengeId,
      email: 'lock@example.in',
      purpose: 'login',
      otp: created.otp,
      now: t0 + 3000,
    });
    assert.equal(afterLock.ok, false);
  });

  it('enforces resend cooldown and rotates OTP on resend', () => {
    const manager = createTestManager({ resendCooldownMs: 30_000 });
    const t0 = 1_700_000_000_000;

    const created = manager.createChallenge({
      email: 'resend@example.in',
      purpose: 'signup',
      payload: {
        kind: 'signup',
        name: 'Resend User',
        email: 'resend@example.in',
        password: 'Password@123',
      },
      now: t0,
    });
    assert.equal(created.ok, true);
    if (!created.ok) return;

    const tooSoon = manager.prepareResend({
      challengeId: created.challengeId,
      email: 'resend@example.in',
      purpose: 'signup',
      now: t0 + 10_000,
    });
    assert.equal(tooSoon.ok, false);
    if (!tooSoon.ok) {
      assert.equal(tooSoon.code, 'COOLDOWN_ACTIVE');
      assert.equal(tooSoon.retryAfterSeconds, 20);
    }

    const resent = manager.prepareResend({
      challengeId: created.challengeId,
      email: 'resend@example.in',
      purpose: 'signup',
      now: t0 + 31_000,
    });
    assert.equal(resent.ok, true);
    if (!resent.ok) return;

    assert.match(resent.otp, /^\d{6}$/);
    const verifyNew = manager.verifyChallenge({
      challengeId: created.challengeId,
      email: 'resend@example.in',
      purpose: 'signup',
      otp: resent.otp,
      now: t0 + 35_000,
    });
    assert.equal(verifyNew.ok, true);
  });

  it('enforces per-email and per-IP request rate limits', () => {
    const manager = createTestManager({ maxRequestsPerWindow: 2 });
    const t0 = 1_700_000_000_000;
    const payload = {
      kind: 'signup' as const,
      name: 'Rate User',
      email: 'rate@example.in',
      password: 'Password@123',
    };

    const r1 = manager.createChallenge({ email: 'rate@example.in', purpose: 'signup', payload, clientIp: '10.0.0.1', now: t0 });
    const r2 = manager.createChallenge({ email: 'rate@example.in', purpose: 'signup', payload, clientIp: '10.0.0.1', now: t0 + 1000 });
    const r3 = manager.createChallenge({ email: 'rate@example.in', purpose: 'signup', payload, clientIp: '10.0.0.1', now: t0 + 2000 });

    assert.equal(r1.ok, true);
    assert.equal(r2.ok, true);
    assert.equal(r3.ok, false);
    if (!r3.ok) {
      assert.equal(r3.code, 'RATE_LIMITED');
      assert.ok(r3.retryAfterSeconds > 0);
    }
  });
});
