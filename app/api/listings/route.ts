import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/server/prisma';
import { getSessionUser } from '@/lib/server/auth';
import { serializeListing } from '@/lib/server/serialize';

const TYPES = ['Apartamento', 'Casa', 'Estúdio', 'Quarto', 'Villa'] as const;

const schema = z.object({
  title: z.string().trim().min(8, 'Dá um título claro ao anúncio (mín. 8 caracteres).'),
  type: z.enum(TYPES),
  province: z.string().trim().min(1),
  municipality: z.string().trim().min(1),
  zone: z.string().trim().default(''),
  exactAddress: z.string().trim().min(3, 'Indica a morada exacta.'),
  pricePerNight: z.coerce.number().int().min(5000, 'Preço por noite demasiado baixo (mínimo 5.000 Kz).'),
  cleaningFee: z.coerce.number().int().min(0).default(0),
  extraGuestFee: z.coerce.number().int().min(0).default(0),
  includedGuests: z.coerce.number().int().min(1).default(1),
  maxGuests: z.coerce.number().int().min(1),
  bedrooms: z.coerce.number().int().min(0).default(0),
  bathrooms: z.coerce.number().int().min(1).default(1),
  amenities: z.array(z.string()).default([]),
  photos: z.array(z.string().url()).min(1, 'Escolhe pelo menos uma fotografia.'),
  description: z.string().trim().default('Anúncio criado pelo anfitrião.'),
  checkInTime: z.string().trim().default('14:00'),
  checkOutTime: z.string().trim().default('11:00'),
  minNights: z.coerce.number().int().min(1).default(1),
  maxNights: z.coerce.number().int().min(1).default(30),
});

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Precisas de iniciar sessão.' }, { status: 401 });
    if (!user.isHost && !user.isAdmin) {
      return NextResponse.json({ error: 'Activa primeiro a tua conta de anfitrião.' }, { status: 403 });
    }
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Dados inválidos.' }, { status: 400 });
    }
    const d = parsed.data;
    if (d.maxGuests < d.includedGuests) {
      return NextResponse.json({ error: 'O máximo de hóspedes deve ser ≥ aos hóspedes incluídos.' }, { status: 400 });
    }
    const listing = await prisma.listing.create({
      data: {
        ...d,
        zone: d.zone || `${d.municipality}, ${d.province}`,
        hostId: user.id,
        hostName: user.name,
        hostSince: new Date().getFullYear(),
        rating: 0,
        reviewsCount: 0,
        status: 'pending',
      },
    });
    return NextResponse.json({ listing: serializeListing(listing, true) }, { status: 201 });
  } catch (e) {
    console.error('POST /api/listings', e);
    return NextResponse.json({ error: 'Não foi possível criar o anúncio.' }, { status: 500 });
  }
}
