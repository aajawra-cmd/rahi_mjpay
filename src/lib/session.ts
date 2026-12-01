import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

export interface SessionPayload {
  userId: string;
  userCode: string;
  role: 'SUPER_ADMIN' | 'MASTER_DISTRIBUTOR' | 'DISTRIBUTOR' | 'RETAILER';
}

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