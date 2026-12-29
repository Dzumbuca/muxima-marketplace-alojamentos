import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { SEED_LISTINGS, SEED_REVIEWS, SEED_USERS, getSeedBlocks, SEED_BOOKINGS, SEED_NOTIFICATIONS, SEED_FAVORITES } from '../src/data/seed';

const prisma = new PrismaClient();

function utcDate(iso: string): Date {
  return new Date(`${iso}T00:00:00.000Z`);
}

async function main() {
  if ((await prisma.user.count()) > 0) {
    console.log('Seed: já existem dados; nada a fazer.');
    return;
  }

  for (const u of SEED_USERS) {
    await prisma.user.create({
      data: {
        id: u.id,
        name: u.name,
        email: u.email.toLowerCase(),
        passwordHash: await bcrypt.hash(u.password ?? 'demo123', 10),
        phone: u.phone ?? null,
        isHost: u.isHost,
        isAdmin: u.isAdmin ?? false,
        legalName: u.legalName ?? null,
        hostSince: u.hostSince ?? null,
      },
    });
  }

  for (const l of SEED_LISTINGS) {
    await prisma.listing.create({
      data: {
        id: l.id,
        title: l.title,
        type: l.type,
        province: l.province,
        municipality: l.municipality,
        zone: l.zone,
        exactAddress: l.exactAddress,
        pricePerNight: l.pricePerNight,
        cleaningFee: l.cleaningFee,
        extraGuestFee: l.extraGuestFee,
        includedGuests: l.includedGuests,
        maxGuests: l.maxGuests,
        bedrooms: l.bedrooms,
        bathrooms: l.bathrooms,
        amenities: l.amenities,
        photos: l.photos,
        description: l.description,
        checkInTime: l.checkInTime,
        checkOutTime: l.checkOutTime,
        minNights: l.minNights,
        maxNights: l.maxNights,
        hostId: l.hostId,
        hostName: l.hostName,
        hostSince: l.hostSince,
        rating: l.rating,
        reviewsCount: l.reviewsCount,
        status: l.status,
        featured: l.featured ?? false,
      },
    });
  }

  for (const r of SEED_REVIEWS) {
    await prisma.review.create({
      data: {
        id: r.id,
        listingId: r.listingId,
        bookingId: r.bookingId,
        authorName: r.authorName,
        rating: r.rating,
        comment: r.comment,
        createdAt: new Date(r.createdAt),
      },
    });
  }

  for (const b of SEED_BOOKINGS) {
    await prisma.booking.create({
      data: {
        id: b.id,
        listingId: b.listingId,
        guestId: b.guestId,
        guestName: b.guestName,
        hostId: b.hostId,
        checkIn: utcDate(b.checkIn),
        checkOut: utcDate(b.checkOut),
        guests: b.guests,
        nights: b.nights,
        breakdown: b.breakdown as any,
        status: b.status,
        paymentMethod: b.paymentMethod ?? null,
        holdExpiresAt: b.holdExpiresAt ? new Date(b.holdExpiresAt) : null,
        createdAt: new Date(b.createdAt),
      },
    });
    if (b.status === 'confirmed' || b.status === 'completed') {
      await prisma.calendarClaim.create({
        data: { listingId: b.listingId, bookingId: b.id, kind: 'booking', start: utcDate(b.checkIn), end: utcDate(b.checkOut), active: true },
      });
    }
  }

  for (const n of SEED_NOTIFICATIONS) {
    await prisma.notification.create({
      data: { id: n.id, userId: n.userId, text: n.text, kind: n.kind, read: n.read, createdAt: new Date(n.createdAt) },
    });
  }

  for (const f of SEED_FAVORITES) {
    await prisma.favorite.create({ data: { userId: f.userId, listingId: f.listingId } });
  }

  for (const b of getSeedBlocks()) {
    const start = utcDate(b.start);
    const end = utcDate(b.end);
    await prisma.dateBlock.create({
      data: { id: b.id, listingId: b.listingId, start, end, reason: b.reason },
    });
    await prisma.calendarClaim.create({
      data: { listingId: b.listingId, blockId: b.id, kind: 'block', start, end, active: true },
    });
  }

  console.log(
    `Seed concluído: ${SEED_USERS.length} utilizadores, ${SEED_LISTINGS.length} anúncios, ${SEED_REVIEWS.length} avaliações, ${getSeedBlocks().length} bloqueios, ${SEED_BOOKINGS.length} reservas, ${SEED_NOTIFICATIONS.length} notificações, ${SEED_FAVORITES.length} favoritos.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
