import type { Prisma } from '@prisma/client';

type Db = Prisma.TransactionClient;

/**
 * Liberta holds expirados: desactiva o claim e marca a reserva como `expired`.
 * Deve correr antes de validar/criar reservas ou calcular disponibilidade.
 */
export async function releaseExpiredHolds(db: Db): Promise<void> {
  const now = new Date();
  const expired = await db.booking.findMany({
    where: { status: 'pending_payment', holdExpiresAt: { lte: now } },
    select: { id: true },
  });
  if (expired.length === 0) return;
  const ids = expired.map((e) => e.id);
  await db.calendarClaim.updateMany({
    where: { bookingId: { in: ids }, active: true },
    data: { active: false },
  });
  await db.booking.updateMany({
    where: { id: { in: ids } },
    data: { status: 'expired' },
  });
}

/** True quando a reserva é um hold activo sobre a data indicada (claim ainda activo). */
export function utcDate(iso: string): Date {
  return new Date(`${iso}T00:00:00.000Z`);
}

export function isIsoDate(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

/** Violação do exclusion constraint (sobreposição de claims). */
export function isOverlapError(e: unknown): boolean {
  const err = e as { code?: string; meta?: { code?: string; message?: string }; message?: string };
  if (err?.code === '23P01' || err?.meta?.code === '23P01') return true;
  const msg = `${err?.message ?? ''} ${err?.meta?.message ?? ''}`;
  return msg.includes('23P01') || msg.includes('calendar_claim_no_overlap') || msg.includes('exclusion');
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}
