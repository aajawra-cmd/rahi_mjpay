import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect Admin API routes with JWT + SUPER_ADMIN role check
  if (pathname.startsWith('/api/admin')) {
    const token = request.cookies.get('mjpay_session')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized: Login required' }, { status: 401 });
    }

    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback_dev_secret');
      const { payload } = await jwtVerify(token, secret);
      if (payload.role !== 'SUPER_ADMIN') {
        return NextResponse.json({ error: 'Forbidden: Super Admin only' }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: 'Invalid or expired session' }, { status: 401 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/api/admin/:path*'],
};
