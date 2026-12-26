import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const payload = await req.json();

    // Paysprint callbacks vary slightly by service (event + param OR flat body)
    const data = payload?.param || payload?.data || payload;
    const orderId = String(data?.referenceid || data?.referenceno || data?.orderId || '').trim();
    const rawStatus = String(data?.status ?? data?.txn_status ?? '').toUpperCase();
    const operatorRefId = data?.operatorid || data?.utr || data?.bankrrn || undefined;

    if (!orderId) {
      return NextResponse.json({ status: 400, message: 'Missing referenceid' }, { status: 400 });
    }

    const txn = await prisma.transaction.findUnique({ where: { orderId } });
    if (!txn) {
      return NextResponse.json({ status: 200, message: 'Transaction not found; acknowledged' });
    }

    // Idempotency guard: only transition PENDING transactions
    if (txn.status !== 'PENDING') {
      return NextResponse.json({ status: 200, message: 'Already finalized' });
    }

    const isSuccess = rawStatus === 'SUCCESS' || rawStatus === '1' || rawStatus === 'TRUE';
    const isFailed = rawStatus === 'FAILED' || rawStatus === '0' || rawStatus === 'FALSE' || rawStatus === 'REFUNDED';

    if (isSuccess) {
      await prisma.transaction.update({
        where: { id: txn.id },
        data: {
          status: 'SUCCESS',
          ...(operatorRefId ? { operatorRefId: String(operatorRefId) } : {}),
          rawResponse: payload,
        },
      });
      return NextResponse.json({ status: 200, message: 'Marked SUCCESS' });
    }

    if (isFailed) {
      await prisma.$transaction(async (tx) => {
        const fresh = await tx.transaction.findUnique({ where: { id: txn.id } });
        if (!fresh || fresh.status !== 'PENDING') return;

        const wallet = await tx.wallet.findUnique({ where: { userId: fresh.userId } });
        if (!wallet) return;

        const refundAmt = Number(fresh.netDebit);
        const opening = Number(wallet.mainBalance);
        const closing = Number((opening + refundAmt).toFixed(2));

        await tx.transaction.update({
          where: { id: fresh.id },
          data: { status: 'FAILED', rawResponse: payload },
        });

        await tx.wallet.update({
          where: { id: wallet.id },
          data: { mainBalance: closing },
        });

        await tx.walletLedger.create({
          data: {
            userId: fresh.userId,
            type: 'CREDIT',
            amount: refundAmt,
            openingBalance: opening,
            closingBalance: closing,
            referenceId: fresh.orderId,
            remark: `Auto Refund (Paysprint Callback FAILED): ${fresh.orderId}`,
          },
        });
      });

      return NextResponse.json({ status: 200, message: 'Marked FAILED & refunded' });
    }

    return NextResponse.json({ status: 200, message: 'Still pending' });
  } catch (err) {
    console.error('Paysprint webhook error:', err);
    return NextResponse.json({ status: 500, message: 'Webhook processing error' }, { status: 500 });
  }
}