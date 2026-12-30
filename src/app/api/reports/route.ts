import { NextResponse } from 'next/server';
import { ServiceCategory, TxnStatus, FundRequestStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getVerifiedSessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

type ReportType =
  | 'ACCOUNT'
  | 'RECHARGE'
  | 'BBPS'
  | 'FASTAG'
  | 'EPOS'
  | 'PG'
  | 'CARD'
  | 'MOVE_TO_BANK';

export async function GET(req: Request) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const type = (searchParams.get('type') || 'ACCOUNT') as ReportType;
    const fromDate = searchParams.get('fromDate');
    const toDate = searchParams.get('toDate');
    const status = searchParams.get('status') || 'ALL';
    const query = (searchParams.get('q') || '').trim();

    const dateFilter: { gte?: Date; lte?: Date } = {};
    if (fromDate) dateFilter.gte = new Date(`${fromDate}T00:00:00+05:30`);
    if (toDate) dateFilter.lte = new Date(`${toDate}T23:59:59.999+05:30`);
    const hasDate = Boolean(fromDate || toDate);

    // 1. ACCOUNT REPORT (Wallet Passbook Ledger + Account Holder Details + Linked Status)
    if (type === 'ACCOUNT') {
      const ledgers = await prisma.walletLedger.findMany({
        where: {
          ...(session.role === 'SUPER_ADMIN' ? {} : { userId: session.userId }),
          ...(hasDate ? { createdAt: dateFilter } : {}),
          ...(status === 'CREDIT' || status === 'DEBIT' ? { type: status } : {}),
          ...(query
            ? {
                OR: [
                  { remark: { contains: query, mode: 'insensitive' } },
                  { referenceId: { contains: query, mode: 'insensitive' } },
                  { user: { userCode: { contains: query, mode: 'insensitive' } } },
                  { user: { fullName: { contains: query, mode: 'insensitive' } } },
                ],
              }
            : {}),
        },
        orderBy: { createdAt: 'desc' },
        take: 250,
        include: {
          user: { select: { userCode: true, fullName: true, role: true, phone: true } },
        },
      });

      const refIds = ledgers
        .map((l) => l.referenceId)
        .filter((x): x is string => Boolean(x));

      const linkedTxns =
        refIds.length > 0
          ? await prisma.transaction.findMany({
              where: { orderId: { in: refIds } },
              select: { orderId: true, status: true },
            })
          : [];

      const txnStatusMap = new Map(linkedTxns.map((t) => [t.orderId, t.status]));

      const rows = ledgers.map((l) => {
        const partnerLabel = `${l.user.fullName} (${l.user.userCode})`;
        const liveStatus = (l.referenceId && txnStatusMap.get(l.referenceId)) || 'SUCCESS';

        const cleanFrom =
          l.type === 'CREDIT'
            ? l.remark.startsWith('Fund Received from ')
              ? l.remark.replace('Fund Received from ', '')
              : 'MJ Pay / System'
            : partnerLabel;

        const cleanTo =
          l.type === 'CREDIT'
            ? partnerLabel
            : l.remark.startsWith('Fund Transfer to ')
            ? l.remark.replace('Fund Transfer to ', '')
            : l.remark.slice(0, 35);

        return {
          id: l.id,
          paymentId: l.referenceId || l.id.slice(-8).toUpperCase(),
          accountCode: l.user.userCode,
          accountName: l.user.fullName,
          accountRole: l.user.role,
          accountPhone: l.user.phone,
          accountId: `${l.user.userCode} - ${l.user.fullName}`,
          date: l.createdAt,
          txnType: l.type,
          description: l.remark,
          credit: l.type === 'CREDIT' ? Number(l.amount) : 0,
          debit: l.type === 'DEBIT' ? Number(l.amount) : 0,
          opening: Number(l.openingBalance),
          balance: Number(l.closingBalance),
          paymentFrom: cleanFrom,
          paymentTo: cleanTo,
          status: liveStatus,
        };
      });

      return NextResponse.json({
        rows,
        summary: {
          successCount: rows.filter((x) => x.status === 'SUCCESS').length,
          pendingCount: rows.filter((x) => x.status === 'PENDING').length,
          failedCount: rows.filter((x) => x.status === 'FAILED' || x.status === 'REFUNDED').length,
        },
      });
    }

    // 2. PAYMENT GATEWAY REPORT (Wallet Top-Ups & Manual Bank UTR Requests)
    if (type === 'PG') {
      const validStatuses: FundRequestStatus[] = ['PENDING', 'APPROVED', 'REJECTED'];
      const mappedStatus =
        status === 'SUCCESS'
          ? 'APPROVED'
          : status === 'FAILED'
          ? 'REJECTED'
          : validStatuses.includes(status as FundRequestStatus)
          ? (status as FundRequestStatus)
          : undefined;

      const requests = await prisma.fundRequest.findMany({
        where: {
          ...(session.role === 'SUPER_ADMIN' ? {} : { userId: session.userId }),
          ...(hasDate ? { createdAt: dateFilter } : {}),
          ...(mappedStatus ? { status: mappedStatus } : {}),
          ...(query
            ? {
                OR: [
                  { utrNumber: { contains: query, mode: 'insensitive' } },
                  { pgOrderId: { contains: query, mode: 'insensitive' } },
                  { remark: { contains: query, mode: 'insensitive' } },
                  { user: { userCode: { contains: query, mode: 'insensitive' } } },
                  { user: { fullName: { contains: query, mode: 'insensitive' } } },
                ],
              }
            : {}),
        },
        orderBy: { createdAt: 'desc' },
        take: 250,
        include: {
          user: { select: { userCode: true, fullName: true, role: true, phone: true } },
        },
      });

      const rows = requests.map((r) => ({
        id: r.id,
        orderId: r.pgOrderId || r.utrNumber || r.id.slice(-8).toUpperCase(),
        refId: r.utrNumber || '—',
        accountCode: r.user?.userCode || '—',
        accountName: r.user?.fullName || 'Partner',
        accountRole: r.user?.role || '',
        accountPhone: r.user?.phone || '',
        date: r.createdAt,
        operator: r.mode.replace(/_/g, ' '),
        number: r.remark || 'Wallet Top-Up',
        amount: Number(r.amount),
        commission: 0,
        debitAmount: Number(r.amount),
        status: r.status === 'APPROVED' ? 'SUCCESS' : r.status === 'REJECTED' ? 'FAILED' : 'PENDING',
      }));

      return NextResponse.json({
        rows,
        summary: {
          successCount: rows.filter((x) => x.status === 'SUCCESS').length,
          pendingCount: rows.filter((x) => x.status === 'PENDING').length,
          failedCount: rows.filter((x) => x.status === 'FAILED').length,
        },
      });
    }

    // 3. SERVICE TRANSACTION REPORTS (Recharge, BBPS, Fastag, EPOS, Card, Move to Bank)
    const categoryMap: Record<Exclude<ReportType, 'ACCOUNT' | 'PG'>, ServiceCategory[]> = {
      RECHARGE: ['MOBILE_PREPAID', 'MOBILE_POSTPAID', 'DTH'],
      BBPS: ['ELECTRICITY', 'BBPS_OTHER', 'EDUCATION_FEES'],
      FASTAG: ['FASTAG'],
      EPOS: ['PAYOUT_SETTLEMENT'],
      CARD: ['CREDIT_CARD'],
      MOVE_TO_BANK: ['PAYOUT_SETTLEMENT'],
    };

    const categories = categoryMap[type];
    const validTxnStatuses: TxnStatus[] = ['SUCCESS', 'PENDING', 'FAILED', 'REFUNDED'];

    const txns = await prisma.transaction.findMany({
      where: {
        ...(session.role === 'SUPER_ADMIN' ? {} : { userId: session.userId }),
        category: { in: categories },
        ...(hasDate ? { createdAt: dateFilter } : {}),
        ...(validTxnStatuses.includes(status as TxnStatus) ? { status: status as TxnStatus } : {}),
        ...(query
          ? {
              OR: [
                { orderId: { contains: query, mode: 'insensitive' } },
                { customerNumber: { contains: query, mode: 'insensitive' } },
                { operatorRefId: { contains: query, mode: 'insensitive' } },
                { user: { userCode: { contains: query, mode: 'insensitive' } } },
                { user: { fullName: { contains: query, mode: 'insensitive' } } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: 250,
      include: {
        operator: { select: { name: true, code: true } },
        user: { select: { userCode: true, fullName: true, role: true, phone: true } },
      },
    });

    let rows = txns.map((t) => ({
      id: t.id,
      orderId: t.orderId,
      refId: t.operatorRefId || t.providerTxnId || '—',
      accountCode: t.user.userCode,
      accountName: t.user.fullName,
      accountRole: t.user.role,
      accountPhone: t.user.phone,
      date: t.createdAt,
      operator: t.operator?.name || t.category,
      number: t.customerNumber,
      amount: Number(t.amount),
      commission: Number(t.commission),
      debitAmount: Number(t.netDebit),
      status: t.status,
    }));

    if ((type === 'MOVE_TO_BANK' || type === 'EPOS') && rows.length === 0) {
      const settlementLedgers = await prisma.walletLedger.findMany({
        where: {
          ...(session.role === 'SUPER_ADMIN' ? {} : { userId: session.userId }),
          ...(hasDate ? { createdAt: dateFilter } : {}),
          ...(query
            ? {
                OR: [
                  { remark: { contains: query, mode: 'insensitive' } },
                  { referenceId: { contains: query, mode: 'insensitive' } },
                  { user: { userCode: { contains: query, mode: 'insensitive' } } },
                  { user: { fullName: { contains: query, mode: 'insensitive' } } },
                ],
              }
            : {}),
          AND: [
            {
              OR: [
                { remark: { contains: 'Settlement', mode: 'insensitive' } },
                { remark: { contains: 'Bank', mode: 'insensitive' } },
                { remark: { contains: 'Transfer', mode: 'insensitive' } },
                { remark: { contains: 'AEPS', mode: 'insensitive' } },
              ],
            },
          ],
        },
        orderBy: { createdAt: 'desc' },
        take: 100,
        include: {
          user: { select: { userCode: true, fullName: true, role: true, phone: true } },
        },
      });

      rows = settlementLedgers.map((l) => ({
        id: l.id,
        orderId: l.referenceId || l.id.slice(-8).toUpperCase(),
        refId: l.referenceId || 'LEDGER',
        accountCode: l.user.userCode,
        accountName: l.user.fullName,
        accountRole: l.user.role,
        accountPhone: l.user.phone,
        date: l.createdAt,
        operator: type === 'MOVE_TO_BANK' ? 'Settlement / Bank Payout' : 'EPOS / AEPS Settlement',
        number: l.remark,
        amount: Number(l.amount),
        commission: 0,
        debitAmount: Number(l.amount),
        status: 'SUCCESS',
      }));
    }

    return NextResponse.json({
      rows,
      summary: {
        successCount: rows.filter((x) => x.status === 'SUCCESS').length,
        pendingCount: rows.filter((x) => x.status === 'PENDING').length,
        failedCount: rows.filter((x) => x.status === 'FAILED' || x.status === 'REFUNDED').length,
      },
    });
  } catch (err) {
    console.error('Reports API error:', err);
    return NextResponse.json({ error: 'Failed to load report data' }, { status: 500 });
  }
}

// PATCH: Super Admin updates PENDING transaction on network failure -> SUCCESS or FAILED (auto-refunds wallet)
export async function PATCH(req: Request) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });
    }

    const { transactionId, newStatus, operatorRefId } = await req.json();
    if (!transactionId || !['SUCCESS', 'FAILED'].includes(newStatus)) {
      return NextResponse.json({ error: 'Valid transactionId and status (SUCCESS/FAILED) required' }, { status: 400 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const txn = await tx.transaction.findUnique({
        where: { id: String(transactionId) },
        include: { user: { include: { wallet: true } } },
      });

      if (!txn) {
        throw new Error('Transaction not found');
      }
      if (txn.status !== 'PENDING') {
        throw new Error(`Transaction is already marked as ${txn.status}`);
      }

      if (newStatus === 'SUCCESS') {
        return tx.transaction.update({
          where: { id: txn.id },
          data: {
            status: 'SUCCESS',
            operatorRefId: operatorRefId ? String(operatorRefId).trim() : txn.operatorRefId || `MANUAL-${Date.now().toString().slice(-6)}`,
          },
        });
      }

      // If FAILED due to network failure -> Refund netDebit back to partner's Main Wallet & log in Account Report
      const wallet = txn.user.wallet;
      if (!wallet) {
        throw new Error('Partner wallet not found for refund');
      }

      const opening = Number(wallet.mainBalance);
      const refundAmt = Number(txn.netDebit);
      const closing = Number((opening + refundAmt).toFixed(2));

      await tx.wallet.update({
        where: { id: wallet.id },
        data: { mainBalance: closing },
      });

      await tx.walletLedger.create({
        data: {
          userId: txn.userId,
          type: 'CREDIT',
          amount: refundAmt,
          openingBalance: opening,
          closingBalance: closing,
          referenceId: txn.orderId,
          remark: `Refund: Network Failure (${txn.orderId})`,
        },
      });

      return tx.transaction.update({
        where: { id: txn.id },
        data: {
          status: 'FAILED',
          operatorRefId: operatorRefId ? String(operatorRefId).trim() : 'NETWORK_FAILED_REFUNDED',
        },
      });
    });

    return NextResponse.json({ success: true, transaction: result });
  } catch (err: any) {
    console.error('Update txn status error:', err);
    return NextResponse.json({ error: err?.message || 'Failed to update transaction status' }, { status: 400 });
  }
}