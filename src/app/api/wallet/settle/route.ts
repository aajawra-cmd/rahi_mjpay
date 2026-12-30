import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getVerifiedSessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    const session = await getVerifiedSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const wallet = await tx.wallet.findUnique({
        where: { userId: session.userId },
      });
      if (!wallet) {
        throw new Error('Wallet not found');
      }

      const settleAmt = Number(wallet.settlementBalance);
      if (settleAmt <= 0) {
        throw new Error('No AEPS settlement balance available to move');
      }

      const openingMain = Number(wallet.mainBalance);
      const closingMain = Number((openingMain + settleAmt).toFixed(2));
      const refId = `STL-${Date.now().toString().slice(-6)}`;

      await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          settlementBalance: 0,
          mainBalance: closingMain,
        },
      });

      await tx.walletLedger.create({
        data: {
          userId: session.userId,
          type: 'CREDIT',
          amount: settleAmt,
          openingBalance: openingMain,
          closingBalance: closingMain,
          referenceId: refId,
          remark: 'AEPS Settlement Moved to Main Wallet',
        },
      });

      return { moved: settleAmt, mainBalance: closingMain, refId };
    });

    return NextResponse.json({ success: true, ...result });
  } catch (err: any) {
    console.error('Settlement API error:', err);
    return NextResponse.json({ error: err?.message || 'Settlement failed' }, { status: 400 });
  }
}