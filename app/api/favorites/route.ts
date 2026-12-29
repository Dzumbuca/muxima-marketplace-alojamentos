import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/server/prisma';
import { getSessionUser } from '@/lib/server/auth';

const schema = z.object({ listingId: z.string().min(1) });

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Precisas de iniciar sessão.' }, { status: 401 });

    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 });
    const { listingId } = parsed.data;

    const listing = await prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing || listing.status !== 'approved') {
      return NextResponse.json({ error: 'Anúncio não encontrado.' }, { status: 404 });
    }

    const existing = await prisma.favorite.findUnique({
      where: { userId_listingId: { userId: user.id, listingId } },
    });
    if (existing) {
      await prisma.favorite.delete({ where: { userId_listingId: { userId: user.id, listingId } } });
      return NextResponse.json({ favorite: false });
    }
    await prisma.favorite.create({ data: { userId: user.id, listingId } });
    return NextResponse.json({ favorite: true });
  } catch (e) {
    console.error('POST /api/favorites', e);
    return NextResponse.json({ error: 'Não foi possível actualizar os favoritos.' }, { status: 500 });
  }
}
