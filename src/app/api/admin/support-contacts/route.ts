import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getVerifiedSessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

function cleanPhone(val: unknown): string {
  return String(val || '').replace(/[^\d+\-\s]/g, '').trim().slice(0, 20);
}

export async function GET() {
  try {
    const session = await getVerifiedSessionUser();
    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });
    }

    const contacts = await prisma.supportContact.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json({ contacts });
  } catch (err) {
    console.error('Admin fetch support contacts error:', err);
    return NextResponse.json({ error: 'Failed to load contacts' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });
    }

    const body = await req.json();
    const name = String(body.name || '').trim();
    const department = String(body.department || 'General Support').trim();
    const phone = cleanPhone(body.phone);
    const whatsapp = cleanPhone(body.whatsapp) || null;
    const email = String(body.email || '').trim() || null;
    const workingHours =
      String(body.workingHours || '').trim() || 'Mon–Sat, 9:30 AM – 7:30 PM IST';
    const showOnPublic = Boolean(body.showOnPublic);
    const isActive = body.isActive === undefined ? true : Boolean(body.isActive);
    const sortOrder = Number.isFinite(Number(body.sortOrder))
      ? Math.max(0, Math.floor(Number(body.sortOrder)))
      : 0;

    if (!name || phone.replace(/\D/g, '').length < 10) {
      return NextResponse.json(
        { error: 'Support Name and a valid 10-digit Phone Number are required.' },
        { status: 400 }
      );
    }

    const contact = await prisma.supportContact.create({
      data: {
        name,
        department,
        phone,
        whatsapp,
        email,
        workingHours,
        showOnPublic,
        isActive,
        sortOrder,
      },
    });

    return NextResponse.json({ success: true, contact }, { status: 201 });
  } catch (err) {
    console.error('Create support contact error:', err);
    return NextResponse.json({ error: 'Failed to add support contact' }, { status: 500 });
  }
}