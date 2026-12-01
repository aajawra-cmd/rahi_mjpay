import { prisma } from './prisma';
import { Prisma } from '@prisma/client';

export async function debitWalletAtomic(
  userId: string,
  amount: Prisma.Decimal,
  referenceId: string,
  remark: string
) {
  return await prisma.$transaction(async (tx) => {
    const updated = await tx.wallet.updateMany({
      where: {
        userId,
        mainBalance: { gte: amount },
      },
      data: {
        mainBalance: { decrement: amount },
      },
    });

    if (updated.count === 0) {
      throw new Error('INSUFFICIENT_BALANCE');
    }

    const wallet = await tx.wallet.findUniqueOrThrow({ where: { userId } });
    const closingBalance = wallet.mainBalance;
    const openingBalance = closingBalance.plus(amount);

    await tx.walletLedger.create({
      data: {
        userId,
        type: 'DEBIT',
        amount,
        openingBalance,
        closingBalance,
        referenceId,
        remark,
      },
    });

    return { openingBalance, closingBalance };
  });
}
