import { NextResponse } from 'next/server';
import { getVerifiedSessionUser } from '@/lib/session';
import { verifyPaysprintOutboundIp, isPaysprintLive } from '@/lib/providers/paysprint';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getVerifiedSessionUser();
  if (!session || session.role !== 'SUPER_ADMIN') {
    return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });
  }

  try {
    const result = await verifyPaysprintOutboundIp();
    return NextResponse.json({
      paysprintEnv: isPaysprintLive() ? 'LIVE' : 'SANDBOX',
      outboundIpv4: result.ip,
      viaIndianProxy: result.viaProxy,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Proxy IP check failed' }, { status: 500 });
  }
}