import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getVerifiedSessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getVerifiedSessionUser();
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
    const session = await getVerifiedSessionUser();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const {
      panNumber,
      aadhaarNumber,
      shopName,
      shopAddress,
      panImage,
      aadhaarFront,
      aadhaarBack,
      shopPhoto,
      accountHolderName,
      bankName,
      accountNumber,
      ifscCode,
      cancelledCheque,
    } = await req.json();

    const cleanPan = String(panNumber || '').trim().toUpperCase();
    const cleanAadhaar = String(aadhaarNumber || '').replace(/\s+/g, '');
    const cleanAccount = String(accountNumber || '').replace(/\s+/g, '');
    const cleanIfsc = String(ifscCode || '').trim().toUpperCase();

    if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(cleanPan)) {
      return NextResponse.json({ error: 'Invalid PAN number format (e.g. ABCDE1234F)' }, { status: 400 });
    }
    if (!/^\d{12}$/.test(cleanAadhaar)) {
      return NextResponse.json({ error: 'Aadhaar number must be exactly 12 digits' }, { status: 400 });
    }
    if (!accountHolderName || !bankName || !/^\d{9,18}$/.test(cleanAccount)) {
      return NextResponse.json({ error: 'Valid Account Holder Name, Bank Name & Account Number (9-18 digits) required' }, { status: 400 });
    }
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(cleanIfsc)) {
      return NextResponse.json({ error: 'Invalid IFSC code format (e.g. SBIN0001234)' }, { status: 400 });
    }
    if (!shopName || !shopAddress || !panImage || !aadhaarFront || !aadhaarBack || !cancelledCheque) {
      return NextResponse.json(
        { error: 'Shop details, PAN, Aadhaar (Front/Back) & Cancelled Cheque/Passbook photo are required' },
        { status: 400 }
      );
    }

    const kycData = {
      panNumber: cleanPan,
      aadhaarNumber: cleanAadhaar,
      shopName: String(shopName).trim(),
      shopAddress: String(shopAddress).trim(),
      panImage,
      aadhaarFront,
      aadhaarBack,
      shopPhoto: shopPhoto || null,
      accountHolderName: String(accountHolderName).trim(),
      bankName: String(bankName).trim(),
      accountNumber: cleanAccount,
      ifscCode: cleanIfsc,
      cancelledCheque,
    };

    const kyc = await prisma.$transaction(async (tx) => {
      const saved = await tx.kycDocument.upsert({
        where: { userId: session.userId },
        update: {
          ...kycData,
          status: 'SUBMITTED',
          rejectionReason: null,
        },
        create: {
          userId: session.userId,
          ...kycData,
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