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
    const password = String(body.password || '');
    const loginPortal = String(body.loginPortal || 'PARTNER').toUpperCase();
    const adminSecret =
      req.headers.get('x-admin-portal-secret') || String(body.adminSecret || '');
    const expectedAdminSecret = (process.env.ADMIN_LOGIN_SECRET || '').trim();

    if (!identifier || !password) {
      return NextResponse.json({ error: 'ID/Email and password are required' }, { status: 400 });
    }

    // Secret HQ Portal gate check
    if (loginPortal === 'SUPER_ADMIN') {
      if (!expectedAdminSecret || !isValidSecret(adminSecret, expectedAdminSecret)) {
        return NextResponse.json({ error: 'Unauthorized access' }, { status: 403 });
      }
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { userCode: identifier }],
      },
    });

    if (!user || !user.isActive) {
      return NextResponse.json({ error: 'Invalid credentials or inactive account' }, { status: 401 });
    }

    // Strict Role Isolation: Super Admin ONLY on secret HQ URL, Partners ONLY on /login
    if (loginPortal === 'SUPER_ADMIN' && user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Only Super Admin accounts can sign in here' },
        { status: 403 }
      );
    }

    if (loginPortal !== 'SUPER_ADMIN' && user.role === 'SUPER_ADMIN') {
      await sendTelegramAlert(
        `🚨 <b>Blocked Super Admin Login on Public /login</b>\nUser: ${user.userCode} (${user.email})\nTime: ${new Date().toLocaleString('en-IN')}`
      );
      return NextResponse.json({ error: 'Invalid credentials or inactive account' }, { status: 401 });
    }

    // 3-Day Temporary Password Auto-Lock Check
    const isTempExpired =
      user.mustChangePassword &&
      user.passwordExpiresAt &&
      new Date() > new Date(user.passwordExpiresAt);

    if (user.isLocked || isTempExpired) {
      if (isTempExpired && !user.isLocked) {
        await prisma.user.update({
          where: { id: user.id },
          data: {
            isLocked: true,
            lockReason: 'Temporary password not changed within 3 days',
          },
        });
      }

      const uplineContact =
        user.role === 'RETAILER'
          ? 'your Distributor'
          : user.role === 'DISTRIBUTOR'
          ? 'your Master Distributor'
          : 'Super Admin';

      return NextResponse.json(
        {
          error: `Account locked: Temporary password was not changed within 3 days. Please contact ${uplineContact} to reset your password.`,
        },
        { status: 403 }
      );
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      await sendTelegramAlert(
        `⚠️ <b>Failed Login Attempt (${loginPortal})</b>\nUser: ${user.userCode} (${user.email})\nTime: ${new Date().toLocaleString('en-IN')}`
      );
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpHash = await bcrypt.hash(otp, 10);

    const otpToken = jwt.sign(
      { userId: user.id, otpHash, purpose: 'LOGIN_OTP' },
      process.env.JWT_SECRET!,
      { expiresIn: '5m' }
    );

    if (process.env.BREVO_API_KEY && !process.env.BREVO_API_KEY.includes('xxxx')) {
      await sendBrevoOtpEmail(user.email, user.fullName, otp);
    } else {
      console.log(`[DEV MODE] Login OTP for ${user.email}: ${otp}`);
    }

    return NextResponse.json({
      success: true,
      message: `OTP sent to ${user.email.replace(/(.{2}).+(@.+)/, '$1***$2')}`,
      otpToken,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}