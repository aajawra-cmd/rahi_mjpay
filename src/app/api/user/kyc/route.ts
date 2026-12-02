import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = getSessionUser();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const kyc = await prisma.kycDocument.findUnique({
      where: { userId: session.userId },
    });

    return NextResponse.json({ kyc });
  } catch (err) {
    console.error('Get KYC error:', err);
    return NextResponse.json({ error: 'Failed to load KYC' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = getSessionUser();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { panNumber, aadhaarNumber, shopName, shopAddress, panImage, aadhaarFront, aadhaarBack, shopPhoto } =
      await req.json();

    const cleanPan = String(panNumber || '').trim().toUpperCase();
    const cleanAadhaar = String(aadhaarNumber || '').replace(/\s+/g, '');

    if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(cleanPan)) {
      return NextResponse.json({ error: 'Invalid PAN number format (e.g. ABCDE1234F)' }, { status: 400 });
    }
    if (!/^\d{12}$/.test(cleanAadhaar)) {
      return NextResponse.json({ error: 'Aadhaar number must be exactly 12 digits' }, { status: 400 });
    }
    if (!shopName || !shopAddress || !panImage || !aadhaarFront || !aadhaarBack) {
      return NextResponse.json({ error: 'Shop details, PAN photo, and Aadhaar Front/Back are required' }, { status: 400 });
    }

    const kyc = await prisma.$transaction(async (tx) => {
      const saved = await tx.kycDocument.upsert({
        where: { userId: session.userId },
        update: {
          panNumber: cleanPan,
          aadhaarNumber: cleanAadhaar,
          shopName: String(shopName).trim(),
          shopAddress: String(shopAddress).trim(),
          panImage,
          aadhaarFront,
          aadhaarBack,
          shopPhoto: shopPhoto || null,
          status: 'SUBMITTED',
          rejectionReason: null,
        },
        create: {
          userId: session.userId,
          panNumber: cleanPan,
          aadhaarNumber: cleanAadhaar,
          shopName: String(shopName).trim(),
          shopAddress: String(shopAddress).trim(),
          panImage,
          aadhaarFront,
          aadhaarBack,
          shopPhoto: shopPhoto || null,
          status: 'SUBMITTED',
        },
      });

      await tx.user.update({
        where: { id: session.userId },
        data: { kycStatus: 'PENDING' },
      });

      return saved;
    });

    return NextResponse.json({ success: true, kyc });
  } catch (err) {
    console.error('Submit KYC error:', err);
    return NextResponse.json({ error: 'Failed to submit KYC documents' }, { status: 500 });
  }
}