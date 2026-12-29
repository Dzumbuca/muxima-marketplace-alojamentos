import type { DateBlock, Listing, Review, User } from '../types';
import { addDays, todayISO } from '../lib/dates';

const img = (id: string) => `https://images.unsplash.com/photo-${id}?q=80&w=1400&auto=format&fit=crop`;

export const PROVINCES: Record<string, string[]> = {
  Luanda: ['Ingombota', 'Maianga', 'Cazenga', 'Viana', 'Kilamba', 'Talatona', 'Belas', 'Sambizanga'],
  Benguela: ['Benguela', 'Lobito', 'Catumbela', 'Benguela (Baía)'],
  'Huíla': ['Lubango', 'Matala', 'Chibia'],
  Huambo: ['Huambo', 'Caála', 'Londuimbali'],
  Cabinda: ['Cabinda', 'Buco-Zau', 'Cacongo'],
  Namibe: ['Namibe', 'Moçâmedes', 'Tômbwa'],
  Malanje: ['Malanje', 'Cacuso'],
  'Bié': ['Kuito', 'Andulo'],
};

export const ALL_AMENITIES = [
  'Wi-Fi rápido', 'Ar condicionado', 'Cozinha equipada', 'Máquina de lavar',
  'Estacionamento', 'Gerador', 'Segurança 24h', 'Piscina', 'TV', 'Água quente',
  'Espaço de trabalho', 'Berço disponível',
];

export const SEED_USERS: User[] = [
  {
    id: 'u_guest_demo', name: 'Ana Beatriz dos Santos', email: 'hospede@demo.ao',
    password: 'demo123', phone: '+244 923 000 001', isHost: false,
  },
  {
    id: 'u_host_demo', name: 'Carlos Manuel Ferreira', email: 'anfitriao@demo.ao',
    password: 'demo123', phone: '+244 923 000 002', isHost: true,
    legalName: 'Carlos Manuel Ferreira', hostSince: '2023',
  },
  {
    id: 'u_admin', name: 'Administração ONDJANGO', email: 'admin@ondjango.ao',
    password: 'demo123', isHost: false, isAdmin: true,
  },
  {
    id: 'u_host2', name: 'Luísa Domingos', email: 'luisa@demo.ao',
    password: 'demo123', phone: '+244 935 000 003', isHost: true,
    legalName: 'Luísa Domingos', hostSince: '2022',
  },
  {
    id: 'u_host3', name: 'João Miguel Torres', email: 'joao@demo.ao',
    password: 'demo123', phone: '+244 941 000 004', isHost: true,
    legalName: 'João Miguel Torres', hostSince: '2024',
  },
];

const HOST_DEMO = 'u_host_demo';
const HOST2 = 'u_host2';
const HOST3 = 'u_host3';

export const SEED_LISTINGS: Listing[] = [
  {
    id: 'l1', title: 'Apartamento luminoso na Maianga com varanda',
    type: 'Apartamento', province: 'Luanda', municipality: 'Maianga', zone: 'Maianga — perto da marginal',
    exactAddress: 'Rua Amílcar Cabral 42, Maianga, Luanda (endereço exacto partilhado após confirmação)',
    pricePerNight: 45000, cleaningFee: 12000, extraGuestFee: 8000, includedGuests: 2,
    maxGuests: 5, bedrooms: 2, bathrooms: 2,
    amenities: ['Wi-Fi rápido', 'Ar condicionado', 'Cozinha equipada', 'Estacionamento', 'Gerador', 'Segurança 24h', 'TV', 'Água quente'],
    photos: [img('1522708323590-d24dbb6b0267'), img('1560448204-e02f11c3d0e2'), img('1556912167-f556f1f39fdf'), img('1616594039964-ae9021a400a0')],
    description: 'Apartamento T2 renovado, sala ampla com luz natural, varanda virada a poente e cozinha totalmente equipada. A 6 minutos da marginal e de cafés da Maianga. Ideal para famílias e estadias de trabalho.',
    checkInTime: '14:00', checkOutTime: '11:00', minNights: 1, maxNights: 30,
    hostId: HOST_DEMO, hostName: 'Carlos Ferreira', hostSince: 2023,
    rating: 4.92, reviewsCount: 87, status: 'approved', featured: true,
  },
  {
    id: 'l2', title: 'Villa com piscina em Talatona — jardim e sossego',
    type: 'Villa', province: 'Luanda', municipality: 'Talatona', zone: 'Talatona — zona residencial',
    exactAddress: 'Condomínio Palmar, Talatona, Luanda (endereço exacto partilhado após confirmação)',
    pricePerNight: 185000, cleaningFee: 45000, extraGuestFee: 20000, includedGuests: 4,
    maxGuests: 10, bedrooms: 4, bathrooms: 4,
    amenities: ['Wi-Fi rápido', 'Ar condicionado', 'Cozinha equipada', 'Máquina de lavar', 'Estacionamento', 'Gerador', 'Segurança 24h', 'Piscina', 'TV', 'Água quente', 'Espaço de trabalho'],
    photos: [img('1512917774080-9991f1c4c750'), img('1600607687939-ce8a6c25118c'), img('1600566753190-17f0baa2a6c3'), img('1600210492486-724fe5c67fb0')],
    description: 'Villa T4 com piscina privativa, jardim amplo, sala de estar e jantar generosas e suite principal com closet. Condomínio fechado com segurança 24h. Perfeita para grupos, celebrações tranquilas e estadias longas.',
    checkInTime: '14:00', checkOutTime: '11:00', minNights: 2, maxNights: 30,
    hostId: HOST2, hostName: 'Luísa Domingos', hostSince: 2022,
    rating: 4.98, reviewsCount: 41, status: 'approved', featured: true,
  },
  {
    id: 'l3', title: 'Estúdio acolhedor na Ingombota, a pé do centro',
    type: 'Estúdio', province: 'Luanda', municipality: 'Ingombota', zone: 'Ingombota — Baixa de Luanda',
    exactAddress: 'Av. 4 de Fevereiro, Ingombota, Luanda (endereço exacto partilhado após confirmação)',
    pricePerNight: 28000, cleaningFee: 8000, extraGuestFee: 5000, includedGuests: 1,
    maxGuests: 2, bedrooms: 1, bathrooms: 1,
    amenities: ['Wi-Fi rápido', 'Ar condicionado', 'Cozinha equipada', 'TV', 'Água quente', 'Espaço de trabalho'],
    photos: [img('1502672260266-1c1ef2d93688'), img('1522771739844-6a9f6d5f14af'), img('1484154218962-a197022b5858'), img('1595526114035-0d45ed16cfbf')],
    description: 'Estúdio compacto e bem aproveitado no coração da Ingombota: cama queen, kitchenette, secretária e muita luz. A menos de 10 minutos a pé de bancos, restaurantes e da Fortaleza.',
    checkInTime: '14:00', checkOutTime: '11:00', minNights: 1, maxNights: 30,
    hostId: HOST_DEMO, hostName: 'Carlos Ferreira', hostSince: 2023,
    rating: 4.71, reviewsCount: 132, status: 'approved',
  },
  {
    id: 'l4', title: 'Casa familiar no Kilamba com quintal',
    type: 'Casa', province: 'Luanda', municipality: 'Kilamba', zone: 'Kilamba — KK5000',
    exactAddress: 'Bloco K, Kilamba, Luanda (endereço exacto partilhado após confirmação)',
    pricePerNight: 62000, cleaningFee: 15000, extraGuestFee: 10000, includedGuests: 3,
    maxGuests: 7, bedrooms: 3, bathrooms: 2,
    amenities: ['Wi-Fi rápido', 'Ar condicionado', 'Cozinha equipada', 'Máquina de lavar', 'Estacionamento', 'Gerador', 'TV', 'Água quente', 'Berço disponível'],
    photos: [img('1568605114967-8130f3a36994'), img('1600585154340-be6161a56a0c'), img('1598928506311-c55ded91a20c'), img('1616486338812-3dadae4b4ace')],
    description: 'Casa T3 espaçosa no Kilamba, com quintal, sala família e cozinha grande. Bairro calmo, com mercado e escolas por perto. Boa para famílias numerosas e estadias de média duração.',
    checkInTime: '14:00', checkOutTime: '11:00', minNights: 1, maxNights: 30,
    hostId: HOST3, hostName: 'João Torres', hostSince: 2024,
    rating: 4.83, reviewsCount: 58, status: 'approved',
  },
  {
    id: 'l5', title: 'Apartamento frente à baía no Lobito',
    type: 'Apartamento', province: 'Benguela', municipality: 'Lobito', zone: 'Lobito — Restinga / marginal',
    exactAddress: 'Marginal do Lobito, Benguela (endereço exacto partilhado após confirmação)',
    pricePerNight: 52000, cleaningFee: 14000, extraGuestFee: 9000, includedGuests: 2,
    maxGuests: 6, bedrooms: 3, bathrooms: 2,
    amenities: ['Wi-Fi rápido', 'Ar condicionado', 'Cozinha equipada', 'Estacionamento', 'TV', 'Água quente', 'Espaço de trabalho'],
    photos: [img('1493809842364-78817add7ffb'), img('1560185127-6ed189bf02f4'), img('1615874959474-d609969a20ed'), img('1556912167-f556f1f39fdf')],
    description: 'T3 com varanda ampla sobre a baía do Lobito, sala com vista mar e três quartos. Acorda com o nascer do sol sobre a Restinga e termina o dia a ver os barcos. Estacionamento no edifício.',
    checkInTime: '14:00', checkOutTime: '11:00', minNights: 1, maxNights: 30,
    hostId: HOST2, hostName: 'Luísa Domingos', hostSince: 2022,
    rating: 4.89, reviewsCount: 64, status: 'approved', featured: true,
  },
  {
    id: 'l6', title: 'Casa de praia na Baía Farta, Benguela',
    type: 'Casa', province: 'Benguela', municipality: 'Benguela', zone: 'Baía Farta — zona de praia',
    exactAddress: 'Estrada da Baía Farta, Benguela (endereço exacto partilhado após confirmação)',
    pricePerNight: 78000, cleaningFee: 20000, extraGuestFee: 12000, includedGuests: 4,
    maxGuests: 8, bedrooms: 3, bathrooms: 3,
    amenities: ['Wi-Fi rápido', 'Ar condicionado', 'Cozinha equipada', 'Estacionamento', 'Gerador', 'TV', 'Água quente'],
    photos: [img('1494526585095-c41746248156'), img('1580587771525-78bdbff3a8b2'), img('1505693416388-ac5ce068fe85'), img('1586023492125-27b2c045efd7')],
    description: 'Casa T3 a dois minutos da praia da Baía Farta, com terraço, rede de sombra e quartos frescos. O plano perfeito: praia de manhã, peixe fresco ao almoço, pôr-do-sol no terraço.',
    checkInTime: '14:00', checkOutTime: '11:00', minNights: 2, maxNights: 30,
    hostId: HOST_DEMO, hostName: 'Carlos Ferreira', hostSince: 2023,
    rating: 4.77, reviewsCount: 39, status: 'approved',
  },
  {
    id: 'l7', title: 'Quarto sereno no Lubango com vista serra',
    type: 'Quarto', province: 'Huíla', municipality: 'Lubango', zone: 'Lubango — centro / Sé',
    exactAddress: 'Rua de Angola, Lubango, Huíla (endereço exacto partilhado após confirmação)',
    pricePerNight: 18000, cleaningFee: 6000, extraGuestFee: 0, includedGuests: 1,
    maxGuests: 2, bedrooms: 1, bathrooms: 1,
    amenities: ['Wi-Fi rápido', 'Água quente', 'TV', 'Espaço de trabalho'],
    photos: [img('1595526114035-0d45ed16cfbf'), img('1502672260266-1c1ef2d93688'), img('1540518614846-7eded433c457'), img('1522771739844-6a9f6d5f14af')],
    description: 'Quarto privado em casa acolhedora no Lubango, casa de banho privativa e vista para a serra ao acordar. Casa de hóspedes tranquila, ideal para quem visita a Huíla a trabalho ou em turismo pela Tundavala.',
    checkInTime: '14:00', checkOutTime: '11:00', minNights: 1, maxNights: 30,
    hostId: HOST3, hostName: 'João Torres', hostSince: 2024,
    rating: 4.65, reviewsCount: 73, status: 'approved',
  },
  {
    id: 'l8', title: 'Apartamento moderno no Lubango — T2 central',
    type: 'Apartamento', province: 'Huíla', municipality: 'Lubango', zone: 'Lubango — Cidade Alta',
    exactAddress: 'Av. Ho Chi Min, Lubango, Huíla (endereço exacto partilhado após confirmação)',
    pricePerNight: 38000, cleaningFee: 10000, extraGuestFee: 7000, includedGuests: 2,
    maxGuests: 4, bedrooms: 2, bathrooms: 2,
    amenities: ['Wi-Fi rápido', 'Ar condicionado', 'Cozinha equipada', 'Estacionamento', 'Gerador', 'TV', 'Água quente', 'Espaço de trabalho'],
    photos: [img('1560448204-e02f11c3d0e2'), img('1631679706909-1844bbd07221'), img('1616594039964-ae9021a400a0'), img('1484154218962-a197022b5858')],
    description: 'T2 moderno na Cidade Alta do Lubango, cozinha equipada, lavandaria e secretária com vista. A pé de restaurantes, bancos e da Sé. Clima fresco de planalto, mesmo no verão.',
    checkInTime: '14:00', checkOutTime: '11:00', minNights: 1, maxNights: 30,
    hostId: HOST2, hostName: 'Luísa Domingos', hostSince: 2022,
    rating: 4.84, reviewsCount: 51, status: 'approved',
  },
  {
    id: 'l9', title: 'Casa do planalto no Huambo — jardim e lareira',
    type: 'Casa', province: 'Huambo', municipality: 'Huambo', zone: 'Huambo — Cidade Alta',
    exactAddress: 'Bairro do São Pedro, Huambo (endereço exacto partilhado após confirmação)',
    pricePerNight: 44000, cleaningFee: 12000, extraGuestFee: 8000, includedGuests: 2,
    maxGuests: 6, bedrooms: 3, bathrooms: 2,
    amenities: ['Wi-Fi rápido', 'Cozinha equipada', 'Máquina de lavar', 'Estacionamento', 'TV', 'Água quente', 'Berço disponível'],
    photos: [img('1570129477492-45c003edd2be'), img('1600047509807-ba8fca'), img('1598928506311-c55ded91a20c'), img('1600210492486-724fe5c67fb0')],
    description: 'Casa T3 no planalto do Huambo com jardim florido, sala com lareira para as noites frescas e cozinha rústica e equipada. Silêncio, ar puro e hospitalidade do planalto.',
    checkInTime: '14:00', checkOutTime: '11:00', minNights: 1, maxNights: 30,
    hostId: HOST3, hostName: 'João Torres', hostSince: 2024,
    rating: 4.76, reviewsCount: 44, status: 'approved',
  },
  {
    id: 'l10', title: 'Estúdio com vista mar em Cabinda',
    type: 'Estúdio', province: 'Cabinda', municipality: 'Cabinda', zone: 'Cabinda — marginal',
    exactAddress: 'Marginal de Cabinda (endereço exacto partilhado após confirmação)',
    pricePerNight: 34000, cleaningFee: 9000, extraGuestFee: 6000, includedGuests: 1,
    maxGuests: 3, bedrooms: 1, bathrooms: 1,
    amenities: ['Wi-Fi rápido', 'Ar condicionado', 'Cozinha equipada', 'Gerador', 'TV', 'Água quente'],
    photos: [img('1502672260266-1c1ef2d93688'), img('1560184897-ae75f418493e'), img('1556912167-f556f1f39fdf'), img('1522708323590-d24dbb6b0267')],
    description: 'Estúdio com varanda e vista mar na marginal de Cabinda. Cama queen, kitchenette e rede para a sesta da tarde. Ideal para estadias curtas de trabalho ou escapadinhas à costa.',
    checkInTime: '14:00', checkOutTime: '11:00', minNights: 1, maxNights: 30,
    hostId: HOST_DEMO, hostName: 'Carlos Ferreira', hostSince: 2023,
    rating: 4.69, reviewsCount: 33, status: 'approved',
  },
  {
    id: 'l11', title: 'Villa contemporânea em Belas — golfe e lagos',
    type: 'Villa', province: 'Luanda', municipality: 'Belas', zone: 'Belas — zona dos lagos',
    exactAddress: 'Belas, Luanda (endereço exacto partilhado após confirmação)',
    pricePerNight: 210000, cleaningFee: 50000, extraGuestFee: 25000, includedGuests: 4,
    maxGuests: 12, bedrooms: 5, bathrooms: 5,
    amenities: ['Wi-Fi rápido', 'Ar condicionado', 'Cozinha equipada', 'Máquina de lavar', 'Estacionamento', 'Gerador', 'Segurança 24h', 'Piscina', 'TV', 'Água quente', 'Espaço de trabalho'],
    photos: [img('1600585154340-be6161a56a0c'), img('1600607687920-4e2a09cf159d'), img('1512917774080-9991f1c4c750'), img('1416331108676-a22ccb276e35')],
    description: 'Villa T5 de linhas contemporâneas entre os lagos de Belas: amplo deck, piscina, cinema em casa e cinco suites. Para famílias grandes e grupos que querem espaço e privacidade perto de Luanda.',
    checkInTime: '14:00', checkOutTime: '11:00', minNights: 2, maxNights: 30,
    hostId: HOST2, hostName: 'Luísa Domingos', hostSince: 2022,
    rating: 4.95, reviewsCount: 28, status: 'approved', featured: true,
  },
  {
    id: 'l12', title: 'Apartamento tranquilo em Viana — T2',
    type: 'Apartamento', province: 'Luanda', municipality: 'Viana', zone: 'Viana — Estalagem',
    exactAddress: 'Estalagem, Viana, Luanda (endereço exacto partilhado após confirmação)',
    pricePerNight: 25000, cleaningFee: 7000, extraGuestFee: 4000, includedGuests: 2,
    maxGuests: 4, bedrooms: 2, bathrooms: 1,
    amenities: ['Wi-Fi rápido', 'Ar condicionado', 'Cozinha equipada', 'Estacionamento', 'Gerador', 'TV', 'Água quente'],
    photos: [img('1493809842364-78817add7ffb'), img('1560185009-5bf9f2849488'), img('1615874959474-d609969a20ed'), img('1484154218962-a197022b5858')],
    description: 'T2 prático e arrumado na Estalagem, Viana, com boa luz, cozinha equipada e estacionamento. Excelente relação qualidade-preço para quem trabalha ou visita família em Luanda.',
    checkInTime: '14:00', checkOutTime: '11:00', minNights: 1, maxNights: 30,
    hostId: HOST3, hostName: 'João Torres', hostSince: 2024,
    rating: 4.58, reviewsCount: 96, status: 'approved',
  },
];

export const SEED_REVIEWS: Review[] = [
  { id: 'r1', listingId: 'l1', bookingId: 'seed-b1', authorName: 'Marta Q.', rating: 5, comment: 'Apartamento impecável, tal e qual as fotos. O anfitrião respondeu em minutos e deixou água e fruta à chegada.', createdAt: addDays(todayISO(), -21) },
  { id: 'r2', listingId: 'l1', bookingId: 'seed-b2', authorName: 'Kevin M.', rating: 5, comment: 'Trabalhei daqui duas semanas. Wi-Fi excelente e silêncio absoluto à noite. Recomendo muito.', createdAt: addDays(todayISO(), -9) },
  { id: 'r3', listingId: 'l2', bookingId: 'seed-b3', authorName: 'Família Ribeiro', rating: 5, comment: 'A villa é ainda melhor ao vivo. Piscina limpa todos os dias e a Luísa foi de uma atenção rara.', createdAt: addDays(todayISO(), -16) },
  { id: 'r4', listingId: 'l5', bookingId: 'seed-b4', authorName: 'Daniel K.', rating: 5, comment: 'Vista mar incrível ao pequeno-almoço. Localização perfeita para explorar o Lobito e a Restinga.', createdAt: addDays(todayISO(), -12) },
  { id: 'r5', listingId: 'l3', bookingId: 'seed-b5', authorName: 'Sónia A.', rating: 4, comment: 'Pequeno mas muito bem pensado. Tudo a pé no centro. Só senti falta de um pouco mais de espaço para malas.', createdAt: addDays(todayISO(), -30) },
  { id: 'r6', listingId: 'l8', bookingId: 'seed-b6', authorName: 'Pedro N.', rating: 5, comment: 'Noites frescas do Lubango, apartamento quente e confortável. Check-in muito simples.', createdAt: addDays(todayISO(), -7) },
];

/** Bloqueios de exemplo (reservas de terceiros / manutenção) relativos a hoje. */
export function getSeedBlocks(): DateBlock[] {
  const t = todayISO();
  const specs: Array<[string, number, number, string]> = [
    ['l1', 9, 13, 'Reserva confirmada (exemplo)'],
    ['l2', 4, 11, 'Reserva confirmada (exemplo)'],
    ['l5', 15, 19, 'Reserva confirmada (exemplo)'],
    ['l8', 2, 5, 'Manutenção programada'],
    ['l11', 20, 27, 'Reserva confirmada (exemplo)'],
    ['l4', 6, 10, 'Reserva confirmada (exemplo)'],
    ['l10', 11, 14, 'Reserva confirmada (exemplo)'],
  ];
  return specs.map(([listingId, from, to, reason], i) => ({
    id: `seed-block-${i}`, listingId, start: addDays(t, from), end: addDays(t, to), reason,
  }));
}

export const SEED_BOOKINGS = [
  {
    id: 'seed-b1', listingId: 'l1', guestId: 'u_guest_demo', guestName: 'Ana Beatriz dos Santos',
    hostId: 'u_host_demo', checkIn: addDays(todayISO(), -30), checkOut: addDays(todayISO(), -26),
    guests: 2, nights: 4, breakdown: { nights: 4, nightlyTotal: 180000, extraGuestsTotal: 0, cleaningFee: 12000, lengthDiscount: 0, serviceFee: 19200, total: 211200 },
    status: 'completed' as const, paymentMethod: 'Multicaixa Express', createdAt: addDays(todayISO(), -35),
  },
  {
    id: 'seed-b2', listingId: 'l3', guestId: 'u_guest_demo', guestName: 'Ana Beatriz dos Santos',
    hostId: 'u_host_demo', checkIn: addDays(todayISO(), 5), checkOut: addDays(todayISO(), 8),
    guests: 1, nights: 3, breakdown: { nights: 3, nightlyTotal: 84000, extraGuestsTotal: 0, cleaningFee: 8000, lengthDiscount: 0, serviceFee: 9200, total: 101200 },
    status: 'confirmed' as const, paymentMethod: 'Referência bancária', createdAt: addDays(todayISO(), -2),
  },
  {
    id: 'seed-b3', listingId: 'l5', guestId: 'u_guest_demo', guestName: 'Ana Beatriz dos Santos',
    hostId: 'u_host2', checkIn: addDays(todayISO(), 12), checkOut: addDays(todayISO(), 16),
    guests: 3, nights: 4, breakdown: { nights: 4, nightlyTotal: 208000, extraGuestsTotal: 27000, cleaningFee: 14000, lengthDiscount: 0, serviceFee: 24900, total: 273900 },
    status: 'pending_payment' as const, holdExpiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(), createdAt: todayISO(),
  },
];

export const SEED_NOTIFICATIONS = [
  { id: 'n1', userId: 'u_guest_demo', text: 'Pagamento confirmado. A tua reserva está confirmada — o endereço exacto já está disponível nas tuas reservas.', createdAt: addDays(todayISO(), -2), read: true, kind: 'payment_confirmed' },
  { id: 'n2', userId: 'u_guest_demo', text: 'A reserva de Ana Beatriz dos Santos foi concluída. As datas foram libertadas.', createdAt: addDays(todayISO(), -26), read: true, kind: 'booking_cancelled' },
  { id: 'n3', userId: 'u_host_demo', text: 'Nova reserva confirmada: Ana Beatriz dos Santos paga 101200 Kz. Vê os detalhes no painel de anfitrião.', createdAt: addDays(todayISO(), -2), read: false, kind: 'booking_confirmed' },
  { id: 'n4', userId: 'u_admin', text: 'Novo anúncio pendente de moderação: Apartamento luminoso na Maianga.', createdAt: addDays(todayISO(), -1), read: false, kind: 'moderation_pending' },
];

export const SEED_FAVORITES = [
  { userId: 'u_guest_demo', listingId: 'l1' },
  { userId: 'u_guest_demo', listingId: 'l5' },
  { userId: 'u_guest_demo', listingId: 'l11' },
];
export const PHOTO_PRESETS: string[] = [
  img('1522708323590-d24dbb6b0267'), img('1560448204-e02f11c3d0e2'), img('1502672260266-1c1ef2d93688'),
  img('1493809842364-78817add7ffb'), img('1600585154340-be6161a56a0c'), img('1512917774080-9991f1c4c750'),
  img('1568605114967-8130f3a36994'), img('1580587771525-78bdbff3a8b2'), img('1616486338812-3dadae4b4ace'),
  img('1598928506311-c55ded91a20c'), img('1556912167-f556f1f39fdf'), img('1522771739844-6a9f6d5f14af'),
];
