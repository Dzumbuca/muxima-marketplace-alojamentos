import { NextResponse } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { getSessionUser } from '@/lib/server/auth';
import { getPaymentAdapter } from '@/lib/server/payments';
import { releaseExpiredHolds } from '@/lib/server/claims';
import { serializeBooking } from '@/lib/server/serialize';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Precisas de iniciar sessão.' }, { status: 401 });

    const body = (await req.json().catch(() => ({}))) as { method?: unknown };
    const method = typeof body.method === 'string' && body.method.trim() ? body.method.trim() : 'Pagamento simulado';

    const booking = await prisma.booking.findUnique({ where: { id: params.id } });
    if (!booking) return NextResponse.json({ error: 'Reserva não encontrada.' }, { status: 404 });
    if (booking.guestId !== user.id) return NextResponse.json({ error: 'Sem permissão.' }, { status: 403 });
    if (booking.status !== 'pending_payment') {
      return NextResponse.json({ error: 'Esta reserva já não está a aguardar pagamento.' }, { status: 409 });
    }
    if (booking.holdExpiresAt && booking.holdExpiresAt.getTime() <= Date.now()) {
      await prisma.$transaction(async (tx) => {
        await releaseExpiredHolds(tx);
      });
      return NextResponse.json({ error: 'O hold de 15 minutos expirou. Escolhe novas datas.' }, { status: 409 });
    }

    const adapter = getPaymentAdapter();
    const amountKz = (booking.breakdown as unknown as { total?: number }).total ?? 0;
    const payment = await adapter.createPayment({
      bookingId: booking.id,
      listingId: booking.listingId,
      amountKz,
      method,
    });

    const updated = await prisma.$transaction(async (tx) => {
      const b = await tx.booking.update({
        where: { id: booking.id },
        data: {
          status: 'confirmed',
          paymentMethod: method,
          providerPaymentId: payment.providerPaymentId,
          providerReference: payment.reference,
          holdExpiresAt: null,
        },
      });
      await tx.calendarClaim.updateMany({
        where: { bookingId: booking.id, active: true },
        data: { kind: 'booking' },
      });
      await tx.notification.createMany({
        data: [
          {
            userId: booking.guestId,
            kind: 'payment_confirmed',
            text: 'Pagamento confirmado. A tua reserva está confirmada — o endereço exacto já está disponível nas tuas reservas.',
          },
          {
            userId: booking.hostId,
            kind: 'booking_confirmed',
            text: `Nova reserva confirmada: ${booking.guestName} paga ${((booking.breakdown as unknown as { total?: number }).total ?? 0)} Kz. Vê os detalhes no painel de anfitrião.`,
          },
        ],
      });
      return b;
    });

    return NextResponse.json({ booking: serializeBooking(updated) });
  } catch (e) {
    console.error('POST /api/bookings/[id]/pay', e);
    return NextResponse.json({ error: 'Não foi possível confirmar o pagamento.' }, { status: 500 });
  }
}
