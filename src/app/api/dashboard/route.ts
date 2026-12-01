import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const user = await prisma.user.findUnique({
      where: { userCode: 'ADM001' },
      include: {
        wallet: true,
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

    const operators = await prisma.operator.findMany({
      include: { slabRules: true },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({ user, operators });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to load dashboard data' }, { status: 500 });
  }
}