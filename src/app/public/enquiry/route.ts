import { NextResponse } from 'next/server';
import { sendTelegramAlert } from '@/lib/alerts';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const fullName = String(body.fullName || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').replace(/\D/g, '').slice(0, 15);
    const businessName = String(body.businessName || '').trim();
    const partnerType = String(body.partnerType || 'RETAILER').trim();
    const details = String(body.details || '').trim().slice(0, 500);

    if (!fullName || !email || phone.length < 10 || !details) {
      return NextResponse.json(
        { error: 'Please fill Full Name, valid Email, 10-digit Mobile, and Enquiry Details.' },
        { status: 400 }
      );
    }

    const message = [
      '📩 <b>New MJ Pay Partner / Business Enquiry</b>',
      `<b>Name:</b> ${escapeHtml(fullName)}`,
      `<b>Mobile:</b> ${escapeHtml(phone)}`,
      `<b>Email:</b> ${escapeHtml(email)}`,
      `<b>Shop / Firm:</b> ${escapeHtml(businessName || 'Not provided')}`,
      `<b>Interested In:</b> ${escapeHtml(partnerType)}`,
      `<b>Message:</b> ${escapeHtml(details)}`,
      `<b>Time:</b> ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`,
    ].join('\n');

    await sendTelegramAlert(message);

    return NextResponse.json({
      success: true,
      message: 'Thank you! Our onboarding team will contact you shortly.',
    });
  } catch (err) {
    console.error('Public enquiry error:', err);
    return NextResponse.json(
      { error: 'Failed to submit enquiry. Please try again or email support@mjpay.store.' },
      { status: 500 }
    );
  }
}