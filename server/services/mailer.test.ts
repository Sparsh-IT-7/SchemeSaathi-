import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildOtpEmailHtml, buildOtpEmailText, escapeHtml, getSmtpConfig } from './mailer.ts';

describe('Gmail SMTP Mailer & SchemeSaathi OTP Template', () => {
  it('escapes untrusted HTML characters safely', () => {
    const escaped = escapeHtml(`<script>alert("xss")</script> & 'test'`);
    assert.equal(escaped.includes('<script>'), false);
    assert.equal(escaped.includes('&lt;script&gt;'), true);
    assert.equal(escaped.includes('&amp;'), true);
  });

  it('renders SchemeSaathi branded HTML OTP email without Vaani branding', () => {
    const html = buildOtpEmailHtml({
      recipientName: 'Priya <script>alert(1)</script>',
      otp: '482913',
      purpose: 'signup',
      expiresMinutes: 5,
    });

    assert.match(html, /SchemeSaathi/);
    assert.equal(/vaani/i.test(html), false);
    assert.equal(html.includes('<script>'), false);
    assert.match(html, /482913/);
    assert.match(html, /5 minutes/i);
    assert.match(html, /Security Warning/i);
  });

  it('renders login plain-text OTP email accurately', () => {
    const text = buildOtpEmailText({
      recipientName: 'Ramesh Patil',
      otp: '905124',
      purpose: 'login',
      expiresMinutes: 5,
    });

    assert.match(text, /SchemeSaathi/);
    assert.match(text, /Hello Ramesh Patil/);
    assert.match(text, /905124/);
    assert.match(text, /5 minutes/i);
    assert.equal(/vaani/i.test(text), false);
  });

  it('reads Gmail SSL port 465 defaults when SMTP env vars are provided', () => {
    const prevUser = process.env.GMAIL_USER;
    const prevPass = process.env.GMAIL_APP_PASSWORD;

    try {
      process.env.GMAIL_USER = 'citizen-alerts@example.com';
      process.env.GMAIL_APP_PASSWORD = 'synthetic-test-credential-placeholder';
      const cfg = getSmtpConfig();
      assert.ok(cfg);
      assert.equal(cfg.host, 'smtp.gmail.com');
      assert.equal(cfg.port, 465);
      assert.equal(cfg.secure, true);
      assert.equal(cfg.fromName, 'SchemeSaathi');
    } finally {
      if (prevUser === undefined) delete process.env.GMAIL_USER;
      else process.env.GMAIL_USER = prevUser;
      if (prevPass === undefined) delete process.env.GMAIL_APP_PASSWORD;
      else process.env.GMAIL_APP_PASSWORD = prevPass;
    }
  });
});
