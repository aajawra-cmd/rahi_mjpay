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

    const [user, existing] = await Promise.all([
      prisma.user.findUnique({
        where: { id: session.userId },
        select: { fullName: true, phone: true, email: true, userCode: true, role: true },
      }),
      prisma.partnerProfile.findUnique({
        where: { userId: session.userId },
      }),
    ]);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      profile: {
        shopName: existing?.shopName || `${user.fullName} Point`,
        contactPerson: existing?.contactPerson || user.fullName,
        dob: existing?.dob || '',
        address: existing?.address || '',
        state: existing?.state || 'Gujarat',
        city: existing?.city || 'Ahmedabad',
        zipcode: existing?.zipcode || '',
        whatsapp: existing?.whatsapp || user.phone,
        gstNumber: existing?.gstNumber || '',
      },
    });
  } catch (err) {
    console.error('GET /api/user/profile error:', err);
    return NextResponse.json({ error: 'Failed to load profile' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const payload = {
      shopName: String(body.shopName || '').trim(),
      contactPerson: String(body.contactPerson || '').trim(),
      dob: String(body.dob || '').trim(),
      address: String(body.address || '').trim(),
      state: String(body.state || '').trim(),
      city: String(body.city || '').trim(),
      zipcode: String(body.zipcode || '').replace(/\D/g, '').slice(0, 6),
      whatsapp: String(body.whatsapp || '').replace(/\D/g, '').slice(0, 10),
      gstNumber: String(body.gstNumber || '').trim().toUpperCase().slice(0, 15),
    };

    const profile = await prisma.partnerProfile.upsert({
      where: { userId: session.userId },
      update: payload,
      create: { userId: session.userId, ...payload },
    });

    return NextResponse.json({ success: true, profile });
  } catch (err) {
    console.error('PUT /api/user/profile error:', err);
    return NextResponse.json({ error: 'Failed to save profile' }, { status: 500 });
  }
}