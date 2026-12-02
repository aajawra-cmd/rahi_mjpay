import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

// GET: Fetch downline partners
export async function GET() {
  try {
    const session = getSessionUser();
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
        wallet: { select: { mainBalance: true } },
      },
    });

    return NextResponse.json({
      partners: partners.map((p) => ({
        id: p.id,
        code: p.userCode,
        name: p.fullName,
        role: p.role,
        phone: p.phone,
        email: p.email,
        balance: Number(p.wallet?.mainBalance || 0),
      })),
    });
  } catch (err) {
    console.error('Fetch partners error:', err);
    return NextResponse.json({ error: 'Failed to load partners' }, { status: 500 });
  }
}

// POST: Onboard a new Retailer / Distributor
export async function POST(req: Request) {
  try {
    const session = getSessionUser();
    if (!session || session.role === 'RETAILER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { fullName, phone, email, role = 'RETAILER' } = await req.json();

    if (!fullName || !phone || !email) {
      return NextResponse.json({ error: 'Name, Phone, and Email are required' }, { status: 400 });
    }

    const prefix = role === 'DISTRIBUTOR' ? 'DST' : role === 'MASTER_DISTRIBUTOR' ? 'MD' : 'POS';
    const userCode = `${prefix}${Math.floor(10000 + Math.random() * 90000)}`;
    const defaultPasswordHash = await bcrypt.hash('MjPay@123456', 12);
    const defaultTpinHash = await bcrypt.hash('1234', 10);

    const newPartner = await prisma.user.create({
      data: {
        userCode,
        fullName: String(fullName).trim(),
        phone: String(phone).trim(),
        email: String(email).trim().toLowerCase(),
        role,
        parentId: session.userId,
        passwordHash: defaultPasswordHash,
        tpinHash: defaultTpinHash,
        wallet: {
          create: {
            mainBalance: 0,
            settlementBalance: 0,
          },
        },
      },
      include: { wallet: true },
    });

    return NextResponse.json({
      success: true,
      partner: {
        id: newPartner.id,
        code: newPartner.userCode,
        name: newPartner.fullName,
        role: newPartner.role,
        balance: 0,
      },
      defaultCredentials: { userCode, password: 'MjPay@123456', tpin: '1234' },
    });
  } catch (err: any) {
    if (err?.code === 'P2002') {
      return NextResponse.json({ error: 'Email or Phone already registered' }, { status: 409 });
    }
    console.error('Create partner error:', err);
    return NextResponse.json({ error: 'Failed to create partner' }, { status: 500 });
  }
}