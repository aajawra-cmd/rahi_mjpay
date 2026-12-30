import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getVerifiedSessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session || session.role === 'RETAILER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { targetUserId, amount, remark } = await req.json();
    const transferAmt = new Prisma.Decimal(amount || 0);

    if (!targetUserId || transferAmt.lte(0)) {
      return NextResponse.json({ error: 'Valid partner and amount required' }, { status: 400 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const senderWallet = await tx.wallet.findUnique({ where: { userId: session.userId } });
      if (!senderWallet || senderWallet.mainBalance.lt(transferAmt)) {
        throw new Error('INSUFFICIENT_BALANCE');
      }

      const receiver = await tx.user.findUnique({
        where: { id: targetUserId },
        select: { id: true, userCode: true, fullName: true },
      });
      if (!receiver) throw new Error('RECEIVER_NOT_FOUND');

      // Debit sender
      const updatedSender = await tx.wallet.update({
        where: { userId: session.userId },
        data: { mainBalance: { decrement: transferAmt } },
      });

      // Credit receiver
      const updatedReceiver = await tx.wallet.update({
        where: { userId: receiver.id },
        data: { mainBalance: { increment: transferAmt } },
      });

      const refId = `TRF-${Date.now().toString().slice(-6)}`;

      // Sender Passbook Entry
      await tx.walletLedger.create({
        data: {
          userId: session.userId,
          type: 'DEBIT',
          amount: transferAmt,
          openingBalance: updatedSender.mainBalance.plus(transferAmt),
          closingBalance: updatedSender.mainBalance,
          referenceId: refId,
          remark: remark || `Fund Transfer to ${receiver.fullName} (${receiver.userCode})`,
        },
      });

      // Receiver Passbook Entry
      await tx.walletLedger.create({
        data: {
          userId: receiver.id,
          type: 'CREDIT',
          amount: transferAmt,
          openingBalance: updatedReceiver.mainBalance.minus(transferAmt),
          closingBalance: updatedReceiver.mainBalance,
          referenceId: refId,
          remark: remark || `Fund Received from ${session.userCode}`,
        },
      });

      return { refId, receiverName: receiver.fullName, newSenderBalance: Number(updatedSender.mainBalance) };
    });

    return NextResponse.json({ success: true, ...result });
  } catch (err: any) {
    if (err.message === 'INSUFFICIENT_BALANCE') {
      return NextResponse.json({ error: 'Insufficient Main Wallet balance' }, { status: 400 });
    }
    if (err.message === 'RECEIVER_NOT_FOUND') {
      return NextResponse.json({ error: 'Target partner not found' }, { status: 404 });
    }
    console.error('Transfer error:', err);
    return NextResponse.json({ error: 'Wallet transfer failed' }, { status: 500 });
  }
}