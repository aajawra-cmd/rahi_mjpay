import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getVerifiedSessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getVerifiedSessionUser();
    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });
    }

    const submissions = await prisma.kycDocument.findMany({
      orderBy: { updatedAt: 'desc' },
      include: {
        user: {
          select: { id: true, userCode: true, fullName: true, phone: true, email: true, role: true },
        },
      },
    });

    return NextResponse.json({ submissions });
  } catch (err) {
    console.error('Admin KYC fetch error:', err);
    return NextResponse.json({ error: 'Failed to load KYC queue' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });
    }

    const { kycId, action, rejectionReason } = await req.json();
    if (!kycId || !['VERIFIED', 'REJECTED'].includes(action)) {
      return NextResponse.json({ error: 'Invalid KYC action' }, { status: 400 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const doc = await tx.kycDocument.update({
        where: { id: kycId },
        data: {
          status: action,
          rejectionReason: action === 'REJECTED' ? rejectionReason || 'Documents unclear or mismatch' : null,
        },
      });

      await tx.user.update({
        where: { id: doc.userId },
        data: { kycStatus: action },
      });

      return doc;
    });

    return NextResponse.json({ success: true, kyc: updated });
  } catch (err) {
    console.error('Admin KYC update error:', err);
    return NextResponse.json({ error: 'Failed to update KYC status' }, { status: 500 });
  }
}