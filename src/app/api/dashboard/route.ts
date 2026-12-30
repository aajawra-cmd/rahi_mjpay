export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getVerifiedSessionUser } from '@/lib/session';

export async function GET() {
  try {
    const session = await getVerifiedSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        userCode: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        kycStatus: true,
        wallet: true,
        mustChangePassword: true,
        passwordExpiresAt: true,
        transactions: {
          take: 15,
          orderBy: { createdAt: 'desc' },
          include: { operator: true },
        },
        ledgers: {
          take: 20,
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const operators = await prisma.operator.findMany({
      include: { slabRules: true },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({ user, operators });
  } catch (err) {
    console.error('Dashboard API error:', err);
    return NextResponse.json({ error: 'Failed to load dashboard data' }, { status: 500 });
  }
}