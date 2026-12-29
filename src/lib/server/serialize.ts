import type {
  Booking as PrismaBooking,
  DateBlock as PrismaDateBlock,
  Listing as PrismaListing,
  Notification as PrismaNotification,
  Review as PrismaReview,
} from '@prisma/client';
import type {
  AppNotification,
  Booking,
  BookingStatus,
  DateBlock,
  Listing,
  ListingStatus,
  ListingType,
  PriceBreakdown,
  Review,
} from '../../types';

/** Prisma @db.Date devolve a meia-noite UTC; serializar para YYYY-MM-DD. */
export function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function serializeListing(l: PrismaListing, includeExactAddress: boolean): Listing {
  return {
    id: l.id,
    title: l.title,
    type: l.type as ListingType,
    province: l.province,
    municipality: l.municipality,
    zone: l.zone,
    exactAddress: includeExactAddress ? l.exactAddress : '',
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
    status: l.status as ListingStatus,
    featured: l.featured,
  };
}

export function serializeBooking(b: PrismaBooking): Booking {
  return {
    id: b.id,
    listingId: b.listingId,
    guestId: b.guestId,
    guestName: b.guestName,
    hostId: b.hostId,
    checkIn: isoDate(b.checkIn),
    checkOut: isoDate(b.checkOut),
    guests: b.guests,
    nights: b.nights,
    breakdown: b.breakdown as unknown as PriceBreakdown,
    status: b.status as BookingStatus,
    paymentMethod: b.paymentMethod ?? undefined,
    holdExpiresAt: b.holdExpiresAt?.toISOString(),
    createdAt: b.createdAt.toISOString(),
    cancelReason: b.cancelReason ?? undefined,
  };
}

export function serializeBlock(b: PrismaDateBlock): DateBlock {
  return {
    id: b.id,
    listingId: b.listingId,
    start: isoDate(b.start),
    end: isoDate(b.end),
    reason: b.reason,
  };
}

export function serializeReview(r: PrismaReview): Review {
  return {
    id: r.id,
    listingId: r.listingId,
    bookingId: r.bookingId ?? '',
    authorName: r.authorName,
    rating: r.rating,
    comment: r.comment,
    createdAt: r.createdAt.toISOString(),
  };
}

export function serializeNotification(n: PrismaNotification): AppNotification {
  return {
    id: n.id,
    userId: n.userId,
    text: n.text,
    createdAt: n.createdAt.toISOString(),
    read: n.read,
    kind: n.kind,
  };
}
