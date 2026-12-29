import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/server/prisma';
import { getSessionUser } from '@/lib/server/auth';
import { calculatePrice, validateStay, HOLD_MINUTES } from '@/lib/pricing';
import { releaseExpiredHolds, utcDate, isOverlapError } from '@/lib/server/claims';
import { serializeBooking } from '@/lib/server/serialize';
import type { Prisma } from '@prisma/client';
import type { Listing } from '@/types';

const schema = z.object({
  listingId: z.string().min(1),
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data de entrada inválida.'),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data de saída inválida.'),
  guests: z.coerce.number().int().min(1),
});

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Precisas de iniciar sessão para reservar.' }, { status: 401 });

    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Dados inválidos.' }, { status: 400 });
    }
    const { listingId, checkIn, checkOut, guests } = parsed.data;

    const listing = await prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing) return NextResponse.json({ error: 'Anúncio não encontrado.' }, { status: 404 });
    if (listing.status !== 'approved') {
      return NextResponse.json({ error: 'Este anúncio não está disponível para reserva.' }, { status: 409 });
    }
    if (listing.hostId === user.id) {
      return NextResponse.json({ error: 'Não podes reservar o teu próprio anúncio.' }, { status: 400 });
    }

    const listingForDomain = listing as unknown as Listing;
    const stayError = validateStay(listingForDomain, checkIn, checkOut, guests);
    if (stayError) return NextResponse.json({ error: stayError }, { status: 400 });

    const breakdown = calculatePrice(listingForDomain, checkIn, checkOut, guests);

    const holdExpiresAt = new Date(Date.now() + HOLD_MINUTES * 60 * 1000);

    const booking = await prisma.$transaction(async (tx) => {
      await releaseExpiredHolds(tx);
      const created = await tx.booking.create({
        data: {
          listingId,
          guestId: user.id,
          guestName: user.name,
          hostId: listing.hostId,
          checkIn: utcDate(checkIn),
          checkOut: utcDate(checkOut),
          guests,
          nights: breakdown.nights,
          breakdown: breakdown as unknown as Prisma.InputJsonValue,
          status: 'pending_payment',
          holdExpiresAt,
        },
      });
      await tx.calendarClaim.create({
        data: {
          listingId,
          bookingId: created.id,
          kind: 'hold',
          start: utcDate(checkIn),
          end: utcDate(checkOut),
          active: true,
        },
      });
      return created;
    });

    return NextResponse.json({ booking: serializeBooking(booking) }, { status: 201 });
  } catch (e) {
    if (isOverlapError(e)) {
      return NextResponse.json(
        { error: 'Essas datas acabaram de ficar ocupadas. Escolhe outras datas no calendário.' },
        { status: 409 },
      );
    }
    console.error('POST /api/bookings', e);
    return NextResponse.json({ error: 'Não foi possível criar a reserva.' }, { status: 500 });
  }
}
