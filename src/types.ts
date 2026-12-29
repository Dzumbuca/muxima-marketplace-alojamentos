export type ListingType = 'Apartamento' | 'Casa' | 'Estúdio' | 'Quarto' | 'Villa';
export type ListingStatus = 'approved' | 'pending' | 'suspended';
export type BookingStatus = 'pending_payment' | 'confirmed' | 'expired' | 'cancelled' | 'completed';

export interface User {
  id: string;
  name: string;
  email: string;
  /** Só existe no seed do modo demo; a autenticação real é feita no servidor. */
  password?: string;
  phone?: string;
  isHost: boolean;
  isAdmin?: boolean;
  legalName?: string;
  hostSince?: string;
}

export interface Listing {
  id: string;
  title: string;
  type: ListingType;
  province: string;
  municipality: string;
  zone: string;
  exactAddress: string;
  pricePerNight: number;
  cleaningFee: number;
  extraGuestFee: number;
  includedGuests: number;
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  amenities: string[];
  photos: string[];
  description: string;
  checkInTime: string;
  checkOutTime: string;
  minNights: number;
  maxNights: number;
  hostId: string;
  hostName: string;
  hostSince: number;
  rating: number;
  reviewsCount: number;
  status: ListingStatus;
  featured?: boolean;
}

export interface PriceBreakdown {
  nights: number;
  nightlyTotal: number;
  extraGuestsTotal: number;
  cleaningFee: number;
  lengthDiscount: number;
  serviceFee: number;
  total: number;
}

export interface Booking {
  id: string;
  listingId: string;
  guestId: string;
  guestName: string;
  hostId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  nights: number;
  breakdown: PriceBreakdown;
  status: BookingStatus;
  paymentMethod?: string;
  holdExpiresAt?: string;
  createdAt: string;
  cancelReason?: string;
}

export interface DateBlock {
  id: string;
  listingId: string;
  start: string;
  end: string;
  reason: string;
}

export interface Review {
  id: string;
  listingId: string;
  bookingId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  text: string;
  createdAt: string;
  read: boolean;
  kind: string;
}

export interface SearchFilters {
  province: string;
  municipality: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  maxPrice: number;
  type: string;
  minBedrooms: number;
  amenities: string[];
  query: string;
  sort: 'recommended' | 'price-asc' | 'price-desc' | 'rating';
}
