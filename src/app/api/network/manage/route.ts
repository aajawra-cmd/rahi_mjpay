import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getVerifiedSessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

// GET: Fetch live Main + AEPS Settlement wallet balances map for partner rows
export async function GET() {
  try {
    const session = await getVerifiedSessionUser();
    if (!session || session.role === 'RETAILER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const wallets = await prisma.wallet.findMany({
      select: {
        userId: true,
        mainBalance: true,
        settlementBalance: true,
      },
    });

    const walletMap: Record<string, { mainBalance: number; settlementBalance: number }> = {};
    wallets.forEach((w) => {
      walletMap[w.userId] = {
        mainBalance: Number(w.mainBalance),
        settlementBalance: Number(w.settlementBalance),
      };
    });

    return NextResponse.json({ walletMap });
  } catch (err) {
    console.error('GET /api/network/manage error:', err);
    return NextResponse.json({ error: 'Failed to load partner wallets' }, { status: 500 });
  }
}

// POST: Safe Wallet CREDIT (Send) or DEBIT (Pullback / Reverse) with atomic dual-ledger entries
export async function POST(req: Request) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session || session.role === 'RETAILER') {
      return NextResponse.json({ error: 'Partner management access required' }, { status: 403 });
    }

    const { targetUserId, action, amount, remark } = await req.json();
    const cleanAction = String(action || 'CREDIT').toUpperCase();
    const amt = Number(amount);
    const cleanRemark = String(remark || '').trim();

    if (!targetUserId || !['CREDIT', 'DEBIT'].includes(cleanAction)) {
      return NextResponse.json({ error: 'Valid targetUserId and action (CREDIT/DEBIT) required' }, { status: 400 });
    }
    if (cleanAction === 'DEBIT' && session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Only Super Admin can debit/reverse partner wallet funds' }, { status: 403 });
    }
    if (isNaN(amt) || amt <= 0 || amt > 1000000) {
      return NextResponse.json({ error: 'Enter a valid amount between ₹1 and ₹10,00,000' }, { status: 400 });
    }
    if (String(targetUserId) === session.userId) {
      return NextResponse.json({ error: 'Cannot transfer funds to your own account' }, { status: 400 });
    }

    const refId = `${cleanAction === 'CREDIT' ? 'TRF' : 'REV'}-${Date.now().toString().slice(-6)}`;

    await prisma.$transaction(async (tx) => {
      const [actor, target] = await Promise.all([
        tx.user.findUnique({ where: { id: session.userId }, include: { wallet: true } }),
        tx.user.findUnique({ where: { id: String(targetUserId) }, include: { wallet: true } }),
      ]);

      if (!actor?.wallet || !target?.wallet) {
        throw new Error('Wallet record not found for sender or receiver');
      }

      const actorOpen = Number(actor.wallet.mainBalance);
      const targetOpen = Number(target.wallet.mainBalance);

      if (cleanAction === 'CREDIT') {
        if (actorOpen < amt) {
          throw new Error(`Insufficient Main Wallet balance (Available: ₹${actorOpen.toFixed(2)})`);
        }

        const actorClose = Number((actorOpen - amt).toFixed(2));
        const targetClose = Number((targetOpen + amt).toFixed(2));

        await tx.wallet.update({ where: { id: actor.wallet.id }, data: { mainBalance: actorClose } });
        await tx.wallet.update({ where: { id: target.wallet.id }, data: { mainBalance: targetClose } });

        await tx.walletLedger.createMany({
          data: [
            {
              userId: actor.id,
              type: 'DEBIT',
              amount: amt,
              openingBalance: actorOpen,
              closingBalance: actorClose,
              referenceId: refId,
              remark: `Fund Transfer to ${target.fullName} (${target.userCode})${cleanRemark ? ` — ${cleanRemark}` : ''}`,
            },
            {
              userId: target.id,
              type: 'CREDIT',
              amount: amt,
              openingBalance: targetOpen,
              closingBalance: targetClose,
              referenceId: refId,
              remark: `Fund Received from ${actor.userCode}${cleanRemark ? ` — ${cleanRemark}` : ''}`,
            },
          ],
        });
      } else {
        // DEBIT / PULLBACK by Super Admin
        if (targetOpen < amt) {
          throw new Error(`Partner balance too low for pullback (Available: ₹${targetOpen.toFixed(2)})`);
        }

        const targetClose = Number((targetOpen - amt).toFixed(2));
        const actorClose = Number((actorOpen + amt).toFixed(2));

        await tx.wallet.update({ where: { id: target.wallet.id }, data: { mainBalance: targetClose } });
        await tx.wallet.update({ where: { id: actor.wallet.id }, data: { mainBalance: actorClose } });

        await tx.walletLedger.createMany({
          data: [
            {
              userId: target.id,
              type: 'DEBIT',
              amount: amt,
              openingBalance: targetOpen,
              closingBalance: targetClose,
              referenceId: refId,
              remark: `Wallet Pullback by ${actor.userCode}${cleanRemark ? ` — ${cleanRemark}` : ''}`,
            },
            {
              userId: actor.id,
              type: 'CREDIT',
              amount: amt,
              openingBalance: actorOpen,
              closingBalance: actorClose,
              referenceId: refId,
              remark: `Wallet Pullback from ${target.fullName} (${target.userCode})${cleanRemark ? ` — ${cleanRemark}` : ''}`,
            },
          ],
        });
      }
    });

    return NextResponse.json({ success: true, refId, action: cleanAction });
  } catch (err: any) {
    console.error('POST /api/network/manage error:', err);
    return NextResponse.json({ error: err?.message || 'Wallet action failed' }, { status: 400 });
  }
}

// PATCH: Block/Unblock Partner OR Edit Partner Details / Upgrade Role (Super Admin only)
export async function PATCH(req: Request) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });
    }

    const { targetUserId, isLocked, fullName, phone, email, role } = await req.json();
    if (!targetUserId) {
      return NextResponse.json({ error: 'targetUserId is required' }, { status: 400 });
    }

    const data: Record<string, any> = {};
    if (typeof isLocked === 'boolean') data.isLocked = isLocked;
    if (typeof fullName === 'string' && fullName.trim()) data.fullName = fullName.trim();
    if (typeof phone === 'string' && phone.trim()) data.phone = phone.replace(/\D/g, '').slice(0, 10);
    if (typeof email === 'string' && email.trim()) data.email = email.trim().toLowerCase();
    if (typeof role === 'string' && ['RETAILER', 'DISTRIBUTOR', 'MASTER_DISTRIBUTOR'].includes(role)) {
      data.role = role;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: 'No valid fields provided to update' }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id: String(targetUserId) },
      data,
      select: { id: true, userCode: true, fullName: true, phone: true, email: true, role: true, isLocked: true },
    });

    return NextResponse.json({ success: true, partner: updated });
  } catch (err: any) {
    console.error('PATCH /api/network/manage error:', err);
    if (err?.code === 'P2002') {
      return NextResponse.json({ error: 'Phone number or Email is already registered to another user' }, { status: 409 });
    }
    return NextResponse.json({ error: err?.message || 'Failed to update partner' }, { status: 400 });
  }
}