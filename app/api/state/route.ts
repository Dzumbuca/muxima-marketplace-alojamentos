import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/server/prisma';
import { getSessionUser } from '@/lib/server/auth';
import { releaseExpiredHolds } from '@/lib/server/claims';
import {
  isoDate,
  serializeBlock,
  serializeBooking,
  serializeListing,
  serializeNotification,
  serializeReview,
} from '@/lib/server/serialize';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const user = await getSessionUser();

    await prisma.$transaction(async (tx) => {
      await releaseExpiredHolds(tx);
    });

    const today = new Date().toISOString().slice(0, 10);

    const ownBookings = user
      ? await prisma.booking.findMany({
          where: { OR: [{ guestId: user.id }, { hostId: user.id }] },
          orderBy: { createdAt: 'desc' },
        })
      : [];

    // Hóspede vê o endereço exacto enquanto a reserva confirmada não foi cancelada
    // e ainda não passou o instante de check-out previsto.
    const authorizedGuestListingIds = new Set(
      ownBookings
        .filter((b) => b.guestId === user?.id && b.status === 'confirmed' && isoDate(b.checkOut) >= today)
        .map((b) => b.listingId),
    );

    const listingWhere: Prisma.ListingWhereInput = !user
      ? { status: 'approved' }
      : user.isAdmin
        ? {}
        : { OR: [{ status: 'approved' }, { hostId: user.id }] };

    const listingRows = await prisma.listing.findMany({
      where: listingWhere,
      orderBy: [{ createdAt: 'desc' }],
    });

    const listings = listingRows.map((l) =>
      serializeListing(
        l,
        !!user && (l.hostId === user.id || user.isAdmin || authorizedGuestListingIds.has(l.id)),
      ),
    );

    const reviewRows = await prisma.review.findMany({ orderBy: { createdAt: 'desc' }, take: 500 });

    const blockRows = user
      ? await prisma.dateBlock.findMany({
          where: { listing: { hostId: user.id } },
          orderBy: { start: 'asc' },
        })
      : [];

    const favoriteRows = user
      ? await prisma.favorite.findMany({ where: { userId: user.id }, select: { listingId: true } })
      : [];

    const notificationRows = user
      ? await prisma.notification.findMany({
          where: { userId: user.id },
          orderBy: { createdAt: 'desc' },
          take: 200,
        })
      : [];

    const listingIds = listings.map((l) => l.id);
    const claimRows = listingIds.length
      ? await prisma.calendarClaim.findMany({
          where: { listingId: { in: listingIds }, active: true },
          select: { listingId: true, start: true, end: true },
        })
      : [];

    const busy: Record<string, { start: string; end: string }[]> = {};
    for (const c of claimRows) {
      (busy[c.listingId] ??= []).push({ start: isoDate(c.start), end: isoDate(c.end) });
    }

    return NextResponse.json({
      user,
      listings,
      reviews: reviewRows.map(serializeReview),
      bookings: ownBookings.map(serializeBooking),
      blocks: blockRows.map(serializeBlock),
      favorites: favoriteRows.map((f) => f.listingId),
      notifications: notificationRows.map(serializeNotification),
      busy,
    });
  } catch (e) {
    console.error('GET /api/state', e);
    return NextResponse.json({ error: 'Não foi possível carregar os dados.' }, { status: 500 });
  }
}
