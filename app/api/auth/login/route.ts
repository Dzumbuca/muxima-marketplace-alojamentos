import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@/lib/server/prisma';
import { createSession, toSessionUser } from '@/lib/server/auth';

const schema = z.object({
  email: z.string().trim().min(1, 'Indica o email.'),
  password: z.string().min(1, 'Indica a palavra-passe.'),
});

export async function POST(req: Request) {
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Dados inválidos.' }, { status: 400 });
    }
    const { email, password } = parsed.data;
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) {
      return NextResponse.json({ error: 'Não existe uma conta com esse email.' }, { status: 401 });
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return NextResponse.json({ error: 'Palavra-passe incorrecta.' }, { status: 401 });
    }
    await createSession(user.id);
    return NextResponse.json({ user: toSessionUser(user) });
  } catch (e) {
    console.error('POST /api/auth/login', e);
    return NextResponse.json({ error: 'Não foi possível iniciar sessão.' }, { status: 500 });
  }
}
