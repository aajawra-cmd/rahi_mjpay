import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import { prisma } from '@/lib/prisma';

const AUTH_COOKIE_NAME = 'mjpay_session';

export async function POST() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

    if (token) {
      try {
        const decoded = jwt.verify(
          token,
          process.env.JWT_SECRET || 'fallback_secret_change_me'
        ) as {
          userId?: string;
          sid?: string;
        };

        // Sirf tabhi DB se session clear karega jab current device hi active ho
        if (decoded?.userId && decoded?.sid) {
          await prisma.user.updateMany({
            where: {
              id: decoded.userId,
              activeSessionId: decoded.sid,
            },
            data: {
              activeSessionId: null,
            },
          });
        }
      } catch {
        // Expired/invalid token — niche cookie clear ho jayegi
      }
    }

    const res = NextResponse.json({ success: true });
    res.cookies.set(AUTH_COOKIE_NAME, '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    });
    return res;
  } catch {
    return NextResponse.json({ error: 'Logout failed' }, { status: 500 });
  }
}