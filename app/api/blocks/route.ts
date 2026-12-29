import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/server/prisma';
import { getSessionUser } from '@/lib/server/auth';
import { isOverlapError, utcDate } from '@/lib/server/claims';
import { serializeBlock } from '@/lib/server/serialize';

const schema = z.object({
  listingId: z.string().min(1),
  start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inicial inválida.'),
  end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data final inválida.'),
  reason: z.string().trim().max(200).optional().default('Bloqueio do anfitrião'),
});

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Precisas de iniciar sessão.' }, { status: 401 });

    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Dados inválidos.' }, { status: 400 });
    }
    const { listingId, start, end, reason } = parsed.data;
    if (start >= end) {
      return NextResponse.json({ error: 'Escolhe um intervalo válido para bloquear.' }, { status: 400 });
    }

    const listing = await prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing) return NextResponse.json({ error: 'Anúncio não encontrado.' }, { status: 404 });
    if (listing.hostId !== user.id && !user.isAdmin) {
      return NextResponse.json({ error: 'Sem permissão para bloquear datas neste anúncio.' }, { status: 403 });
    }

    const block = await prisma.$transaction(async (tx) => {
      const created = await tx.dateBlock.create({
        data: { listingId, start: utcDate(start), end: utcDate(end), reason: reason || 'Bloqueio do anfitrião' },
      });
      await tx.calendarClaim.create({
        data: { listingId, blockId: created.id, kind: 'block', start: utcDate(start), end: utcDate(end), active: true },
      });
      return created;
    });

    return NextResponse.json({ block: serializeBlock(block) }, { status: 201 });
  } catch (e) {
    if (isOverlapError(e)) {
      return NextResponse.json({ error: 'Esse intervalo já tem reserva confirmada ou hold activo.' }, { status: 409 });
    }
    console.error('POST /api/blocks', e);
    return NextResponse.json({ error: 'Não foi possível bloquear as datas.' }, { status: 500 });
  }
}
