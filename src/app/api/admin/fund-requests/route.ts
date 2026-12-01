import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendTelegramAlert } from '@/lib/alerts';

// GET: List all pending & recent fund requests
export async function GET() {
  try {
    const requests = await prisma.fundRequest.findMany({
      orderBy: { createdAt: 'desc' },
      take: 30,
      include: {
        user: { select: { userCode: true, fullName: true, role: true } },
      },
    });
    return NextResponse.json({ requests });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch fund requests' }, { status: 500 });
  }
}

// PATCH: Approve or Reject a fund request
export async function PATCH(req: Request) {
  try {
    const { requestId, action, adminCode = 'ADM001', remark } = await req.json();

    if (!requestId || !['APPROVE', 'REJECT'].includes(action)) {
      return NextResponse.json({ error: 'Invalid request parameters' }, { status: 400 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const fundReq = await tx.fundRequest.findUnique({
        where: { id: requestId },
        include: { user: { select: { userCode: true, fullName: true } } },
      });

      if (!fundReq) throw new Error('NOT_FOUND');
      if (fundReq.status !== 'PENDING') throw new Error('ALREADY_PROCESSED');

      if (action === 'REJECT') {
        return await tx.fundRequest.update({
          where: { id: requestId },
          data: {
            status: 'REJECTED',
            approvedBy: adminCode,
            remark: remark || 'Rejected by Super Admin',
          },
        });
      }

      // APPROVE: Update request + Credit Wallet + Create Passbook Ledger
      const updatedReq = await tx.fundRequest.update({
        where: { id: requestId },
        data: {
          status: 'APPROVED',
          approvedBy: adminCode,
          remark: remark || `Approved by ${adminCode}`,
        },
      });

      const wallet = await tx.wallet.update({
        where: { userId: fundReq.userId },
        data: { mainBalance: { increment: fundReq.amount } },
      });

      await tx.walletLedger.create({
        data: {
          userId: fundReq.userId,
          type: 'CREDIT',
          amount: fundReq.amount,
          openingBalance: wallet.mainBalance.minus(fundReq.amount),
          closingBalance: wallet.mainBalance,
          referenceId: fundReq.utrNumber || fundReq.id,
          remark: `Wallet Load Approved (UTR: ${fundReq.utrNumber})`,
        },
      });

      return { updatedReq, user: fundReq.user };
    });

    if (action === 'APPROVE' && 'user' in result) {
      await sendTelegramAlert(
        `✅ <b>Fund Request Approved</b>\nUser: ${result.user.fullName} (${result.user.userCode})\nAmount: ₹${result.updatedReq.amount}\nUTR: <code>${result.updatedReq.utrNumber}</code>`
      );
    }

    return NextResponse.json({ success: true, result });
  } catch (err: any) {
    if (err.message === 'NOT_FOUND') {
      return NextResponse.json({ error: 'Fund request not found' }, { status: 404 });
    }
    if (err.message === 'ALREADY_PROCESSED') {
      return NextResponse.json({ error: 'Request already processed' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Approval failed' }, { status: 500 });
  }
}