import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { sendTelegramAlert } from '@/lib/alerts';

export async function POST(req: Request) {
  try {
    const { userId, amount, utrNumber, mode = 'BANK_UTR_MANUAL', remark } = await req.json();

    const cleanUtr = String(utrNumber || '').trim();
    const reqAmount = new Prisma.Decimal(amount);

    if (!userId || !cleanUtr || reqAmount.lte(0)) {
      return NextResponse.json({ error: 'Valid User, UTR, and Amount required' }, { status: 400 });
    }

    // Duplicate UTR check
    const existing = await prisma.fundRequest.findUnique({
      where: { utrNumber: cleanUtr },
    });
    if (existing) {
      return NextResponse.json(
        { error: `Duplicate UTR Blocked! ${cleanUtr} is already submitted.` },
        { status: 409 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { userCode: true, fullName: true },
    });

    const fundReq = await prisma.fundRequest.create({
      data: {
        userId,
        amount: reqAmount,
        mode,
        utrNumber: cleanUtr,
        status: 'PENDING',
        remark: remark || `Manual Load Request (${cleanUtr})`,
      },
    });

    await sendTelegramAlert(
      `💰 <b>New Fund Request (PENDING)</b>\nUser: ${user?.fullName} (${user?.userCode})\nAmount: ₹${reqAmount.toFixed(2)}\nUTR: <code>${cleanUtr}</code>\nApprove in Admin Control Hub.`
    );

    return NextResponse.json({ success: true, fundRequest: fundReq });
  } catch (err) {
    console.error('Fund request error:', err);
    return NextResponse.json({ error: 'Failed to submit fund request' }, { status: 500 });
  }
}