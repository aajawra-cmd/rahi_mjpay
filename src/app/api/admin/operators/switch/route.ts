import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getVerifiedSessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function PATCH(req: Request) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });
    }

    const { operatorCode, activeProvider } = await req.json();
    if (!operatorCode || !['PAYSPRINT', 'CYRUS', 'INSTANTPAY'].includes(activeProvider)) {
      return NextResponse.json({ error: 'Invalid operator or provider' }, { status: 400 });
    }

    const updated = await prisma.operator.update({
      where: { code: operatorCode },
      data: { activeProvider },
    });

    return NextResponse.json({ success: true, operator: updated });
  } catch (err) {
    console.error('Provider switch error:', err);
    return NextResponse.json({ error: 'Failed to switch provider' }, { status: 500 });
  }
}