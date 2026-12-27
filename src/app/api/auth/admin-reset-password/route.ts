import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '@/lib/prisma';
import { sendTelegramAlert } from '@/lib/alerts';

interface ResetTokenPayload {
  userId: string;
  otpHash: string;
  pwdFp: string;
  purpose: string;
}

function isValidSecret(input: string, expected: string): boolean {
  const a = Buffer.from(input, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const resetToken = String(body.resetToken || '');
    const otp = String(body.otp || '').trim();
    const newPassword = String(body.newPassword || '');
    const adminSecret =
      req.headers.get('x-admin-portal-secret') || String(body.adminSecret || '');
    const expectedAdminSecret = (process.env.ADMIN_LOGIN_SECRET || '').trim();

    if (!expectedAdminSecret || !isValidSecret(adminSecret, expectedAdminSecret)) {
      return NextResponse.json({ error: 'Unauthorized access' }, { status: 403 });
    }

    if (!resetToken || !/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { error: 'Valid 6-digit OTP is required' },
        { status: 400 }
      );
    }

    if (newPassword.length < 12) {
      return NextResponse.json(
        { error: 'New password must be at least 12 characters long' },
        { status: 400 }
      );
    }

    let decoded: ResetTokenPayload;
    try {
      decoded = jwt.verify(resetToken, process.env.JWT_SECRET!) as ResetTokenPayload;
    } catch {
      return NextResponse.json(
        { error: 'Reset OTP has expired. Please request a new OTP.' },
        { status: 401 }
      );
    }

    if (decoded.purpose !== 'ADMIN_PASSWORD_RESET' || !decoded.userId) {
      return NextResponse.json({ error: 'Invalid reset token' }, { status: 401 });
    }

    const user = await prisma.user.findFirst({
      where: {
        id: decoded.userId,
        role: 'SUPER_ADMIN',
        isActive: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'Super Admin account not found' }, { status: 404 });
    }

    // Ensure token was not already consumed by a previous password change
    const currentPwdFp = crypto
      .createHash('sha256')
      .update(user.passwordHash)
      .digest('hex')
      .slice(0, 16);

    if (currentPwdFp !== decoded.pwdFp) {
      return NextResponse.json(
        { error: 'This reset session has already been used. Please request a new OTP.' },
        { status: 401 }
      );
    }

    const isOtpValid = await bcrypt.compare(otp, decoded.otpHash);
    if (!isOtpValid) {
      await sendTelegramAlert(
        `⚠️ <b>Invalid Super Admin Reset OTP Attempt</b>\nUser: ${user.userCode} (${user.email})\nTime: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`
      );
      return NextResponse.json({ error: 'Incorrect OTP. Please try again.' }, { status: 401 });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        isLocked: false,
        lockReason: null,
        mustChangePassword: false,
        passwordExpiresAt: null,
      },
    });

    await sendTelegramAlert(
      `✅ <b>Super Admin Password Reset Successful</b>\nUser: ${user.userCode} (${user.email})\nTime: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`
    );

    return NextResponse.json({
      success: true,
      message: 'Super Admin password updated successfully! Please sign in with your new password.',
    });
  } catch (err) {
    console.error('Admin reset password error:', err);
    return NextResponse.json(
      { error: 'Password reset failed. Please try again.' },
      { status: 500 }
    );
  }
}