import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import { prisma } from '@/lib/prisma';

// Apna exact auth cookie name yahan match kar lein (jaise 'token' ya 'mjpay_token')
const AUTH_COOKIE_NAME = 'token';

export async function POST() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
          userId?: string;
          sid?: string;
        };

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
        // Expired/invalid token — cookie clear kar denge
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