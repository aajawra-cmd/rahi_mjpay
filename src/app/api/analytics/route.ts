import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getVerifiedSessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getVerifiedSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // IST Date Boundaries (Today, Month-to-Date, Year-to-Date)
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    const istNow = new Date(now.getTime() + istOffset);
    const y = istNow.getUTCFullYear();
    const m = istNow.getUTCMonth();
    const d = istNow.getUTCDate();

    const startOfToday = new Date(Date.UTC(y, m, d) - istOffset);
    const startOfMonth = new Date(Date.UTC(y, m, 1) - istOffset);
    const startOfYear = new Date(Date.UTC(y, 0, 1) - istOffset);

    const userFilter = session.role === 'SUPER_ADMIN' ? {} : { userId: session.userId };

    const [txns, fundRequests] = await Promise.all([
      prisma.transaction.findMany({
        where: {
          ...userFilter,
          status: 'SUCCESS',
          createdAt: { gte: startOfYear },
        },
        select: {
          category: true,
          amount: true,
          commission: true,
          createdAt: true,
        },
      }),
      prisma.fundRequest.findMany({
        where: {
          ...userFilter,
          status: 'APPROVED',
          createdAt: { gte: startOfYear },
        },
        select: {
          mode: true,
          amount: true,
          createdAt: true,
        },
      }),
    ]);

    const txnTotals = { today: 0, mtd: 0, ytd: 0 };
    const commTotals = { today: 0, mtd: 0, ytd: 0 };
    const topupTotals = { today: 0, mtd: 0, ytd: 0 };

    const serviceBuckets: Record<string, { name: string; today: number; mtd: number; ytd: number; color: string }> = {
      BBPS: { name: 'BBPS, Utility & Travel', today: 0, mtd: 0, ytd: 0, color: 'bg-blue-600' },
      PAYOUT: { name: 'AEPS & DMT Transfers', today: 0, mtd: 0, ytd: 0, color: 'bg-orange-500' },
      RECHARGE: { name: 'Mobile & DTH Recharge', today: 0, mtd: 0, ytd: 0, color: 'bg-emerald-500' },
      FASTAG: { name: 'FASTag Recharge', today: 0, mtd: 0, ytd: 0, color: 'bg-amber-500' },
      CARD: { name: 'Credit Card Payment', today: 0, mtd: 0, ytd: 0, color: 'bg-violet-500' },
    };

    for (const t of txns) {
      const amt = Number(t.amount || 0);
      const comm = Number(t.commission || 0);
      const isToday = t.createdAt >= startOfToday;
      const isMtd = t.createdAt >= startOfMonth;

      txnTotals.ytd += amt;
      commTotals.ytd += comm;
      if (isMtd) {
        txnTotals.mtd += amt;
        commTotals.mtd += comm;
      }
      if (isToday) {
        txnTotals.today += amt;
        commTotals.today += comm;
      }

      let bucketKey = 'BBPS';
      if (['MOBILE_PREPAID', 'MOBILE_POSTPAID', 'DTH'].includes(t.category)) bucketKey = 'RECHARGE';
      else if (t.category === 'PAYOUT_SETTLEMENT') bucketKey = 'PAYOUT';
      else if (t.category === 'FASTAG') bucketKey = 'FASTAG';
      else if (t.category === 'CREDIT_CARD') bucketKey = 'CARD';

      serviceBuckets[bucketKey].ytd += amt;
      if (isMtd) serviceBuckets[bucketKey].mtd += amt;
      if (isToday) serviceBuckets[bucketKey].today += amt;
    }

    const pgBuckets: Record<string, { name: string; today: number; mtd: number; ytd: number }> = {};

    for (const fr of fundRequests) {
      const amt = Number(fr.amount || 0);
      const isToday = fr.createdAt >= startOfToday;
      const isMtd = fr.createdAt >= startOfMonth;

      topupTotals.ytd += amt;
      if (isMtd) topupTotals.mtd += amt;
      if (isToday) topupTotals.today += amt;

      const label = fr.mode.replace(/_/g, ' ');
      if (!pgBuckets[label]) {
        pgBuckets[label] = { name: label, today: 0, mtd: 0, ytd: 0 };
      }
      pgBuckets[label].ytd += amt;
      if (isMtd) pgBuckets[label].mtd += amt;
      if (isToday) pgBuckets[label].today += amt;
    }

    const pgWise = Object.values(pgBuckets).sort((a, b) => b.ytd - a.ytd);
    const serviceWise = Object.values(serviceBuckets);

    const fmt = (n: number) =>
      `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    return NextResponse.json({
      metrics: {
        TRANSACTIONS: { today: fmt(txnTotals.today), mtd: fmt(txnTotals.mtd), ytd: fmt(txnTotals.ytd) },
        COMMISSIONS: { today: fmt(commTotals.today), mtd: fmt(commTotals.mtd), ytd: fmt(commTotals.ytd) },
        TOPUP: { today: fmt(topupTotals.today), mtd: fmt(topupTotals.mtd), ytd: fmt(topupTotals.ytd) },
      },
      pgWise,
      serviceWise,
    });
  } catch (err) {
    console.error('GET /api/analytics error:', err);
    return NextResponse.json({ error: 'Failed to load dashboard analytics' }, { status: 500 });
  }
}