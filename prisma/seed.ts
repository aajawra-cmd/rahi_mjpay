import { PrismaClient, Role, ServiceCategory } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding MJ Pay database...');

  const slab = await prisma.commissionSlab.upsert({
    where: { name: 'Standard B2B' },
    update: {},
    create: { name: 'Standard B2B', isDefault: true },
  });

  const passwordHash = await bcrypt.hash('Admin@123456', 12);
  const tpinHash = await bcrypt.hash('1234', 10);

  const admin = await prisma.user.upsert({
    where: { userCode: 'ADM001' },
    update: {},
    create: {
      userCode: 'ADM001',
      fullName: 'Super Admin',
      shopName: 'MJ Pay HQ',
      email: 'admin@mjpay.in',
      phone: '9999999999',
      passwordHash,
      tpinHash,
      role: Role.SUPER_ADMIN,
      kycStatus: 'VERIFIED',
      slabId: slab.id,
      wallet: {
        create: { mainBalance: 100000.0, settlementBalance: 0.0 },
      },
    },
  });

  const operatorsData = [
    { name: 'Jio Prepaid', code: 'JIO_PRE', category: ServiceCategory.MOBILE_PREPAID, activeProvider: 'PAYSPRINT', providerOpCode: '11', ret: 2.0, dist: 0.4, md: 0.2 },
    { name: 'Airtel Prepaid', code: 'AIRTEL_PRE', category: ServiceCategory.MOBILE_PREPAID, activeProvider: 'PAYSPRINT', providerOpCode: '1', ret: 1.8, dist: 0.35, md: 0.15 },
    { name: 'Tata Play DTH', code: 'TATAPLAY_DTH', category: ServiceCategory.DTH, activeProvider: 'CYRUS', providerOpCode: '27', ret: 2.5, dist: 0.5, md: 0.2 },
    { name: 'Torrent Power', code: 'TORRENT_ELEC', category: ServiceCategory.ELECTRICITY, activeProvider: 'PAYSPRINT', providerOpCode: 'TORRENT', ret: 0.5, dist: 0.15, md: 0.1 },
    { name: 'NHAI FASTag', code: 'NHAI_FASTAG', category: ServiceCategory.FASTAG, activeProvider: 'INSTANTPAY', providerOpCode: 'FASTAG', ret: 0.4, dist: 0.1, md: 0.05 },
  ];

  for (const op of operatorsData) {
    const operator = await prisma.operator.upsert({
      where: { code: op.code },
      update: {},
      create: {
        name: op.name,
        code: op.code,
        category: op.category,
        activeProvider: op.activeProvider,
        providerOpCode: op.providerOpCode,
      },
    });

    const rules = [
      { role: Role.RETAILER, commission: op.ret },
      { role: Role.DISTRIBUTOR, commission: op.dist },
      { role: Role.MASTER_DISTRIBUTOR, commission: op.md },
    ];

    for (const r of rules) {
      await prisma.slabRule.upsert({
        where: {
          slabId_operatorId_role: {
            slabId: slab.id,
            operatorId: operator.id,
            role: r.role,
          },
        },
        update: {},
        create: {
          slabId: slab.id,
          operatorId: operator.id,
          role: r.role,
          isPercentage: true,
          commission: r.commission,
          tdsPercent: 5.0,
        },
      });
    }
  }

  console.log(`Seed complete! Admin login: ${admin.email} / Admin@123456 (T-PIN: 1234)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
