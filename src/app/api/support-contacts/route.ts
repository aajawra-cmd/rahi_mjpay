import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getVerifiedSessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const publicOnlyParam = searchParams.get('scope') === 'public';

    const session = publicOnlyParam ? null : await getVerifiedSessionUser();
    const onlyPublic = publicOnlyParam || !session;

    const contacts = await prisma.supportContact.findMany({
      where: {
        isActive: true,
        ...(onlyPublic ? { showOnPublic: true } : {}),
      },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        name: true,
        department: true,
        phone: true,
        whatsapp: true,
        email: true,
        workingHours: true,
        showOnPublic: true,
        sortOrder: true,
      },
    });

    return NextResponse.json({ contacts });
  } catch (err) {
    console.error('Fetch support contacts error:', err);
    return NextResponse.json(
      { error: 'Failed to load support contacts' },
      { status: 500 }
    );
  }
}