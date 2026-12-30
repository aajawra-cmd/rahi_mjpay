import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { getVerifiedSessionUser } from '@/lib/session';
import {
  generateTempPassword,
  generateTempTpin,
  getThreeDayExpiry,
  sendCredentialsEmail,
} from '@/lib/password-gen';

export const dynamic = 'force-dynamic';

// GET: Fetch downline partners with Lock / Expiry status
export async function GET() {
  try {
    const session = await getVerifiedSessionUser();
    if (!session || session.role === 'RETAILER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const whereClause =
      session.role === 'SUPER_ADMIN'
        ? { id: { not: session.userId } }
        : { parentId: session.userId };

    const partners = await prisma.user.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        userCode: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        isLocked: true,
        mustChangePassword: true,
        passwordExpiresAt: true,
        wallet: { select: { mainBalance: true } },
      },
    });

    const now = new Date();
    return NextResponse.json({
      partners: partners.map((p) => {
        const expired = Boolean(p.mustChangePassword && p.passwordExpiresAt && now > p.passwordExpiresAt);
        return {
          id: p.id,
          code: p.userCode,
          name: p.fullName,
          role: p.role,
          phone: p.phone,
          email: p.email,
          balance: Number(p.wallet?.mainBalance || 0),
          isLocked: p.isLocked || expired,
          mustChangePassword: p.mustChangePassword,
          passwordExpiresAt: p.passwordExpiresAt,
        };
      }),
    });
  } catch (err) {
    console.error('Fetch partners error:', err);
    return NextResponse.json({ error: 'Failed to load partners' }, { status: 500 });
  }
}

// POST: Onboard partner with Auto-Generated Unique Password & 3-Day Limit
export async function POST(req: Request) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session || session.role === 'RETAILER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { fullName, phone, email, role = 'RETAILER' } = await req.json();

    if (!fullName || !phone || !email) {
      return NextResponse.json({ error: 'Name, Phone, and Email are required' }, { status: 400 });
    }

    // Enforce strict hierarchy on creation
    if (session.role === 'DISTRIBUTOR' && role !== 'RETAILER') {
      return NextResponse.json({ error: 'Distributors can only create Retailers' }, { status: 403 });
    }
    if (session.role === 'MASTER_DISTRIBUTOR' && role === 'MASTER_DISTRIBUTOR') {
      return NextResponse.json({ error: 'Master Distributors cannot create another Master Distributor' }, { status: 403 });
    }

    const prefix = role === 'DISTRIBUTOR' ? 'DST' : role === 'MASTER_DISTRIBUTOR' ? 'MD' : 'POS';
    const userCode = `${prefix}${Math.floor(10000 + Math.random() * 90000)}`;

    const tempPassword = generateTempPassword(12);
    const tempTpin = generateTempTpin();
    const passwordHash = await bcrypt.hash(tempPassword, 12);
    const tpinHash = await bcrypt.hash(tempTpin, 10);
    const passwordExpiresAt = getThreeDayExpiry();

    const newPartner = await prisma.user.create({
      data: {
        userCode,
        fullName: String(fullName).trim(),
        phone: String(phone).trim(),
        email: String(email).trim().toLowerCase(),
        role,
        parentId: session.userId,
        passwordHash,
        tpinHash,
        mustChangePassword: true,
        passwordExpiresAt,
        isLocked: false,
        wallet: {
          create: {
            mainBalance: 0,
            settlementBalance: 0,
          },
        },
      },
      include: { wallet: true },
    });

    const emailSent = await sendCredentialsEmail({
      toEmail: newPartner.email,
      fullName: newPartner.fullName,
      userCode: newPartner.userCode,
      tempPassword,
      tempTpin,
      isReset: false,
    });

    return NextResponse.json({
      success: true,
      emailSent,
      partner: {
        id: newPartner.id,
        code: newPartner.userCode,
        name: newPartner.fullName,
        role: newPartner.role,
        balance: 0,
        isLocked: false,
        mustChangePassword: true,
        passwordExpiresAt,
      },
    });
  } catch (err: any) {
    if (err?.code === 'P2002') {
      return NextResponse.json({ error: 'Email or Phone already registered' }, { status: 409 });
    }
    console.error('Create partner error:', err);
    return NextResponse.json({ error: 'Failed to create partner' }, { status: 500 });
  }
}