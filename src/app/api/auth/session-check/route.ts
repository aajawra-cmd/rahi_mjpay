import { NextResponse } from 'next/server';
import { getVerifiedSessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getVerifiedSessionUser();

  if (!session) {
    const res = NextResponse.json(
      { active: false, reason: 'session_replaced' },
      { status: 401 }
    );
    res.cookies.set('mjpay_session', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    });
    return res;
  }

  return NextResponse.json({ active: true });
}