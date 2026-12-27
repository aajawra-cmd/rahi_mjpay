import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import { prisma } from '@/lib/prisma';

export interface SessionPayload {
  userId: string;
  userCode: string;
  role: 'SUPER_ADMIN' | 'MASTER_DISTRIBUTOR' | 'DISTRIBUTOR' | 'RETAILER';
  sid?: string;
}

// Existing synchronous helper (taki purani files break na hon)
export function getSessionUser(): SessionPayload | null {
  const token = cookies().get('mjpay_session')?.value;
  if (!token) return null;

  try {
    const secret = process.env.JWT_SECRET || 'fallback_secret_change_me';
    return jwt.verify(token, secret) as SessionPayload;
  } catch {
    return null;
  }
}

// Strict Single-Device DB-verified helper
export async function getVerifiedSessionUser(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('mjpay_session')?.value;
  if (!token) return null;

  try {
    const secret = process.env.JWT_SECRET || 'fallback_secret_change_me';
    const decoded = jwt.verify(token, secret) as SessionPayload;

    if (!decoded?.userId || !decoded?.sid) {
      return null;
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        userCode: true,
        role: true,
        isActive: true,
        isLocked: true,
        activeSessionId: true,
      },
    });

    if (
      !user ||
      !user.isActive ||
      user.isLocked ||
      !user.activeSessionId ||
      user.activeSessionId !== decoded.sid
    ) {
      return null;
    }

    return {
      userId: user.id,
      userCode: user.userCode,
      role: user.role as SessionPayload['role'],
      sid: decoded.sid,
    };
  } catch {
    return null;
  }
}