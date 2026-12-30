import { NextResponse } from 'next/server';
import { TicketStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getVerifiedSessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

// GET: Fetch tickets (All tickets for SUPER_ADMIN, own tickets for Partners)
export async function GET() {
  try {
    const session = await getVerifiedSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const tickets = await prisma.complaintTicket.findMany({
      where: session.role === 'SUPER_ADMIN' ? undefined : { userId: session.userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        user: {
          select: { userCode: true, fullName: true, role: true, phone: true },
        },
        transaction: {
          select: { orderId: true, amount: true, status: true },
        },
      },
    });

    return NextResponse.json({ tickets });
  } catch (err) {
    console.error('Fetch tickets error:', err);
    return NextResponse.json({ error: 'Failed to load support tickets' }, { status: 500 });
  }
}

// POST: Partner raises a new complaint / dispute ticket
export async function POST(req: Request) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { subject, transactionOrderId, description } = await req.json();
    const cleanSubject = String(subject || '').trim();
    const cleanDesc = String(description || '').trim();
    const cleanOrderId = String(transactionOrderId || '').trim();

    if (!cleanSubject || !cleanDesc) {
      return NextResponse.json(
        { error: 'Issue subject and description are required' },
        { status: 400 }
      );
    }

    let linkedTransactionId: string | undefined;
    let finalSubject = cleanSubject;

    if (cleanOrderId) {
      const txn = await prisma.transaction.findUnique({
        where: { orderId: cleanOrderId },
        select: { id: true },
      });
      if (txn) {
        linkedTransactionId = txn.id;
      } else {
        finalSubject = `${cleanSubject} [Ref: ${cleanOrderId}]`;
      }
    }

    const ticketNo = `TKT-${Date.now().toString().slice(-6)}${Math.floor(10 + Math.random() * 89)}`;

    const ticket = await prisma.complaintTicket.create({
      data: {
        ticketNo,
        userId: session.userId,
        transactionId: linkedTransactionId,
        subject: finalSubject,
        description: cleanDesc,
        status: 'OPEN',
      },
    });

    return NextResponse.json({ success: true, ticket });
  } catch (err) {
    console.error('Create ticket error:', err);
    return NextResponse.json({ error: 'Failed to submit complaint ticket' }, { status: 500 });
  }
}

// PATCH: Super Admin updates ticket status and posts resolution reply
export async function PATCH(req: Request) {
  try {
    const session = await getVerifiedSessionUser();
    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });
    }

    const { ticketId, status, adminReply } = await req.json();
    if (!ticketId) {
      return NextResponse.json({ error: 'Ticket ID is required' }, { status: 400 });
    }

    const validStatuses: TicketStatus[] = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid ticket status' }, { status: 400 });
    }

    const updated = await prisma.complaintTicket.update({
      where: { id: String(ticketId) },
      data: {
        status: status as TicketStatus,
        adminReply: adminReply !== undefined ? String(adminReply).trim() || null : undefined,
      },
    });

    return NextResponse.json({ success: true, ticket: updated });
  } catch (err) {
    console.error('Update ticket error:', err);
    return NextResponse.json({ error: 'Failed to update support ticket' }, { status: 500 });
  }
}