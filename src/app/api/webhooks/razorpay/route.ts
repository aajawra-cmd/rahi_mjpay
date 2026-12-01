import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get('x-razorpay-signature') || '';

  const expectedSig = crypto
    .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET!)
    .update(rawBody)
    .digest('hex');

  if (signature !== expectedSig) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  const event = JSON.parse(rawBody);
  if (event.event !== 'payment.captured') {
    return NextResponse.json({ ignored: true });
  }

  const payment = event.payload.payment.entity;
  const pgOrderId = payment.order_id;
  const userId = payment.notes?.userId;
  const amountInr = new Prisma.Decimal(payment.amount).div(100);

  if (!userId || !pgOrderId) {
    return NextResponse.json({ error: 'Missing metadata' }, { status: 400 });
  }

  await prisma.$transaction(async (tx) => {
    const existing = await tx.fundRequest.findUnique({ where: { pgOrderId } });
    if (existing?.status === 'APPROVED') return;

    await tx.fundRequest.upsert({
      where: { pgOrderId },
      update: { status: 'APPROVED', utrNumber: payment.id },
      create: {
        userId,
        amount: amountInr,
        mode: 'RAZORPAY_PG',
        pgOrderId,
        utrNumber: payment.id,
        status: 'APPROVED',
        remark: `Auto Top-up via Razorpay (${payment.method})`,
      },
    });

    const wallet = await tx.wallet.update({
      where: { userId },
      data: { mainBalance: { increment: amountInr } },
    });

    await tx.walletLedger.create({
      data: {
        userId,
        type: 'CREDIT',
        amount: amountInr,
        openingBalance: wallet.mainBalance.minus(amountInr),
        closingBalance: wallet.mainBalance,
        referenceId: pgOrderId,
        remark: `Razorpay Wallet Load (${payment.id})`,
      },
    });
  });

  return NextResponse.json({ received: true });
}
