import { NextResponse } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { getSessionUser } from '@/lib/server/auth';

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Precisas de iniciar sessão.' }, { status: 401 });

    const block = await prisma.dateBlock.findUnique({ where: { id: params.id }, include: { listing: true } });
    if (!block) return NextResponse.json({ error: 'Bloqueio não encontrado.' }, { status: 404 });
    if (block.listing.hostId !== user.id && !user.isAdmin) {
      return NextResponse.json({ error: 'Sem permissão.' }, { status: 403 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.calendarClaim.updateMany({ where: { blockId: block.id, active: true }, data: { active: false } });
      await tx.dateBlock.delete({ where: { id: block.id } });
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('DELETE /api/blocks/[id]', e);
    return NextResponse.json({ error: 'Não foi possível remover o bloqueio.' }, { status: 500 });
  }
}
