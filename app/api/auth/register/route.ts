import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@/lib/server/prisma';
import { createSession, toSessionUser } from '@/lib/server/auth';

const schema = z.object({
  name: z.string().trim().min(2, 'Indica o teu nome.'),
  email: z.string().trim().email('Email inválido.'),
  password: z.string().min(6, 'Usa uma palavra-passe com pelo menos 6 caracteres.'),
});

export async function POST(req: Request) {
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Dados inválidos.' }, { status: 400 });
    }
    const { name, email, password } = parsed.data;
    const normalized = email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email: normalized } });
    if (existing) {
      return NextResponse.json({ error: 'Já existe uma conta com esse email. Tenta entrar.' }, { status: 409 });
    }
    const user = await prisma.user.create({
      data: { name, email: normalized, passwordHash: await bcrypt.hash(password, 10) },
    });
    await createSession(user.id);
    return NextResponse.json({ user: toSessionUser(user) });
  } catch (e) {
    console.error('POST /api/auth/register', e);
    return NextResponse.json({ error: 'Não foi possível criar a conta.' }, { status: 500 });
  }
}
