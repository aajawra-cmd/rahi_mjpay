import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { getVerifiedSessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

type TravelMode = 'IRCTC' | 'FLIGHT' | 'BUS';

const COMMISSION_RULES: Record<TravelMode, { rate: number; maxCap: number; label: string }> = {
  IRCTC: { rate: 0.015, maxCap: 40, label: 'IRCTC Rail' },
  FLIGHT: { rate: 0.02, maxCap: 350, label: 'Flight Booking' },
  BUS: { rate: 0.03, maxCap: 120, label: 'Bus Ticket' },
};

export async function POST(req: Request) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      mode,
      origin,
      destination,
      journeyDate,
      passengerName,
      passengerPhone,
      travelClass,
      amount,
      tpin,
    } = await req.json();

    const cleanMode = String(mode || 'IRCTC').toUpperCase() as TravelMode;
    if (!COMMISSION_RULES[cleanMode]) {
      return NextResponse.json({ error: 'Invalid travel booking mode' }, { status: 400 });
    }

    const cleanOrigin = String(origin || '').trim();
    const cleanDest = String(destination || '').trim();
    const cleanDate = String(journeyDate || '').trim();
    const cleanName = String(passengerName || '').trim();
    const cleanPhone = String(passengerPhone || '').replace(/\D/g, '');
    const cleanClass = String(travelClass || 'Standard').trim();
    const cleanTpin = String(tpin || '').trim();
    const amt = Number(amount);

    if (!cleanOrigin || !cleanDest || !cleanDate || !cleanName) {
      return NextResponse.json(
        { error: 'Origin, destination, journey date, and passenger name are required' },
        { status: 400 }
      );
    }
    if (cleanPhone.length !== 10) {
      return NextResponse.json({ error: 'Valid 10-digit passenger mobile number required' }, { status: 400 });
    }
    if (isNaN(amt) || amt < 50 || amt > 100000) {
      return NextResponse.json({ error: 'Ticket fare must be between ₹50 and ₹1,00,000' }, { status: 400 });
    }
    if (!/^\d{4}$/.test(cleanTpin)) {
      return NextResponse.json({ error: 'Valid 4-digit T-PIN is required' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      include: { wallet: true },
    });

    if (!user || !user.wallet) {
      return NextResponse.json({ error: 'Partner wallet not found' }, { status: 404 });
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

    const opening = Number(user.wallet.mainBalance);
    if (opening < amt) {
      return NextResponse.json(
        { error: `Insufficient Main Wallet balance (Need ₹${amt.toFixed(2)})` },
        { status: 400 }
      );
    }

    const rule = COMMISSION_RULES[cleanMode];
    const grossComm = Math.min(rule.maxCap, Number((amt * rule.rate).toFixed(2)));
    const tdsAmt = Number((grossComm * 0.05).toFixed(2));
    const netComm = Number((grossComm - tdsAmt).toFixed(2));
    const afterDebit = Number((opening - amt).toFixed(2));
    const finalClosing = Number((afterDebit + netComm).toFixed(2));
    const netDebit = Number((amt - netComm).toFixed(2));

    const orderId = `TRV${Date.now().toString().slice(-8)}${Math.floor(10 + Math.random() * 89)}`;
    const pnrPrefix = cleanMode === 'IRCTC' ? 'PNR' : cleanMode === 'FLIGHT' ? 'FLT' : 'BUS';
    const pnr = `${pnrPrefix}${Math.floor(1000000 + Math.random() * 9000000)}`;
    const routeSummary = `${cleanOrigin} → ${cleanDest} • ${cleanName} (${cleanDate}, ${cleanClass})`;

    await prisma.$transaction(async (tx) => {
      const op =
        (await tx.operator.findFirst({ where: { code: `TRAVEL_${cleanMode}` } })) ||
        (await tx.operator.findFirst({ where: { category: 'BBPS_OTHER' } })) ||
        (await tx.operator.findFirst());

      if (!op) {
        throw new Error('No operator configured in database');
      }

      await tx.wallet.update({
        where: { id: user.wallet!.id },
        data: { mainBalance: finalClosing },
      });

      await tx.transaction.create({
        data: {
          orderId,
          userId: session.userId,
          operatorId: op.id,
          category: 'BBPS_OTHER',
          customerNumber: routeSummary,
          amount: amt,
          commission: netComm,
          tds: tdsAmt,
          netDebit,
          status: 'SUCCESS',
          providerName: `TRAVEL_${cleanMode}`,
          operatorRefId: pnr,
        },
      });

      await tx.walletLedger.create({
        data: {
          userId: session.userId,
          type: 'DEBIT',
          amount: amt,
          openingBalance: opening,
          closingBalance: afterDebit,
          referenceId: orderId,
          remark: `${rule.label}: ${cleanOrigin} → ${cleanDest} (PNR: ${pnr})`,
        },
      });

      if (netComm > 0) {
        await tx.walletLedger.create({
          data: {
            userId: session.userId,
            type: 'CREDIT',
            amount: netComm,
            openingBalance: afterDebit,
            closingBalance: finalClosing,
            referenceId: orderId,
            remark: `Travel Commission: ${rule.label} (${pnr}, 5% TDS)`,
          },
        });
      }
    });

    return NextResponse.json({
      success: true,
      orderId,
      pnr,
      commission: netComm,
      mainBalance: finalClosing,
    });
  } catch (err: any) {
    console.error('Travel booking API error:', err);
    return NextResponse.json({ error: err?.message || 'Travel booking failed' }, { status: 400 });
  }
}