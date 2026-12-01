import { prisma } from './prisma';
import { Prisma } from '@prisma/client';

export async function distributeTierCommissions(
  transactionId: string,
  retailerId: string,
  operatorId: string,
  amount: Prisma.Decimal
) {
  return await prisma.$transaction(async (tx) => {
    let currentUser = await tx.user.findUnique({
      where: { id: retailerId },
      select: { id: true, role: true, parentId: true, slabId: true, userCode: true },
    });

    const payouts: Array<{ userId: string; role: string; netCredit: Prisma.Decimal }> = [];

    while (currentUser && currentUser.role !== 'SUPER_ADMIN') {
      if (currentUser.slabId) {
        const rule = await tx.slabRule.findUnique({
          where: {
            slabId_operatorId_role: {
              slabId: currentUser.slabId,
              operatorId,
              role: currentUser.role,
            },
          },
        });

        if (rule && rule.commission.gt(0)) {
          const grossComm = rule.isPercentage
            ? amount.mul(rule.commission).div(100)
            : rule.commission;

          const tds = grossComm.mul(rule.tdsPercent).div(100);
          const netCredit = grossComm.minus(tds).toDecimalPlaces(2);

          if (netCredit.gt(0)) {
            const wallet = await tx.wallet.update({
              where: { userId: currentUser.id },
              data: { mainBalance: { increment: netCredit } },
            });

            await tx.walletLedger.create({
              data: {
                userId: currentUser.id,
                type: 'CREDIT',
                amount: netCredit,
                openingBalance: wallet.mainBalance.minus(netCredit),
                closingBalance: wallet.mainBalance,
                referenceId: transactionId,
                remark: `${currentUser.role} Commission (Gross ₹${grossComm.toFixed(2)} - TDS ₹${tds.toFixed(2)})`,
              },
            });

            payouts.push({ userId: currentUser.id, role: currentUser.role, netCredit });
          }
        }
      }

      if (!currentUser.parentId) break;
      currentUser = await tx.user.findUnique({
        where: { id: currentUser.parentId },
        select: { id: true, role: true, parentId: true, slabId: true, userCode: true },
      });
    }

    return payouts;
  });
}
