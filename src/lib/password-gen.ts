import crypto from 'crypto';

export function generateTempPassword(length = 12): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const special = '@#$%&*!';
  const all = upper + lower + digits + special;

  // Guarantee at least 1 character from each security category
  const chars = [
    upper[crypto.randomInt(upper.length)],
    lower[crypto.randomInt(lower.length)],
    digits[crypto.randomInt(digits.length)],
    special[crypto.randomInt(special.length)],
  ];

  for (let i = chars.length; i < length; i++) {
    chars.push(all[crypto.randomInt(all.length)]);
  }

  // Fisher-Yates shuffle using crypto.randomInt
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join('');
}

export function generateTempTpin(): string {
  return String(crypto.randomInt(1000, 10000));
}

export function getThreeDayExpiry(): Date {
  return new Date(Date.now() + 3 * 24 * 60 * 60 * 1000); // Exact 72 hours
}

export async function sendCredentialsEmail(params: {
  toEmail: string;
  fullName: string;
  userCode: string;
  tempPassword?: string;
  tempTpin?: string;
  isReset?: boolean;
}) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    console.log('[DEV CREDENTIALS MAIL]', params);
    return false;
  }

  const isTpinOnly = Boolean(params.tempTpin && !params.tempPassword);
  const subject = !params.isReset
    ? `Welcome to MJ Pay — Your Login Credentials (${params.userCode})`
    : isTpinOnly
    ? `MJ Pay — Temporary 4-Digit T-PIN Reset (${params.userCode})`
    : `MJ Pay — Password & T-PIN Reset (${params.userCode})`;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
      <h2 style="color: #0284c7; margin-top: 0;">MJ Pay Security Credentials</h2>
      <p>Hello <strong>${params.fullName}</strong>,</p>
      <p>${
        !params.isReset
          ? 'Your MJ Pay B2B Partner account has been created successfully.'
          : isTpinOnly
          ? 'Your upline partner has reset your 4-digit transaction T-PIN.'
          : 'Your upline partner has reset your MJ Pay credentials and unlocked your account.'
      }</p>
      <div style="background: #f8fafc; padding: 14px; border-radius: 8px; border: 1px solid #cbd5e1; margin: 16px 0;">
        <p style="margin: 4px 0;"><strong>Agent ID:</strong> ${params.userCode}</p>
        <p style="margin: 4px 0;"><strong>Login Email:</strong> ${params.toEmail}</p>
        ${
          params.tempPassword
            ? `<p style="margin: 4px 0;"><strong>Temporary Password:</strong> <code style="font-size: 15px; background: #e0f2fe; padding: 2px 6px; border-radius: 4px;">${params.tempPassword}</code></p>`
            : ''
        }
        ${
          params.tempTpin
            ? `<p style="margin: 4px 0;"><strong>Temporary 4-Digit T-PIN:</strong> <code style="font-size: 15px; background: #fef3c7; padding: 2px 6px; border-radius: 4px; font-weight: bold;">${params.tempTpin}</code></p>`
            : ''
        }
      </div>
      <p style="color: #dc2626; font-weight: bold;">
        ${
          isTpinOnly
            ? 'IMPORTANT: Please login to MJ Pay -> Profile Menu -> Change T-PIN and set your own private 4-digit T-PIN immediately.'
            : 'IMPORTANT: You must change this temporary password (and update your T-PIN) within 3 days (72 hours), otherwise your account will automatically lock and require an upline reset.'
        }
      </p>
      <p style="font-size: 12px; color: #64748b;">— MJ Pay Security Team</p>
    </div>
  `;

  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify({
        sender: {
          name: process.env.BREVO_SENDER_NAME || 'MJ Pay Security',
          email: process.env.BREVO_SENDER_EMAIL || 'support@mjpay.store',
        },
        to: [{ email: params.toEmail, name: params.fullName }],
        subject,
        htmlContent,
      }),
    });
    return res.ok;
  } catch (err) {
    console.error('Brevo credentials email failed:', err);
    return false;
  }
}