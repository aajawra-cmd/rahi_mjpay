import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { debitWalletAtomic } from '@/lib/wallet-engine';
import { distributeTierCommissions } from '@/lib/commission-engine';
import { executeProviderRecharge } from '@/lib/providers';
import { isPaysprintLive, paysprintDoRecharge } from '@/lib/providers/paysprint';

// Fallback mapping if Operator.providerOpCode is not yet set to Paysprint's numeric ID
// Confirm exact IDs from Paysprint's live operator list before enabling PAYSPRINT_ENV=LIVE
const PAYSPRINT_OPERATOR_IDS: Record<string, number> = {
  JIO_PRE: 11,
  AIRTEL_PRE: 1,
  VI_PRE: 23,
  BSNL_PRE: 4,
  TATAPLAY_DTH: 10,
};

export async function POST(req: Request) {
  try {
    const { userId, operatorCode, customerNumber, amount, tpin } = await req.json();
    const txnAmount = new Prisma.Decimal(amount);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.isActive || user.isLocked || !user.tpinHash) {
      return NextResponse.json({ error: 'Account inactive, locked, or T-PIN not set' }, { status: 403 });
    }
    const validTpin = await bcrypt.compare(String(tpin), user.tpinHash);
    if (!validTpin) {
      return NextResponse.json({ error: 'Invalid T-PIN' }, { status: 401 });
    }

    const operator = await prisma.operator.findUnique({ where: { code: operatorCode } });
    if (!operator || !operator.isActive) {
      return NextResponse.json({ error: 'Operator temporarily unavailable' }, { status: 400 });
    }
    if (txnAmount.lt(operator.minAmount) || txnAmount.gt(operator.maxAmount)) {
      return NextResponse.json(
        { error: `Amount must be between ₹${operator.minAmount} and ₹${operator.maxAmount}` },
        { status: 400 }
      );
    }

    // Check Live Paysprint operator ID BEFORE debiting wallet
    const useLivePaysprint =
      isPaysprintLive() && operator.activeProvider.toUpperCase().includes('PAYSPRINT');

    let paysprintOpId: number | undefined;
    if (useLivePaysprint) {
      const parsedOpCode = Number(operator.providerOpCode);
      paysprintOpId =
        Number.isInteger(parsedOpCode) && parsedOpCode > 0
          ? parsedOpCode
          : PAYSPRINT_OPERATOR_IDS[operator.code];

      if (!paysprintOpId) {
        return NextResponse.json(
          { error: `Paysprint numeric operator ID not configured for ${operator.code}` },
          { status: 400 }
        );
      }
    }

    const orderId = `TXN${Date.now()}${Math.floor(100 + Math.random() * 900)}`;

    await debitWalletAtomic(userId, txnAmount, orderId, `${operator.name} - ${customerNumber}`);

    const txn = await prisma.transaction.create({
      data: {
        orderId,
        userId,
        operatorId: operator.id,
        category: operator.category,
        customerNumber,
        amount: txnAmount,
        netDebit: txnAmount,
        status: 'PENDING',
        providerName: operator.activeProvider,
      },
    });

    let apiRes: {
      status: 'SUCCESS' | 'PENDING' | 'FAILED';
      providerTxnId?: string;
      operatorRefId?: string;
      raw?: any;
      message?: string;
    };

    if (useLivePaysprint && paysprintOpId) {
      const psRes = await paysprintDoRecharge({
        operatorId: paysprintOpId,
        customerNumber: String(customerNumber),
        amount: txnAmount.toNumber(),
        referenceId: orderId,
      });
      apiRes = {
        status: psRes.status,
        providerTxnId: psRes.providerTxnId,
        operatorRefId: psRes.operatorRefId,
        raw: psRes.raw,
        message: psRes.message,
      };
    } else {
      apiRes = await executeProviderRecharge({
        provider: operator.activeProvider,
        opCode: operator.providerOpCode,
        customerNumber,
        amount: txnAmount.toNumber(),
        orderId,
      });
    }

    if (apiRes.status === 'SUCCESS') {
      await prisma.transaction.update({
        where: { id: txn.id },
        data: {
          status: 'SUCCESS',
          providerTxnId: apiRes.providerTxnId,
          operatorRefId: apiRes.operatorRefId,
          rawResponse: apiRes.raw,
        },
      });

      const commissions = await distributeTierCommissions(txn.id, userId, operator.id, txnAmount);
      return NextResponse.json({
        status: 'SUCCESS',
        orderId,
        operatorRefId: apiRes.operatorRefId,
        commissions,
      });
    }

    if (apiRes.status === 'FAILED') {
      await prisma.$transaction(async (tx) => {
        await tx.transaction.update({
          where: { id: txn.id },
          data: { status: 'REFUNDED', rawResponse: apiRes.raw },
        });
        const wallet = await tx.wallet.update({
          where: { userId },
          data: { mainBalance: { increment: txnAmount } },
        });
        await tx.walletLedger.create({
          data: {
            userId,
            type: 'CREDIT',
            amount: txnAmount,
            openingBalance: wallet.mainBalance.minus(txnAmount),
            closingBalance: wallet.mainBalance,
            referenceId: orderId,
            remark: `Auto-Refund: ${operator.name} Failed`,
          },
        });
      });

      return NextResponse.json(
        { status: 'FAILED', message: apiRes.message || 'Recharge failed. Amount refunded to wallet.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      status: 'PENDING',
      orderId,
      message: apiRes.message || 'Transaction under process.',
    });
  } catch (err: any) {
    if (err.message === 'INSUFFICIENT_BALANCE') {
      return NextResponse.json({ error: 'Insufficient wallet balance' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Transaction processing error' }, { status: 500 });
  }
}