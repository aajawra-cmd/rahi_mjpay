import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getVerifiedSessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

const DEFAULT_BRANDING = {
  id: 'default',
  brandName: 'MJ Pay',
  tagline: 'One Click for Every Pay',
  supportPhone: '8071511507',
  supportEmail: 'support@mjpay.store',
};

const DEFAULT_NOTICES = [
  {
    badge: 'NEW',
    title: 'Pending Transaction Resolution Policy (T+3 Days)',
    content:
      'For any queries regarding pending transactions, please raise a ticket in Helpdesk or WhatsApp on +91 8071511507. Pending transactions automatically settle or refund within T+3 working days.',
    isActive: true,
  },
  {
    badge: 'ALERT',
    title: 'Compliance Notice for All Merchants',
    content:
      'Always verify beneficiary details before DMT transfer and never reuse bank UTR numbers for manual wallet top-up requests. Support hours: 10:00 AM to 9:30 PM (Mon–Sun).',
    isActive: true,
  },
];

export async function GET(req: Request) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const includeAll = searchParams.get('all') === '1' && session.role === 'SUPER_ADMIN';

    const branding = await prisma.portalBranding.upsert({
      where: { id: 'default' },
      update: {},
      create: DEFAULT_BRANDING,
    });

    const totalNotices = await prisma.portalNotice.count();
    if (totalNotices === 0) {
      await prisma.portalNotice.createMany({ data: DEFAULT_NOTICES });
    }

    const notices = await prisma.portalNotice.findMany({
      where: includeAll ? {} : { isActive: true },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ branding, notices });
  } catch (err) {
    console.error('GET /api/portal-settings error:', err);
    return NextResponse.json({ error: 'Failed to load portal settings' }, { status: 500 });
  }
}

// PUT: Update White-Label Branding (Super Admin only)
export async function PUT(req: Request) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });
    }

    const { brandName, tagline, supportPhone, supportEmail } = await req.json();
    const cleanBrand = String(brandName || '').trim();
    const cleanTagline = String(tagline || '').trim();
    const cleanPhone = String(supportPhone || '').trim();
    const cleanEmail = String(supportEmail || '').trim();

    if (!cleanBrand || !cleanTagline) {
      return NextResponse.json({ error: 'Brand Name and Tagline are required' }, { status: 400 });
    }

    const branding = await prisma.portalBranding.upsert({
      where: { id: 'default' },
      update: {
        brandName: cleanBrand,
        tagline: cleanTagline,
        supportPhone: cleanPhone || DEFAULT_BRANDING.supportPhone,
        supportEmail: cleanEmail || DEFAULT_BRANDING.supportEmail,
      },
      create: {
        id: 'default',
        brandName: cleanBrand,
        tagline: cleanTagline,
        supportPhone: cleanPhone || DEFAULT_BRANDING.supportPhone,
        supportEmail: cleanEmail || DEFAULT_BRANDING.supportEmail,
      },
    });

    return NextResponse.json({ success: true, branding });
  } catch (err) {
    console.error('PUT /api/portal-settings error:', err);
    return NextResponse.json({ error: 'Failed to save branding' }, { status: 500 });
  }
}

// POST: Publish a new Live Notice Board announcement (Super Admin only)
export async function POST(req: Request) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });
    }

    const { badge, title, content } = await req.json();
    const cleanBadge = String(badge || 'NEW').toUpperCase().trim();
    const cleanTitle = String(title || '').trim();
    const cleanContent = String(content || '').trim();

    if (!cleanTitle || !cleanContent) {
      return NextResponse.json({ error: 'Notice title and message are required' }, { status: 400 });
    }

    const notice = await prisma.portalNotice.create({
      data: {
        badge: ['NEW', 'ALERT', 'OFFER', 'MAINTENANCE'].includes(cleanBadge) ? cleanBadge : 'NEW',
        title: cleanTitle,
        content: cleanContent,
        isActive: true,
      },
    });

    return NextResponse.json({ success: true, notice });
  } catch (err) {
    console.error('POST /api/portal-settings error:', err);
    return NextResponse.json({ error: 'Failed to create notice' }, { status: 500 });
  }
}

// PATCH: Toggle notice active/hidden state (Super Admin only)
export async function PATCH(req: Request) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });
    }

    const { id, isActive } = await req.json();
    if (!id || typeof isActive !== 'boolean') {
      return NextResponse.json({ error: 'Notice id and boolean isActive required' }, { status: 400 });
    }

    const notice = await prisma.portalNotice.update({
      where: { id: String(id) },
      data: { isActive },
    });

    return NextResponse.json({ success: true, notice });
  } catch (err) {
    console.error('PATCH /api/portal-settings error:', err);
    return NextResponse.json({ error: 'Failed to update notice' }, { status: 500 });
  }
}

// DELETE: Remove a notice (Super Admin only)
export async function DELETE(req: Request) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Notice id required' }, { status: 400 });
    }

    await prisma.portalNotice.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/portal-settings error:', err);
    return NextResponse.json({ error: 'Failed to delete notice' }, { status: 500 });
  }
}