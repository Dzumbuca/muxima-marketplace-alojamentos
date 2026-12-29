import type { Listing, PriceBreakdown } from '../types';
import { nightsBetween } from './dates';

/**
 * Regras do MVP (ver docs/architecture/PROJECT_OVERVIEW.md):
 * AOA em unidades inteiras, arredondamento HALF_UP por componente.
 * Desconto por duração: >= 7 noites = 10% sobre as noites (configuração demonstrativa).
 * Taxa de serviço ao hóspede: 10% (percentagens comerciais finais pendentes do owner).
 */
export const SERVICE_FEE_RATE = 0.1;
export const LENGTH_DISCOUNT_RATE = 0.1;
export const LENGTH_DISCOUNT_MIN_NIGHTS = 7;
export const HOLD_MINUTES = 15;

function halfUp(n: number): number {
  return Math.floor(n + 0.5);
}

export function calculatePrice(listing: Listing, checkIn: string, checkOut: string, guests: number): PriceBreakdown {
  const nights = Math.max(0, nightsBetween(checkIn, checkOut));
  const nightlyTotal = halfUp(listing.pricePerNight * nights);
  const extraGuests = Math.max(0, guests - listing.includedGuests);
  const extraGuestsTotal = halfUp(extraGuests * listing.extraGuestFee * nights);
  const cleaningFee = nights > 0 ? listing.cleaningFee : 0;
  const lengthDiscount = nights >= LENGTH_DISCOUNT_MIN_NIGHTS ? halfUp(nightlyTotal * LENGTH_DISCOUNT_RATE) : 0;
  const subtotal = nightlyTotal + extraGuestsTotal + cleaningFee - lengthDiscount;
  const serviceFee = halfUp(subtotal * SERVICE_FEE_RATE);
  return {
    nights,
    nightlyTotal,
    extraGuestsTotal,
    cleaningFee,
    lengthDiscount,
    serviceFee,
    total: subtotal + serviceFee,
  };
}

export function validateStay(listing: Listing, checkIn: string, checkOut: string, guests: number): string | null {
  if (!checkIn || !checkOut) return 'Escolhe as datas de entrada e saída.';
  const nights = nightsBetween(checkIn, checkOut);
  if (nights <= 0) return 'A data de saída tem de ser depois da data de entrada.';
  if (nights < listing.minNights) return `Esta estadia exige um mínimo de ${listing.minNights} noite(s).`;
  if (nights > listing.maxNights) return `Esta estadia excede o máximo de ${listing.maxNights} noites.`;
  if (guests < 1) return 'Indica pelo menos 1 hóspede.';
  if (guests > listing.maxGuests) return `Este alojamento recebe no máximo ${listing.maxGuests} hóspedes.`;
  const maxAdvance = new Date(); maxAdvance.setMonth(maxAdvance.getMonth() + 12);
  if (new Date(checkIn) > maxAdvance) return 'Só é possível reservar até 12 meses de antecedência.';
  return null;
}
