import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/server/prisma';
import { getSessionUser } from '@/lib/server/auth';
import { isoDate, serializeReview } from '@/lib/server/serialize';

const schema = z.object({
  bookingId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(2000).optional().default(''),
});

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Precisas de iniciar sessão.' }, { status: 401 });

    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: 'Escolhe uma classificação de 1 a 5 estrelas.' }, { status: 400 });
    }
    const { bookingId, rating, comment } = parsed.data;

    const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) return NextResponse.json({ error: 'Reserva não encontrada.' }, { status: 404 });
    if (booking.guestId !== user.id) return NextResponse.json({ error: 'Só o hóspede pode avaliar esta estadia.' }, { status: 403 });
    if (booking.status !== 'confirmed' && booking.status !== 'completed') {
      return NextResponse.json({ error: 'Só podes avaliar uma estadia confirmada ou concluída.' }, { status: 409 });
    }
    const today = new Date().toISOString().slice(0, 10);
    if (isoDate(booking.checkOut) > today) {
      return NextResponse.json({ error: 'Só podes avaliar depois do check-out.' }, { status: 400 });
    }
    const existing = await prisma.review.findUnique({ where: { bookingId } });
    if (existing) return NextResponse.json({ error: 'Já avaliaste esta estadia.' }, { status: 409 });

    const review = await prisma.$transaction(async (tx) => {
      const created = await tx.review.create({
        data: {
          listingId: booking.listingId,
          bookingId,
          authorId: user.id,
          authorName: user.name,
          rating,
          comment,
        },
      });
      const listing = await tx.listing.findUnique({ where: { id: booking.listingId } });
      if (listing) {
        const count = listing.reviewsCount;
        const newRating = Math.round(((listing.rating * count + rating) / (count + 1)) * 100) / 100;
        await tx.listing.update({
          where: { id: listing.id },
          data: { rating: newRating, reviewsCount: count + 1 },
        });
      }
      return created;
    });

    return NextResponse.json({ review: serializeReview(review) }, { status: 201 });
  } catch (e) {
    console.error('POST /api/reviews', e);
    return NextResponse.json({ error: 'Não foi possível publicar a avaliação.' }, { status: 500 });
  }
}
