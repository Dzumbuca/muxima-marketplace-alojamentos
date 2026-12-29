import { NextResponse } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { getSessionUser } from '@/lib/server/auth';
import { isoDate, serializeBooking } from '@/lib/server/serialize';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Precisas de iniciar sessão.' }, { status: 401 });

    const body = (await req.json().catch(() => ({}))) as { reason?: unknown };
    const reason = typeof body.reason === 'string' ? body.reason.slice(0, 300) : undefined;

    const booking = await prisma.booking.findUnique({ where: { id: params.id } });
    if (!booking) return NextResponse.json({ error: 'Reserva não encontrada.' }, { status: 404 });

    const isGuest = booking.guestId === user.id;
    const isHost = booking.hostId === user.id;
    if (!isGuest && !isHost && !user.isAdmin) {
      return NextResponse.json({ error: 'Sem permissão para cancelar esta reserva.' }, { status: 403 });
    }
    if (booking.status !== 'pending_payment' && booking.status !== 'confirmed') {
      return NextResponse.json({ error: 'Esta reserva já não pode ser cancelada.' }, { status: 409 });
    }

    const today = new Date().toISOString().slice(0, 10);
    const cancelledByGuest = isGuest;
    const nextStatus =
      booking.status === 'confirmed' && isoDate(booking.checkOut) <= today ? 'completed' : 'cancelled';

    const updated = await prisma.$transaction(async (tx) => {
      await tx.calendarClaim.updateMany({
        where: { bookingId: booking.id, active: true },
        data: { active: false },
      });
      const b = await tx.booking.update({
        where: { id: booking.id },
        data: {
          status: nextStatus,
          cancelReason: reason ?? (isHost ? 'Cancelada pelo anfitrião' : 'Cancelada pelo hóspede'),
        },
      });
      await tx.notification.create({
        data: {
          userId: cancelledByGuest ? booking.hostId : booking.guestId,
          kind: 'booking_cancelled',
          text: `A reserva de ${booking.guestName} foi ${nextStatus === 'completed' ? 'concluída' : 'cancelada'}${reason ? ': ' + reason : ''}. As datas foram libertadas.`,
        },
      });
      return b;
    });

    return NextResponse.json({ booking: serializeBooking(updated) });
  } catch (e) {
    console.error('POST /api/bookings/[id]/cancel', e);
    return NextResponse.json({ error: 'Não foi possível cancelar a reserva.' }, { status: 500 });
  }
}
