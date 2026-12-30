import { NextResponse } from 'next/server';
import { Role, ServiceCategory } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getVerifiedSessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

const DEFAULT_SEED_OPERATORS: Array<{
  code: string;
  name: string;
  category: ServiceCategory;
  uiCategory: 'MOBILE' | 'DTH' | 'BBPS' | 'FASTAG' | 'CC';
  provider: 'PAYSPRINT' | 'CYRUS' | 'INSTANTPAY';
  providerOpCode: string;
  retComm: number;
  distComm: number;
  mdComm: number;
}> = [
  { code: 'JIO_PRE', name: 'Jio Prepaid', category: 'MOBILE_PREPAID', uiCategory: 'MOBILE', provider: 'PAYSPRINT', providerOpCode: 'JIO', retComm: 2.0, distComm: 0.4, mdComm: 0.2 },
  { code: 'AIRTEL_PRE', name: 'Airtel Prepaid', category: 'MOBILE_PREPAID', uiCategory: 'MOBILE', provider: 'PAYSPRINT', providerOpCode: 'AIRTEL', retComm: 1.8, distComm: 0.35, mdComm: 0.15 },
  { code: 'TATAPLAY_DTH', name: 'Tata Play DTH', category: 'DTH', uiCategory: 'DTH', provider: 'CYRUS', providerOpCode: 'TPDTH', retComm: 2.5, distComm: 0.5, mdComm: 0.2 },
  { code: 'TORRENT_ELEC', name: 'Torrent Power', category: 'ELECTRICITY', uiCategory: 'BBPS', provider: 'PAYSPRINT', providerOpCode: 'TORRENT', retComm: 0.5, distComm: 0.15, mdComm: 0.1 },
  { code: 'NHAI_FASTAG', name: 'NHAI FASTag', category: 'FASTAG', uiCategory: 'FASTAG', provider: 'INSTANTPAY', providerOpCode: 'NHAI', retComm: 0.4, distComm: 0.1, mdComm: 0.05 },
  { code: 'HDFC_CC', name: 'HDFC Credit Card', category: 'CREDIT_CARD', uiCategory: 'CC', provider: 'PAYSPRINT', providerOpCode: 'HDFCCC', retComm: 0.3, distComm: 0.1, mdComm: 0.05 },
];

function mapCategoryToUi(cat: ServiceCategory): 'MOBILE' | 'DTH' | 'BBPS' | 'FASTAG' | 'CC' {
  if (cat === 'MOBILE_PREPAID' || cat === 'MOBILE_POSTPAID') return 'MOBILE';
  if (cat === 'DTH') return 'DTH';
  if (cat === 'FASTAG') return 'FASTAG';
  if (cat === 'CREDIT_CARD') return 'CC';
  return 'BBPS';
}

async function ensureDefaultSlabAndOperators() {
  let slab = await prisma.commissionSlab.findFirst({ where: { isDefault: true } });
  if (!slab) {
    slab = await prisma.commissionSlab.upsert({
      where: { name: 'Default B2B Slab' },
      update: { isDefault: true },
      create: { name: 'Default B2B Slab', isDefault: true },
    });
  }

  for (const item of DEFAULT_SEED_OPERATORS) {
    const op = await prisma.operator.upsert({
      where: { code: item.code },
      update: {},
      create: {
        name: item.name,
        code: item.code,
        category: item.category,
        activeProvider: item.provider,
        providerOpCode: item.providerOpCode,
        isActive: true,
      },
    });

    const roleDefaults: Array<{ role: Role; comm: number }> = [
      { role: 'RETAILER', comm: item.retComm },
      { role: 'DISTRIBUTOR', comm: item.distComm },
      { role: 'MASTER_DISTRIBUTOR', comm: item.mdComm },
    ];

    for (const r of roleDefaults) {
      await prisma.slabRule.upsert({
        where: {
          slabId_operatorId_role: {
            slabId: slab.id,
            operatorId: op.id,
            role: r.role,
          },
        },
        update: {},
        create: {
          slabId: slab.id,
          operatorId: op.id,
          role: r.role,
          isPercentage: true,
          commission: r.comm,
          surcharge: 0,
          tdsPercent: 5,
        },
      });
    }
  }

  return slab;
}

// GET: Load all live operators, providers, and 3-tier commission slabs
export async function GET() {
  try {
    const session = await getVerifiedSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const slab = await ensureDefaultSlabAndOperators();

    const operators = await prisma.operator.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
      include: {
        slabRules: {
          where: { slabId: slab.id },
        },
      },
    });

    const formatted = operators.map((op) => {
      const retRule = op.slabRules.find((r) => r.role === 'RETAILER');
      const distRule = op.slabRules.find((r) => r.role === 'DISTRIBUTOR');
      const mdRule = op.slabRules.find((r) => r.role === 'MASTER_DISTRIBUTOR');

      return {
        id: op.id,
        code: op.code,
        name: op.name,
        category: mapCategoryToUi(op.category),
        provider: (['PAYSPRINT', 'CYRUS', 'INSTANTPAY'].includes(op.activeProvider)
          ? op.activeProvider
          : 'PAYSPRINT') as 'PAYSPRINT' | 'CYRUS' | 'INSTANTPAY',
        retComm: Number(retRule?.commission ?? 0),
        distComm: Number(distRule?.commission ?? 0),
        mdComm: Number(mdRule?.commission ?? 0),
        active: op.isActive,
      };
    });

    return NextResponse.json({ slabId: slab.id, slabName: slab.name, operators: formatted });
  } catch (err) {
    console.error('Fetch slabs error:', err);
    return NextResponse.json({ error: 'Failed to load commission slabs' }, { status: 500 });
  }
}

// PATCH: Super Admin saves Provider + Retailer / Distributor / MD commission % atomically
export async function PATCH(req: Request) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });
    }

    const { operatorCode, activeProvider, retComm, distComm, mdComm } = await req.json();
    if (!operatorCode) {
      return NextResponse.json({ error: 'Operator code is required' }, { status: 400 });
    }

    const rPct = Number(retComm);
    const dPct = Number(distComm);
    const mPct = Number(mdComm);

    if (
      [rPct, dPct, mPct].some((v) => !Number.isFinite(v) || v < 0 || v > 10)
    ) {
      return NextResponse.json(
        { error: 'Commission percentages must be between 0% and 10%' },
        { status: 400 }
      );
    }

    const validProviders = ['PAYSPRINT', 'CYRUS', 'INSTANTPAY'];
    if (activeProvider && !validProviders.includes(activeProvider)) {
      return NextResponse.json({ error: 'Invalid API provider' }, { status: 400 });
    }

    const slab = await ensureDefaultSlabAndOperators();

    const updated = await prisma.$transaction(async (tx) => {
      const op = await tx.operator.update({
        where: { code: String(operatorCode) },
        data: activeProvider ? { activeProvider: String(activeProvider) } : {},
      });

      const updates: Array<{ role: Role; comm: number }> = [
        { role: 'RETAILER', comm: rPct },
        { role: 'DISTRIBUTOR', comm: dPct },
        { role: 'MASTER_DISTRIBUTOR', comm: mPct },
      ];

      for (const u of updates) {
        await tx.slabRule.upsert({
          where: {
            slabId_operatorId_role: {
              slabId: slab.id,
              operatorId: op.id,
              role: u.role,
            },
          },
          update: {
            isPercentage: true,
            commission: u.comm,
          },
          create: {
            slabId: slab.id,
            operatorId: op.id,
            role: u.role,
            isPercentage: true,
            commission: u.comm,
            surcharge: 0,
            tdsPercent: 5,
          },
        });
      }

      return op;
    });

    return NextResponse.json({ success: true, operator: updated });
  } catch (err) {
    console.error('Update slab error:', err);
    return NextResponse.json({ error: 'Failed to save commission slab' }, { status: 500 });
  }
}