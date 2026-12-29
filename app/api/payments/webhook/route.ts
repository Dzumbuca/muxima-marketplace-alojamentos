import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/server/prisma';
import { getPaymentAdapter } from '@/lib/server/payments';

/**
 * Webhook de pagamento assinado e idempotente.
 * - Valida a assinatura no adaptador do fornecedor.
 * - Deduplica por (provider, eventId): repetições devolvem o mesmo resultado.
 * - Confirma a reserva apenas com prova de pagamento válida e hold ainda activo.
 */
export async function POST(req: Request) {
  try {
    const adapter = getPaymentAdapter();
    const raw = await req.text();

    let event;
    try {
      event = await adapter.verifyWebhook(req.headers, raw);
    } catch {
      return NextResponse.json({ error: 'Assinatura inválida.' }, { status: 401 });
    }

    const existing = await prisma.paymentEvent.findUnique({
      where: { provider_eventId: { provider: adapter.provider, eventId: event.eventId } },
    });
    if (existing) {
      return NextResponse.json({ received: true }); // idempotente
    }

    const resolution = await adapter.resolveConfirmation(event);
    let status = 'ignored';

    if (resolution?.confirmed && resolution.bookingId) {
      const confirmed = await prisma.$transaction(async (tx) => {
        const booking = await tx.booking.findUnique({ where: { id: resolution.bookingId } });
        if (!booking || booking.status !== 'pending_payment') return false;

        if (booking.holdExpiresAt && booking.holdExpiresAt.getTime() <= Date.now()) {
          // Hold expirado: liberta datas e não confirma (reconciliação/refund noutro fluxo).
          await tx.calendarClaim.updateMany({
            where: { bookingId: booking.id, active: true },
            data: { active: false },
          });
          await tx.booking.update({ where: { id: booking.id }, data: { status: 'expired' } });
          return false;
        }

        await tx.booking.update({
          where: { id: booking.id },
          data: {
            status: 'confirmed',
            providerReference: resolution.externalRef ?? undefined,
            holdExpiresAt: null,
          },
        });
        await tx.calendarClaim.updateMany({
          where: { bookingId: booking.id, active: true },
          data: { kind: 'booking' },
        });
        const total = (booking.breakdown as unknown as { total?: number }).total ?? 0;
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
              text: `Nova reserva confirmada: ${booking.guestName} paga ${total} Kz. Vê os detalhes no painel de anfitrião.`,
            },
          ],
        });
        return true;
      });
      status = confirmed ? 'processed' : 'ignored';
    }

    await prisma.paymentEvent.create({
      data: {
        provider: adapter.provider,
        eventId: event.eventId,
        type: event.type,
        status,
        payload: (event.payload ?? {}) as Prisma.InputJsonValue,
        bookingId: resolution?.bookingId ?? null,
        processedAt: new Date(),
      },
    });

    return NextResponse.json({ received: true });
  } catch (e) {
    console.error('POST /api/payments/webhook', e);
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 });
  }
}
