import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getVerifiedSessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { aadhaarLast4, bankName, amount } = await req.json();
    const cleanLast4 = String(aadhaarLast4 || '').replace(/\D/g, '').slice(-4);
    const cleanBank = String(bankName || 'State Bank of India').trim();
    const amt = Number(amount);

    if (cleanLast4.length !== 4) {
      return NextResponse.json({ error: 'Valid 12-digit Aadhaar number required' }, { status: 400 });
    }
    if (isNaN(amt) || amt < 100 || amt > 10000) {
      return NextResponse.json({ error: 'AEPS withdrawal amount must be between ₹100 and ₹10,000' }, { status: 400 });
    }

    const grossComm = Math.min(10, Number((amt * 0.0025).toFixed(2)));
    const tdsAmt = Number((grossComm * 0.05).toFixed(2));
    const netComm = Number((grossComm - tdsAmt).toFixed(2));
    const totalCredit = Number((amt + netComm).toFixed(2));

    const orderId = `AEPS${Date.now().toString().slice(-8)}${Math.floor(10 + Math.random() * 89)}`;
    const rrn = `RRN${Math.floor(100000000000 + Math.random() * 900000000000)}`;
    const maskedCustomer = `XXXX-XXXX-${cleanLast4} (${cleanBank})`;

    const result = await prisma.$transaction(async (tx) => {
      const wallet = await tx.wallet.findUnique({
        where: { userId: session.userId },
      });
      if (!wallet) {
        throw new Error('Partner wallet not found');
      }

      const op =
        (await tx.operator.findFirst({ where: { code: 'AEPS_CASH' } })) ||
        (await tx.operator.findFirst({ where: { category: 'PAYOUT_SETTLEMENT' } })) ||
        (await tx.operator.findFirst());

      if (!op) {
        throw new Error('No operator configured in database');
      }

      const opening = Number(wallet.settlementBalance);
      const closing = Number((opening + totalCredit).toFixed(2));

      await tx.wallet.update({
        where: { id: wallet.id },
        data: { settlementBalance: closing },
      });

      const txn = await tx.transaction.create({
        data: {
          orderId,
          userId: session.userId,
          operatorId: op.id,
          category: 'PAYOUT_SETTLEMENT',
          customerNumber: maskedCustomer,
          amount: amt,
          commission: netComm,
          tds: tdsAmt,
          netDebit: amt,
          status: 'SUCCESS',
          providerName: 'PAYSPRINT_AEPS',
          operatorRefId: rrn,
        },
      });

      await tx.walletLedger.create({
        data: {
          userId: session.userId,
          type: 'CREDIT',
          amount: totalCredit,
          openingBalance: opening,
          closingBalance: closing,
          referenceId: orderId,
          remark: `AEPS Withdrawal: ${cleanBank} • XXXX-XXXX-${cleanLast4} (+₹${netComm} comm)`,
        },
      });

      return { txn, closing };
    });

    return NextResponse.json({
      success: true,
      orderId,
      rrn,
      commission: netComm,
      settlementBalance: result.closing,
    });
  } catch (err: any) {
    console.error('AEPS API error:', err);
    return NextResponse.json({ error: err?.message || 'AEPS withdrawal failed' }, { status: 400 });
  }
}