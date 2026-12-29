import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/server/prisma';
import { getSessionUser } from '@/lib/server/auth';
import { serializeListing } from '@/lib/server/serialize';

const schema = z.object({
  pricePerNight: z.coerce.number().int().min(1000).optional(),
  status: z.enum(['approved', 'pending', 'suspended']).optional(),
});

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Precisas de iniciar sessão.' }, { status: 401 });

    const listing = await prisma.listing.findUnique({ where: { id: params.id } });
    if (!listing) return NextResponse.json({ error: 'Anúncio não encontrado.' }, { status: 404 });

    const isOwner = listing.hostId === user.id;
    if (!isOwner && !user.isAdmin) {
      return NextResponse.json({ error: 'Não tens permissão para alterar este anúncio.' }, { status: 403 });
    }

    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 });
    }
    const { pricePerNight, status } = parsed.data;
    if (pricePerNight === undefined && status === undefined) {
      return NextResponse.json({ error: 'Nada para actualizar.' }, { status: 400 });
    }

    if (status && !user.isAdmin) {
      // Anfitrião pode pausar (approved -> suspended) e republicar um anúncio pausado
      // (suspended -> approved). Aprovar um anúncio novo (pending) é só da moderação.
      const allowed =
        (listing.status === 'approved' && status === 'suspended') ||
        (listing.status === 'suspended' && status === 'approved');
      if (!allowed) {
        return NextResponse.json({ error: 'Essa alteração de estado exige moderação.' }, { status: 403 });
      }
    }

    const updated = await prisma.listing.update({
      where: { id: params.id },
      data: {
        ...(pricePerNight !== undefined ? { pricePerNight } : {}),
        ...(status !== undefined ? { status } : {}),
      },
    });
    return NextResponse.json({ listing: serializeListing(updated, true) });
  } catch (e) {
    console.error('PATCH /api/listings/[id]', e);
    return NextResponse.json({ error: 'Não foi possível actualizar o anúncio.' }, { status: 500 });
  }
}
