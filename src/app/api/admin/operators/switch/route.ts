import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PATCH(req: Request) {
  const { operatorId, activeProvider, providerOpCode, isActive } = await req.json();

  const updated = await prisma.operator.update({
    where: { id: operatorId },
    data: { activeProvider, providerOpCode, isActive },
  });

  return NextResponse.json({ success: true, operator: updated });
}
