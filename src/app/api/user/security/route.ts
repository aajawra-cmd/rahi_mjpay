import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { getVerifiedSessionUser } from '@/lib/session';

export async function PATCH(req: Request) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { type, currentValue, newValue } = await req.json();

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { id: true, passwordHash: true, tpinHash: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (type === 'PASSWORD') {
      if (!newValue || newValue.length < 12) {
        return NextResponse.json({ error: 'Password must be at least 12 characters' }, { status: 400 });
      }
      const valid = await bcrypt.compare(String(currentValue || ''), user.passwordHash);
      if (!valid) {
        return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 });
      }
      const newHash = await bcrypt.hash(newValue, 12);
      await prisma.user.update({
        where: { id: user.id },
        data: {
          passwordHash: newHash,
          mustChangePassword: false,
          passwordExpiresAt: null,
          isLocked: false,
          lockReason: null,
        },
      });
      return NextResponse.json({ success: true, message: 'Password updated successfully' });
    }

    if (type === 'TPIN') {
      if (!/^\d{4}$/.test(String(newValue || ''))) {
        return NextResponse.json({ error: 'T-PIN must be exactly 4 digits' }, { status: 400 });
      }
      if (user.tpinHash) {
        const valid = await bcrypt.compare(String(currentValue || ''), user.tpinHash);
        if (!valid) {
          return NextResponse.json({ error: 'Current T-PIN is incorrect' }, { status: 400 });
        }
      }
      const newHash = await bcrypt.hash(String(newValue), 10);
      await prisma.user.update({
        where: { id: user.id },
        data: { tpinHash: newHash },
      });
      return NextResponse.json({ success: true, message: 'T-PIN updated successfully' });
    }

    return NextResponse.json({ error: 'Invalid update type' }, { status: 400 });
  } catch (err) {
    console.error('Security update error:', err);
    return NextResponse.json({ error: 'Failed to update security settings' }, { status: 500 });
  }
}