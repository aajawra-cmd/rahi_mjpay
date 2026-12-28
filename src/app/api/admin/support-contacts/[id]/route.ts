import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getVerifiedSessionUser } from '@/lib/session';

function cleanPhone(val: unknown): string {
  return String(val || '').replace(/[^\d+\-\s]/g, '').trim().slice(0, 20);
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });
    }

    const { id } = await params;
    const body = await req.json();

    const data: Record<string, unknown> = {};

    if (body.name !== undefined) {
      const name = String(body.name).trim();
      if (!name) {
        return NextResponse.json({ error: 'Name cannot be empty' }, { status: 400 });
      }
      data.name = name;
    }

    if (body.department !== undefined) {
      data.department = String(body.department).trim() || 'General Support';
    }

    if (body.phone !== undefined) {
      const phone = cleanPhone(body.phone);
      if (phone.replace(/\D/g, '').length < 10) {
        return NextResponse.json({ error: 'Valid phone number required' }, { status: 400 });
      }
      data.phone = phone;
    }

    if (body.whatsapp !== undefined) {
      data.whatsapp = cleanPhone(body.whatsapp) || null;
    }

    if (body.email !== undefined) {
      data.email = String(body.email).trim() || null;
    }

    if (body.workingHours !== undefined) {
      data.workingHours =
        String(body.workingHours).trim() || 'Mon–Sat, 9:30 AM – 7:30 PM IST';
    }

    if (body.showOnPublic !== undefined) {
      data.showOnPublic = Boolean(body.showOnPublic);
    }

    if (body.isActive !== undefined) {
      data.isActive = Boolean(body.isActive);
    }

    if (body.sortOrder !== undefined && Number.isFinite(Number(body.sortOrder))) {
      data.sortOrder = Math.max(0, Math.floor(Number(body.sortOrder)));
    }

    const contact = await prisma.supportContact.update({
      where: { id },
      data,
    });

    return NextResponse.json({ success: true, contact });
  } catch (err) {
    console.error('Update support contact error:', err);
    return NextResponse.json({ error: 'Failed to update contact' }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });
    }

    const { id } = await params;

    await prisma.supportContact.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Delete support contact error:', err);
    return NextResponse.json({ error: 'Failed to delete contact' }, { status: 500 });
  }
}