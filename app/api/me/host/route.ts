import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/server/prisma';
import { getSessionUser, toSessionUser } from '@/lib/server/auth';

const schema = z.object({
  legalName: z.string().trim().min(5, 'Indica o nome legal completo.'),
  phone: z.string().trim().optional().default(''),
});

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Precisas de iniciar sessão.' }, { status: 401 });
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Dados inválidos.' }, { status: 400 });
    }
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        isHost: true,
        legalName: parsed.data.legalName,
        phone: parsed.data.phone || null,
        hostSince: String(new Date().getFullYear()),
      },
    });
    return NextResponse.json({ user: toSessionUser(updated) });
  } catch (e) {
    console.error('POST /api/me/host', e);
    return NextResponse.json({ error: 'Não foi possível activar a conta de anfitrião.' }, { status: 500 });
  }
}
