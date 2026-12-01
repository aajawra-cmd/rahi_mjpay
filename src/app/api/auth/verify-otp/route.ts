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
      select: { id: true, userCode: true, fullName: true, role: true, email: true },
    });

    const sessionToken = jwt.sign(
      { userId: user.id, role: user.role, userCode: user.userCode },
      process.env.JWT_SECRET!,
      { expiresIn: '12h' }
    );

    const res = NextResponse.json({ success: true, user });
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
