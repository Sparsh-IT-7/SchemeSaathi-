import nodemailer from 'nodemailer';

export type OtpPurpose = 'signup' | 'login';

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  fromName: string;
}

export function getSmtpConfig(): SmtpConfig | null {
  const user = (process.env.GMAIL_USER || process.env.SMTP_USER || '').trim();
  const pass = (process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS || '').trim();
  if (!user || !pass) {
    return null;
  }

  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim() || 'smtp.gmail.com';
  const rawPort = Number(process.env.SMTP_PORT || 465);
  const port = Number.isFinite(rawPort) && rawPort > 0 ? rawPort : 465;
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE.toLowerCase() === 'true' : port === 465;
  const fromName = (process.env.SMTP_FROM_NAME || 'SchemeSaathi').trim() || 'SchemeSaathi';

  return {
    host,
    port,
    secure,
    user,
    pass,
    fromName,
  };
}

export function isSmtpConfigured(): boolean {
  return getSmtpConfig() !== null;
}

export function escapeHtml(input: string): string {
  return String(input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/\//g, '&#x2F;');
}

export interface OtpEmailContentParams {
  recipientName: string;
  otp: string;
  purpose: OtpPurpose;
  expiresMinutes?: number;
}

export function buildOtpEmailHtml({
  recipientName,
  otp,
  purpose,
  expiresMinutes = 5,
}: OtpEmailContentParams): string {
  const safeName = escapeHtml((recipientName || '').trim() || 'Citizen');
  const safeOtp = escapeHtml(otp.trim());
  const actionHeading =
    purpose === 'signup' ? 'Complete Your SchemeSaathi Registration' : 'Sign In Verification Code';
  const actionSummary =
    purpose === 'signup'
      ? 'Use the one-time verification code below to verify your email address and activate your SchemeSaathi citizen account.'
      : 'Use the one-time verification code below to verify your identity and complete your sign-in to SchemeSaathi.';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(actionHeading)} - SchemeSaathi</title>
</head>
<body style="margin:0;padding:0;background-color:#F4F6FA;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#172133;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F4F6FA;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background-color:#FFFFFF;border-radius:12px;overflow:hidden;border:1px solid #D9E2EC;box-shadow:0 4px 16px rgba(16,35,56,0.08);">
          <!-- Header -->
          <tr>
            <td style="background-color:#102338;padding:22px 28px;border-bottom:4px solid #F69432;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td>
                    <div style="font-size:20px;font-weight:800;color:#FFFFFF;letter-spacing:0.2px;">SchemeSaathi</div>
                    <div style="font-size:12px;color:#D6E2F0;margin-top:3px;">Government Scheme Discovery &amp; Citizen Verification</div>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;background-color:rgba(246,148,50,0.18);color:#FDBA74;border:1px solid rgba(246,148,50,0.45);border-radius:6px;padding:4px 10px;font-size:11px;font-weight:700;letter-spacing:0.4px;text-transform:uppercase;">
                      Email OTP
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:28px 28px 20px 28px;">
              <h1 style="margin:0 0 12px 0;font-size:19px;line-height:1.35;font-weight:700;color:#102338;">
                ${escapeHtml(actionHeading)}
              </h1>
              <p style="margin:0 0 14px 0;font-size:14px;line-height:1.6;color:#2D3A4E;">
                Hello <strong>${safeName}</strong>,
              </p>
              <p style="margin:0 0 22px 0;font-size:14px;line-height:1.6;color:#3E4C63;">
                ${escapeHtml(actionSummary)}
              </p>

              <!-- OTP Box -->
              <div style="background-color:#F8FAFD;border:2px dashed #1A3A64;border-radius:10px;padding:20px 16px;text-align:center;margin:0 0 20px 0;">
                <div style="font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#4E5E76;margin-bottom:8px;">
                  Your 6-Digit Verification Code
                </div>
                <div style="font-family:'Courier New',Courier,monospace;font-size:34px;font-weight:800;letter-spacing:8px;color:#102338;line-height:1.2;padding-left:8px;">
                  ${safeOtp}
                </div>
              </div>

              <!-- Expiry Notice -->
              <div style="background-color:#FFF8EE;border-left:4px solid #F69432;padding:12px 14px;border-radius:6px;margin:0 0 18px 0;">
                <p style="margin:0;font-size:13px;line-height:1.5;color:#7C3D0A;">
                  <strong>Expiry Notice:</strong> This verification code expires in <strong>${expiresMinutes} minutes</strong> and can only be used once.
                </p>
              </div>

              <!-- Security Warning -->
              <div style="background-color:#FEF2F2;border:1px solid #FECACA;padding:12px 14px;border-radius:6px;margin:0 0 8px 0;">
                <p style="margin:0;font-size:12px;line-height:1.55;color:#7F1D1D;">
                  <strong>Security Warning:</strong> Never share this OTP with anyone, including anyone claiming to represent SchemeSaathi or a government office. If you did not request this code, ignore this email and change your password immediately.
                </p>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#F8FAFD;padding:16px 28px;border-top:1px solid #E5ECF3;">
              <p style="margin:0;font-size:11px;line-height:1.5;color:#64748B;">
                This is an automated security email sent by <strong>SchemeSaathi</strong>. Please do not reply directly to this message.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildOtpEmailText({
  recipientName,
  otp,
  purpose,
  expiresMinutes = 5,
}: OtpEmailContentParams): string {
  const safeName = (recipientName || '').trim() || 'Citizen';
  const title =
    purpose === 'signup'
      ? 'Complete Your SchemeSaathi Registration'
      : 'SchemeSaathi Sign-In Verification';

  return [
    title,
    '',
    `Hello ${safeName},`,
    '',
    `Your 6-digit SchemeSaathi verification code is: ${otp}`,
    '',
    `This code is valid for ${expiresMinutes} minutes and can only be used once.`,
    '',
    'Security Warning: Never share this code with anyone. If you did not request this verification, please ignore this email.',
    '',
    '- SchemeSaathi Security Team',
  ].join('\n');
}

export async function sendOtpEmail(params: {
  to: string;
  recipientName: string;
  otp: string;
  purpose: OtpPurpose;
  expiresMinutes?: number;
}): Promise<{ ok: true; messageId: string } | { ok: false; code: 'SMTP_NOT_CONFIGURED' | 'EMAIL_DELIVERY_FAILED'; error: string }> {
  const config = getSmtpConfig();
  if (!config) {
    return {
      ok: false,
      code: 'SMTP_NOT_CONFIGURED',
      error:
        'Email verification service is not configured on the server. Add GMAIL_USER and GMAIL_APP_PASSWORD under Settings -> Secrets.',
    };
  }

  const expiresMinutes = params.expiresMinutes ?? 5;
  const subject =
    params.purpose === 'signup'
      ? 'SchemeSaathi Email Verification Code (Valid for 5 Minutes)'
      : 'SchemeSaathi Login Verification OTP (Valid for 5 Minutes)';

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
    tls: {
      minVersion: 'TLSv1.2',
      rejectUnauthorized: true,
    },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });

  try {
    const info = await transporter.sendMail({
      from: `"${config.fromName.replace(/"/g, '')}" <${config.user}>`,
      to: params.to,
      subject,
      text: buildOtpEmailText({
        recipientName: params.recipientName,
        otp: params.otp,
        purpose: params.purpose,
        expiresMinutes,
      }),
      html: buildOtpEmailHtml({
        recipientName: params.recipientName,
        otp: params.otp,
        purpose: params.purpose,
        expiresMinutes,
      }),
    });

    return {
      ok: true,
      messageId: info.messageId || 'sent',
    };
  } catch (err: unknown) {
    const errObj = err as { code?: string; responseCode?: number };
    console.error(
      `[mailer] Failed to send OTP email (purpose=${params.purpose}, code=${errObj?.code || 'UNKNOWN'}, responseCode=${errObj?.responseCode || 'N/A'})`,
    );
    return {
      ok: false,
      code: 'EMAIL_DELIVERY_FAILED',
      error:
        'We could not deliver the verification OTP email via Gmail SMTP. Please verify Gmail SMTP settings and try again.',
    };
  } finally {
    transporter.close();
  }
}
