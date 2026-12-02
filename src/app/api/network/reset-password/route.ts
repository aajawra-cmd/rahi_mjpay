import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/session';
import {
  generateTempPassword,
  getThreeDayExpiry,
  sendCredentialsEmail,
} from '@/lib/password-gen';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const session = getSessionUser();
    if (!session || session.role === 'RETAILER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { targetUserId } = await req.json();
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
        { error: 'You are only authorized to reset passwords for your direct downline.' },
        { status: 403 }
      );
    }

    const newTempPassword = generateTempPassword(12);
    const passwordHash = await bcrypt.hash(newTempPassword, 12);
    const passwordExpiresAt = getThreeDayExpiry();

    await prisma.user.update({
      where: { id: target.id },
      data: {
        passwordHash,
        isLocked: false,
        lockReason: null,
        mustChangePassword: true,
        passwordExpiresAt,
      },
    });

    await sendCredentialsEmail({
      toEmail: target.email,
      fullName: target.fullName,
      userCode: target.userCode,
      tempPassword: newTempPassword,
      isReset: true,
    });

    return NextResponse.json({
      success: true,
      message: `Account unlocked! New unique temporary password emailed to ${target.email} (valid for 3 days).`,
    });
  } catch (err) {
    console.error('Reset partner password error:', err);
    return NextResponse.json({ error: 'Failed to reset partner password' }, { status: 500 });
  }
}