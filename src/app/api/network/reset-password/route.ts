import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { getVerifiedSessionUser } from '@/lib/session';
import {
  generateTempPassword,
  generateTempTpin,
  getThreeDayExpiry,
  sendCredentialsEmail,
} from '@/lib/password-gen';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session || session.role === 'RETAILER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { targetUserId, resetType = 'BOTH' } = await req.json();
    if (!targetUserId) {
      return NextResponse.json({ error: 'Target partner ID required' }, { status: 400 });
    }

    const target = await prisma.user.findUnique({
      where: { id: targetUserId },
      select: { id: true, userCode: true, fullName: true, email: true, role: true, parentId: true },
    });

    if (!target) {
      return NextResponse.json({ error: 'Partner not found' }, { status: 404 });
    }

    // Strict Hierarchy Enforcement
    const isAllowed =
      session.role === 'SUPER_ADMIN' ||
      (session.role === 'MASTER_DISTRIBUTOR' &&
        target.role === 'DISTRIBUTOR' &&
        target.parentId === session.userId) ||
      (session.role === 'DISTRIBUTOR' &&
        target.role === 'RETAILER' &&
        target.parentId === session.userId);

    if (!isAllowed) {
      return NextResponse.json(
        { error: 'You are only authorized to reset credentials for your direct downline.' },
        { status: 403 }
      );
    }

    const updateData: Record<string, any> = {};
    let newTempPassword: string | undefined;
    let newTempTpin: string | undefined;

    if (resetType === 'PASSWORD' || resetType === 'BOTH') {
      newTempPassword = generateTempPassword(12);
      updateData.passwordHash = await bcrypt.hash(newTempPassword, 12);
      updateData.isLocked = false;
      updateData.lockReason = null;
      updateData.mustChangePassword = true;
      updateData.passwordExpiresAt = getThreeDayExpiry();
    }

    if (resetType === 'TPIN' || resetType === 'BOTH') {
      newTempTpin = generateTempTpin();
      updateData.tpinHash = await bcrypt.hash(newTempTpin, 10);
    }

    await prisma.user.update({
      where: { id: target.id },
      data: updateData,
    });

    await sendCredentialsEmail({
      toEmail: target.email,
      fullName: target.fullName,
      userCode: target.userCode,
      tempPassword: newTempPassword,
      tempTpin: newTempTpin,
      isReset: true,
    });

    const msg =
      resetType === 'TPIN'
        ? `New unique 4-digit T-PIN emailed to ${target.email}`
        : `Account unlocked! New temporary Password & T-PIN emailed to ${target.email} (valid 3 days).`;

    return NextResponse.json({ success: true, message: msg });
  } catch (err) {
    console.error('Reset partner credentials error:', err);
    return NextResponse.json({ error: 'Failed to reset credentials' }, { status: 500 });
  }
}