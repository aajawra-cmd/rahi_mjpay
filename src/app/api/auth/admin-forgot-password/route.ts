import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '@/lib/prisma';
import { sendBrevoOtpEmail } from '@/lib/brevo';
import { sendTelegramAlert } from '@/lib/alerts';

function isValidSecret(input: string, expected: string): boolean {
  const a = Buffer.from(input, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const identifier = String(body.identifier || '').trim();
    const adminSecret =
      req.headers.get('x-admin-portal-secret') || String(body.adminSecret || '');
    const expectedAdminSecret = (process.env.ADMIN_LOGIN_SECRET || '').trim();

    if (!expectedAdminSecret || !isValidSecret(adminSecret, expectedAdminSecret)) {
      return NextResponse.json({ error: 'Unauthorized access' }, { status: 403 });
    }

    if (!identifier) {
      return NextResponse.json(
        { error: 'Please enter your Super Admin ID or registered email' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        role: 'SUPER_ADMIN',
        isActive: true,
        OR: [{ email: identifier }, { userCode: identifier }],
      },
    });

    if (!user) {
      await sendTelegramAlert(
        `🚨 <b>Unknown Super Admin Reset Attempt</b>\nInput: ${identifier}\nTime: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`
      );
      return NextResponse.json(
        { error: 'No active Super Admin account found with this ID or email' },
        { status: 404 }
      );
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(otp, 10);

    // Fingerprint of current password hash so this token becomes invalid immediately after reset
    const pwdFp = crypto
      .createHash('sha256')
      .update(user.passwordHash)
      .digest('hex')
      .slice(0, 16);

    const resetToken = jwt.sign(
      {
        userId: user.id,
        otpHash,
        pwdFp,
        purpose: 'ADMIN_PASSWORD_RESET',
      },
      process.env.JWT_SECRET!,
      { expiresIn: '5m' }
    );

    if (process.env.BREVO_API_KEY && !process.env.BREVO_API_KEY.includes('xxxx')) {
      await sendBrevoOtpEmail(user.email, user.fullName, otp);
    } else {
      console.log(`[DEV MODE] Super Admin Reset OTP for ${user.email}: ${otp}`);
    }

    await sendTelegramAlert(
      `🔐 <b>Super Admin Password Reset OTP Requested</b>\nUser: ${user.userCode} (${user.email})\nTime: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`
    );

    const maskedEmail = user.email.replace(/(.{2}).+(@.+)/, '$1***$2');

    return NextResponse.json({
      success: true,
      message: `6-digit reset OTP sent to ${maskedEmail} (valid for 5 minutes).`,
      resetToken,
    });
  } catch (err) {
    console.error('Admin forgot password error:', err);
    return NextResponse.json(
      { error: 'Failed to send reset OTP. Please try again.' },
      { status: 500 }
    );
  }
}