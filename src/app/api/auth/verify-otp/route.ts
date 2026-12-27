import crypto from 'node:crypto';
import { sendTelegramAlert } from '@/lib/alerts';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const { otpToken, otp } = await req.json();

    const decoded = jwt.verify(otpToken, process.env.JWT_SECRET!) as {
      userId: string;
      otpHash: string;
      purpose: string;
    };

    if (decoded.purpose !== 'LOGIN_OTP') {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const isOtpValid = await bcrypt.compare(String(otp), decoded.otpHash);
    if (!isOtpValid) {
      return NextResponse.json({ error: 'Invalid or expired OTP' }, { status: 401 });
    }

    const user = await prisma.user.findUniqueOrThrow({
      where: { id: decoded.userId },
      select: {
        id: true,
        userCode: true,
        fullName: true,
        role: true,
        email: true,
        isActive: true,
        isLocked: true,
        activeSessionId: true,
      },
    });

    if (!user.isActive || user.isLocked) {
      return NextResponse.json({ error: 'Account is inactive or locked' }, { status: 403 });
    }

    // --- STEP 2: Single-Device Session Lock ---
    const sessionId = crypto.randomUUID();
    const clientIp =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const hadActiveSession = Boolean(user.activeSessionId);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        activeSessionId: sessionId,
        lastLoginAt: new Date(),
        lastLoginIp: clientIp,
      },
    });

    if (user.role === 'SUPER_ADMIN' && hadActiveSession) {
      await sendTelegramAlert(
        `🔐 <b>Super Admin New Device Login</b>\nUser: ${user.userCode}\nIP: ${clientIp}\nPrevious session has been terminated automatically.\nTime: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`
      ).catch(() => {});
    }

    const sessionToken = jwt.sign(
      {
        userId: user.id,
        role: user.role,
        userCode: user.userCode,
        sid: sessionId,
      },
      process.env.JWT_SECRET!,
      { expiresIn: '12h' }
    );
    // --- END STEP 2 ---

    const safeUser = {
      id: user.id,
      userCode: user.userCode,
      fullName: user.fullName,
      role: user.role,
      email: user.email,
    };

    const res = NextResponse.json({ success: true, user: safeUser });
    res.cookies.set('mjpay_session', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 12,
    });

    return res;
  } catch {
    return NextResponse.json({ error: 'OTP expired or invalid' }, { status: 401 });
  }
}