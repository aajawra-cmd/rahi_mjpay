import { NextResponse } from 'next/server';
import { ServiceCategory, TxnStatus, FundRequestStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/session';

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
    const session = getSessionUser();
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

    // 1. ACCOUNT REPORT (Wallet Passbook Ledger with Payment From / To)
    if (type === 'ACCOUNT') {
      const ledgers = await prisma.walletLedger.findMany({
        where: {
          ...(session.role === 'SUPER_ADMIN' && query ? {} : { userId: session.userId }),
          ...(hasDate ? { createdAt: dateFilter } : {}),
          ...(status === 'CREDIT' || status === 'DEBIT' ? { type: status } : {}),
          ...(query
            ? {
                OR: [
                  { remark: { contains: query, mode: 'insensitive' } },
                  { referenceId: { contains: query, mode: 'insensitive' } },
                ],
              }
            : {}),
        },
        orderBy: { createdAt: 'desc' },
        take: 250,
        include: {
          user: { select: { userCode: true, fullName: true } },
        },
      });

      const rows = ledgers.map((l) => {
        const partnerLabel = `${l.user.fullName} (${l.user.userCode})`;
        return {
          id: l.id,
          paymentId: l.referenceId || l.id.slice(-8).toUpperCase(),
          date: l.createdAt,
          txnType: l.type,
          description: l.remark,
          credit: l.type === 'CREDIT' ? Number(l.amount) : 0,
          debit: l.type === 'DEBIT' ? Number(l.amount) : 0,
          opening: Number(l.openingBalance),
          balance: Number(l.closingBalance),
          paymentFrom: l.type === 'CREDIT' ? 'MJ Pay / System' : partnerLabel,
          paymentTo: l.type === 'CREDIT' ? partnerLabel : l.remark.slice(0, 32),
          status: 'SUCCESS',
        };
      });

      return NextResponse.json({
        rows,
        summary: {
          successCount: rows.length,
          pendingCount: 0,
          failedCount: 0,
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
                ],
              }
            : {}),
        },
        orderBy: { createdAt: 'desc' },
        take: 250,
        include: {
          user: { select: { userCode: true, fullName: true } },
        },
      });

      const rows = requests.map((r) => ({
        id: r.id,
        orderId: r.pgOrderId || r.utrNumber || r.id.slice(-8).toUpperCase(),
        refId: r.utrNumber || '—',
        date: r.createdAt,
        operator: r.mode.replace(/_/g, ' '),
        number: r.user ? `${r.user.fullName} (${r.user.userCode})` : 'Main Wallet',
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
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: 250,
      include: {
        operator: { select: { name: true, code: true } },
        user: { select: { userCode: true, fullName: true } },
      },
    });

    let rows = txns.map((t) => ({
      id: t.id,
      orderId: t.orderId,
      refId: t.operatorRefId || t.providerTxnId || '—',
      date: t.createdAt,
      operator: t.operator?.name || t.category,
      number:
        session.role === 'SUPER_ADMIN'
          ? `${t.customerNumber} (${t.user.userCode})`
          : t.customerNumber,
      amount: Number(t.amount),
      commission: Number(t.commission),
      debitAmount: Number(t.netDebit),
      status: t.status,
    }));

    // Fallback for MOVE_TO_BANK / EPOS: include Settlement/Bank/Transfer ledger entries if no PAYOUT_SETTLEMENT txn exists
    if ((type === 'MOVE_TO_BANK' || type === 'EPOS') && rows.length === 0) {
      const settlementLedgers = await prisma.walletLedger.findMany({
        where: {
          ...(session.role === 'SUPER_ADMIN' ? {} : { userId: session.userId }),
          ...(hasDate ? { createdAt: dateFilter } : {}),
          OR: [
            { remark: { contains: 'Settlement', mode: 'insensitive' } },
            { remark: { contains: 'Bank', mode: 'insensitive' } },
            { remark: { contains: 'Transfer', mode: 'insensitive' } },
            { remark: { contains: 'AEPS', mode: 'insensitive' } },
          ],
        },
        orderBy: { createdAt: 'desc' },
        take: 100,
        include: {
          user: { select: { userCode: true, fullName: true } },
        },
      });

      rows = settlementLedgers.map((l) => ({
        id: l.id,
        orderId: l.referenceId || l.id.slice(-8).toUpperCase(),
        refId: l.referenceId || 'LEDGER',
        date: l.createdAt,
        operator: type === 'MOVE_TO_BANK' ? 'Settlement / Bank Payout' : 'EPOS / AEPS Settlement',
        number: `${l.user.fullName} (${l.user.userCode})`,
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