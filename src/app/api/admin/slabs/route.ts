import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(req: Request) {
  const { slabId, operatorId, role, isPercentage, commission, surcharge, tdsPercent } = await req.json();

  const rule = await prisma.slabRule.upsert({
    where: { slabId_operatorId_role: { slabId, operatorId, role } },
    update: { isPercentage, commission, surcharge, tdsPercent },
    create: { slabId, operatorId, role, isPercentage, commission, surcharge, tdsPercent },
  });

  return NextResponse.json({ success: true, rule });
}
