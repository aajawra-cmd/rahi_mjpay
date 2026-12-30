import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { getVerifiedSessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { beneficiary, amount, tpin } = await req.json();
    const cleanBeneficiary = String(beneficiary || '').trim();
    const cleanTpin = String(tpin || '').trim();
    const amt = Number(amount);

    if (!cleanBeneficiary) {
      return NextResponse.json({ error: 'Select or enter a valid beneficiary' }, { status: 400 });
    }
    if (isNaN(amt) || amt < 100 || amt > 25000) {
      return NextResponse.json({ error: 'DMT transfer amount must be between ₹100 and ₹25,000' }, { status: 400 });
    }
    if (!/^\d{4}$/.test(cleanTpin)) {
      return NextResponse.json({ error: 'Valid 4-digit T-PIN is required' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      include: { wallet: true },
    });

    if (!user || !user.wallet) {
      return NextResponse.json({ error: 'User wallet not found' }, { status: 404 });
    }
    if (user.isLocked) {
      return NextResponse.json({ error: 'Account is locked. Contact Super Admin.' }, { status: 403 });
    }
    if (!user.tpinHash) {
      return NextResponse.json({ error: 'T-PIN not set. Configure your 4-digit T-PIN first.' }, { status: 400 });
    }

    const tpinValid = await bcrypt.compare(cleanTpin, user.tpinHash);
    if (!tpinValid) {
      return NextResponse.json({ error: 'Invalid 4-digit T-PIN' }, { status: 401 });
    }

    const fee = Math.max(10, Number((amt * 0.01).toFixed(2)));
    const totalDebit = Number((amt + fee).toFixed(2));
    const opening = Number(user.wallet.mainBalance);

    if (opening < totalDebit) {
      return NextResponse.json(
        { error: `Insufficient Main Wallet balance (Need ₹${totalDebit.toFixed(2)} incl. ₹${fee.toFixed(2)} IMPS fee)` },
        { status: 400 }
      );
    }

    const orderId = `DMT${Date.now().toString().slice(-8)}${Math.floor(10 + Math.random() * 89)}`;
    const utr = `IMPS${Math.floor(100000000000 + Math.random() * 900000000000)}`;
    const closing = Number((opening - totalDebit).toFixed(2));

    await prisma.$transaction(async (tx) => {
      const op =
        (await tx.operator.findFirst({ where: { code: 'DMT_IMPS' } })) ||
        (await tx.operator.findFirst({ where: { category: 'PAYOUT_SETTLEMENT' } })) ||
        (await tx.operator.findFirst());

      if (!op) {
        throw new Error('No operator configured in database');
      }

      await tx.wallet.update({
        where: { id: user.wallet!.id },
        data: { mainBalance: closing },
      });

      await tx.transaction.create({
        data: {
          orderId,
          userId: session.userId,
          operatorId: op.id,
          category: 'PAYOUT_SETTLEMENT',
          customerNumber: cleanBeneficiary,
          amount: amt,
          commission: 0,
          surcharge: fee,
          netDebit: totalDebit,
          status: 'SUCCESS',
          providerName: 'INSTANTPAY_DMT',
          operatorRefId: utr,
        },
      });

      await tx.walletLedger.create({
        data: {
          userId: session.userId,
          type: 'DEBIT',
          amount: totalDebit,
          openingBalance: opening,
          closingBalance: closing,
          referenceId: orderId,
          remark: `DMT IMPS: ${cleanBeneficiary} (Fee ₹${fee.toFixed(2)})`,
        },
      });
    });

    return NextResponse.json({
      success: true,
      orderId,
      utr,
      fee,
      mainBalance: closing,
    });
  } catch (err: any) {
    console.error('DMT API error:', err);
    return NextResponse.json({ error: err?.message || 'DMT transfer failed' }, { status: 400 });
  }
}