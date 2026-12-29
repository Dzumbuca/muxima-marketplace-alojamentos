'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Booking, Listing, SearchFilters } from './types';
import { useStore } from './lib/store';
import { formatAOA, formatDate, nightsBetween, todayISO, addDays } from './lib/dates';
import { calculatePrice, validateStay, HOLD_MINUTES } from './lib/pricing';
import { ALL_AMENITIES, PROVINCES } from './data/seed';
import Header from './components/Header';
import ListingCard from './components/ListingCard';
import Calendar from './components/Calendar';
import { AuthModal, CompareModal, PaymentModal } from './components/Modals';
import Trips from './components/Trips';
import HostDashboard from './components/HostDashboard';

type View = 'home' | 'detail' | 'trips' | 'favorites' | 'host';

const TYPES = ['Todos', 'Apartamento', 'Casa', 'Estúdio', 'Quarto', 'Villa'];
const PRICE_OPTIONS = [
  { label: 'Qualquer preço', value: 10000000 },
  { label: 'Até 30.000 Kz/noite', value: 30000 },
  { label: 'Até 50.000 Kz/noite', value: 50000 },
  { label: 'Até 80.000 Kz/noite', value: 80000 },
  { label: 'Até 150.000 Kz/noite', value: 150000 },
  { label: 'Acima de 150.000 Kz', value: 0 },
];

const defaultFilters = (): SearchFilters => ({
  province: '', municipality: '', checkIn: addDays(todayISO(), 7), checkOut: addDays(todayISO(), 10),
  guests: 2, maxPrice: 10000000, type: 'Todos', minBedrooms: 0, amenities: [], query: '', sort: 'recommended',
});

interface ReservePayload { listing: Listing; checkIn: string; checkOut: string; guests: number }

export default function App() {
  const store = useStore();
  const { currentUser, listings, bookings, favorites, isAvailable, createBooking, toast } = store;
  const [view, setView] = useState<View>('home');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filters, setFilters] = useState<SearchFilters>(defaultFilters);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [authOpen, setAuthOpen] = useState(false);
  const [paymentBookingId, setPaymentBookingId] = useState<string | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const pendingReserve = useRef<ReservePayload | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const publicListings = useMemo(() => listings.filter((l) => l.status === 'approved'), [listings]);

  const filtered = useMemo(() => {
    let list = [...publicListings];
    const f = filters;
    if (f.province) list = list.filter((l) => l.province === f.province);
    if (f.municipality) list = list.filter((l) => l.municipality === f.municipality);
    if (f.type !== 'Todos') list = list.filter((l) => l.type === f.type);
    if (f.maxPrice === 0) list = list.filter((l) => l.pricePerNight > 150000);
    else if (f.maxPrice < 10000000) list = list.filter((l) => l.pricePerNight <= f.maxPrice);
    if (f.minBedrooms > 0) list = list.filter((l) => l.bedrooms >= f.minBedrooms);
    if (f.guests > 0) list = list.filter((l) => l.maxGuests >= f.guests);
    if (f.amenities.length) list = list.filter((l) => f.amenities.every((a) => l.amenities.includes(a)));
    if (f.query.trim()) {
      const q = f.query.trim().toLowerCase();
      list = list.filter((l) => `${l.title} ${l.zone} ${l.municipality} ${l.province}`.toLowerCase().includes(q));
    }
    if (f.checkIn && f.checkOut && f.checkIn < f.checkOut) {
      list = list.filter((l) => isAvailable(l.id, f.checkIn, f.checkOut));
    }
    switch (f.sort) {
      case 'price-asc': list.sort((a, b) => a.pricePerNight - b.pricePerNight); break;
      case 'price-desc': list.sort((a, b) => b.pricePerNight - a.pricePerNight); break;
      case 'rating': list.sort((a, b) => b.rating - a.rating); break;
      default: list.sort((a, b) => (b.rating * Math.log10(b.reviewsCount + 1)) - (a.rating * Math.log10(a.reviewsCount + 1)));
    }
    return list;
  }, [publicListings, filters, isAvailable]);

  const avgRating = publicListings.length
    ? (publicListings.reduce((s, l) => s + l.rating, 0) / publicListings.length).toFixed(2) : '—';
  const provinceCount = new Set(publicListings.map((l) => l.province)).size;

  function navigate(v: string) {
    setView(v as View);
    window.scrollTo({ top: 0 });
  }

  function openListing(id: string) {
    setSelectedId(id);
    setView('detail');
    window.scrollTo({ top: 0 });
  }

  function toggleCompare(id: string) {
    setCompareIds((ids) => {
      if (ids.includes(id)) return ids.filter((x) => x !== id);
      if (ids.length >= 3) { toast('Podes comparar até 3 alojamentos. Remove um para adicionar outro.', 'err'); return ids; }
      return [...ids, id];
    });
  }

  function scrollToResults() {
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function executeReserve(payload: ReservePayload) {
    const { listing, checkIn, checkOut, guests } = payload;
    const err = validateStay(listing, checkIn, checkOut, guests);
    if (err) { toast(err, 'err'); return; }
    if (!isAvailable(listing.id, checkIn, checkOut)) {
      toast('Essas datas acabaram de ficar ocupadas. Escolhe outras datas no calendário.', 'err');
      return;
    }
    const booking = await createBooking({ listingId: listing.id, checkIn, checkOut, guests });
    if (!booking) return;
    toast(`Datas bloqueadas por ${HOLD_MINUTES} minutos. Conclui o pagamento para confirmar.`, 'info');
    setPaymentBookingId(booking.id);
  }

  // após login, executar reserva pendente
  useEffect(() => {
    if (currentUser && pendingReserve.current) {
      const payload = pendingReserve.current;
      pendingReserve.current = null;
      void executeReserve(payload);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.id]);

  function requestReserve(payload: ReservePayload) {
    if (!currentUser) {
      pendingReserve.current = payload;
      setAuthOpen(true);
      toast('Entra ou cria conta para concluir a reserva.', 'info');
      return;
    }
    void executeReserve(payload);
  }

  const paymentBooking: Booking | null = paymentBookingId ? (bookings.find((b) => b.id === paymentBookingId) ?? null) : null;
  const paymentListing = paymentBooking ? listings.find((l) => l.id === paymentBooking.listingId) ?? null : null;
  const compareListings = compareIds.map((id) => listings.find((l) => l.id === id)).filter(Boolean) as Listing[];

  const selectedListing = selectedId ? listings.find((l) => l.id === selectedId) ?? null : null;

  const cardProps = {
    onOpen: openListing,
    onNeedAuth: () => setAuthOpen(true),
    onToggleCompare: toggleCompare,
  };

  return (
    <div className="app-shell">
      <Header view={view} onNavigate={navigate} onOpenAuth={() => setAuthOpen(true)} />

      {view === 'home' && (
        <>
          <section className="hero">
            <div className="hero-inner">
              <p className="hero-eyebrow">Angola · reserva instantânea · paga em Kz</p>
              <h1>Fica em casa, <em>longe de casa</em>,<br />em qualquer província.</h1>
              <p className="hero-sub">De Luanda ao Lubango: pesquisa por localização e datas, compara fotografias e preços finais — sem surpresas — e confirma em minutos.</p>

              <form className="search-pill" onSubmit={(e) => { e.preventDefault(); scrollToResults(); }}>
                <label className="search-field">
                  <span>Onde</span>
                  <select value={filters.province} onChange={(e) => setFilters({ ...filters, province: e.target.value, municipality: '' })}>
                    <option value="">Toda Angola</option>
                    {Object.keys(PROVINCES).map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </label>
                <label className="search-field">
                  <span>{filters.province ? 'Município' : 'Província'}</span>
                  <select value={filters.municipality} onChange={(e) => setFilters({ ...filters, municipality: e.target.value })} disabled={!filters.province}>
                    <option value="">{filters.province ? 'Todos' : 'Escolhe a província'}</option>
                    {filters.province && (PROVINCES[filters.province] ?? []).map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                </label>
                <label className="search-field">
                  <span>Entrada</span>
                  <input type="date" min={todayISO()} value={filters.checkIn} onChange={(e) => setFilters({ ...filters, checkIn: e.target.value })} />
                </label>
                <label className="search-field">
                  <span>Saída</span>
                  <input type="date" min={filters.checkIn || todayISO()} value={filters.checkOut} onChange={(e) => setFilters({ ...filters, checkOut: e.target.value })} />
                </label>
                <label className="search-field">
                  <span>Hóspedes</span>
                  <select value={filters.guests} onChange={(e) => setFilters({ ...filters, guests: Number(e.target.value) })}>
                    {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => <option key={n} value={n}>{n}{n === 10 ? '+' : ''}</option>)}
                  </select>
                </label>
                <button type="submit" className="btn-primary search-btn">Pesquisar</button>
              </form>

              <div className="hero-chips">
                <span>Destinos populares:</span>
                {['Luanda', 'Benguela', 'Huíla', 'Huambo', 'Cabinda'].map((p) => (
                  <button type="button" key={p} className="chip" onClick={() => { setFilters({ ...filters, province: p }); setTimeout(scrollToResults, 50); }}>{p}</button>
                ))}
              </div>

              {publicListings.length > 0 && (
              <div className="hero-stats">
                <div><strong>{publicListings.length}</strong><span>alojamentos publicados</span></div>
                <div><strong>{provinceCount}+</strong><span>províncias</span></div>
                <div><strong>★ {avgRating}</strong><span>avaliação média</span></div>
              </div>
            )}
            <div className="hero-cta-host">
              <p className="hero-sub" style={{ marginBottom: 12 }}>Tens um espaço disponível? Publica o teu alojamento e começa a receber reservas.</p>
              <button type="button" className="btn-primary btn-small" onClick={() => { if (!currentUser) { pendingReserve.current = null; setAuthOpen(true); } else { navigate('host'); } }}>
                Torna-te anfitrião
              </button>
            </div>
            </div>
          </section>

          <section className="trust-strip">
            <div>🔒 <strong>Hold de 15 minutos</strong> <span>as tuas datas ficam bloqueadas enquanto pagas</span></div>
            <div>🧾 <strong>Preço final transparente</strong> <span>limpeza e taxa incluídas antes de pagares</span></div>
            <div>📍 <strong>Morada exacta protegida</strong> <span>só a vês após reserva confirmada</span></div>
            <div>★ <strong>Avaliações recíprocas</strong> <span>publicadas até 14 dias após o check-out</span></div>
          </section>

          <main className="page-wrap" ref={resultsRef} id="resultados">
            <div className="results-head">
              <div>
                <h2>{filtered.length} {filtered.length === 1 ? 'alojamento disponível' : 'alojamentos disponíveis'}</h2>
                <p className="muted">
                  {filters.province ? `${filters.province}${filters.municipality ? ' · ' + filters.municipality : ''}` : 'Toda Angola'}
                  {filters.checkIn && filters.checkOut ? ` · ${formatDate(filters.checkIn)} → ${formatDate(filters.checkOut)} (${nightsBetween(filters.checkIn, filters.checkOut)} noites)` : ''}
                  {` · ${filters.guests} hóspede(s)`}
                </p>
              </div>
              <div className="results-controls">
                <input className="search-text" placeholder="Pesquisar por zona ou nome…" value={filters.query}
                  onChange={(e) => setFilters({ ...filters, query: e.target.value })} aria-label="Pesquisar texto" />
                <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value as SearchFilters['sort'] })} aria-label="Ordenar">
                  <option value="recommended">Recomendados</option>
                  <option value="rating">Melhor avaliação</option>
                  <option value="price-asc">Preço: mais baixo primeiro</option>
                  <option value="price-desc">Preço: mais alto primeiro</option>
                </select>
              </div>
            </div>

            <div className="filter-bar">
              <div className="type-chips">
                {TYPES.map((t) => (
                  <button type="button" key={t} className={filters.type === t ? 'chip active' : 'chip'}
                    onClick={() => setFilters({ ...filters, type: t })}>{t}</button>
                ))}
              </div>
              <div className="filter-actions">
                <select value={filters.maxPrice} onChange={(e) => setFilters({ ...filters, maxPrice: Number(e.target.value) })} aria-label="Preço máximo">
                  {PRICE_OPTIONS.map((o) => <option key={o.label} value={o.value}>{o.label}</option>)}
                </select>
                <select value={filters.minBedrooms} onChange={(e) => setFilters({ ...filters, minBedrooms: Number(e.target.value) })} aria-label="Quartos mínimos">
                  <option value={0}>Quartos: qualquer</option>
                  <option value={1}>1+ quartos</option><option value={2}>2+ quartos</option>
                  <option value={3}>3+ quartos</option><option value={4}>4+ quartos</option>
                </select>
                <button type="button" className={showMoreFilters ? 'btn-ghost active' : 'btn-ghost'} onClick={() => setShowMoreFilters((s) => !s)}>
                  Comodidades{filters.amenities.length ? ` (${filters.amenities.length})` : ''}
                </button>
                <button type="button" className="btn-ghost" onClick={() => { setFilters(defaultFilters()); toast('Filtros limpos.', 'info'); }}>Limpar filtros</button>
              </div>
            </div>
            {showMoreFilters && (
              <div className="amenity-filter">
                {ALL_AMENITIES.map((a) => (
                  <label key={a} className={filters.amenities.includes(a) ? 'chip-check selected' : 'chip-check'}>
                    <input type="checkbox" checked={filters.amenities.includes(a)}
                      onChange={() => setFilters({ ...filters, amenities: filters.amenities.includes(a) ? filters.amenities.filter((x) => x !== a) : [...filters.amenities, a] })} />
                    {a}
                  </label>
                ))}
              </div>
            )}

            {filtered.length === 0 ? (
              <div className="empty-state">
                <svg className="empty-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="48" height="48">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <h2>Nenhum alojamento com estes critérios</h2>
                <p>Tenta outras datas, um preço máximo maior ou remove algumas comodidades.</p>
                <button type="button" className="btn-primary" onClick={() => setFilters(defaultFilters())}>Limpar filtros</button>
              </div>
            ) : (
              <div className="listings-grid">
                {filtered.map((l) => (
                  <ListingCard key={l.id} listing={l} {...cardProps} compareSelected={compareIds.includes(l.id)} />
                ))}
              </div>
            )}
          </main>
        </>
      )}

      {view === 'detail' && selectedListing && (
        <DetailView
          listing={selectedListing}
          initial={{ checkIn: filters.checkIn, checkOut: filters.checkOut, guests: filters.guests }}
          onBack={() => navigate('home')}
          onNeedAuth={() => setAuthOpen(true)}
          onReserve={requestReserve}
        />
      )}
      {view === 'detail' && !selectedListing && (
        <main className="page-wrap"><button type="button" className="btn-ghost" onClick={() => navigate('home')}>← Voltar</button><p className="muted">Anúncio não encontrado.</p></main>
      )}

      {view === 'favorites' && (
        <main className="page-wrap">
          <h1 className="page-title">Os meus favoritos</h1>
          <p className="page-sub">Alojamentos que guardaste para mais tarde.</p>
          {favorites.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">♡</div><h2>Sem favoritos ainda</h2><p>Toca no coração de um alojamento para o guardares aqui.</p><button type="button" className="btn-primary" onClick={() => navigate('home')}>Explorar</button></div>
          ) : (
            <div className="listings-grid">
              {favorites.map((id) => listings.find((l) => l.id === id)).filter(Boolean).map((l) => (
                <ListingCard key={l!.id} listing={l!} {...cardProps} compareSelected={compareIds.includes(l!.id)} />
              ))}
            </div>
          )}
        </main>
      )}

      {view === 'trips' && (
        <Trips onOpenListing={openListing} onResumePayment={(b) => setPaymentBookingId(b.id)} onExplore={() => navigate('home')} />
      )}

      {view === 'host' && <HostDashboard onOpenListing={openListing} />}

      <footer className="app-footer">
        <div className="footer-col">
          <strong className="logo-name">ONDJANGO</strong>
          <p>Marketplace de alojamentos em Angola — hóspedes encontram casas verificadas; anfitriões publicam com apoio da plataforma.</p>
        </div>
        <div className="footer-col">
          <strong>Explorar</strong>
          <button type="button" onClick={() => { setFilters({ ...filters, province: 'Luanda' }); navigate('home'); }}>Luanda</button>
          <button type="button" onClick={() => { setFilters({ ...filters, province: 'Benguela' }); navigate('home'); }}>Benguela</button>
          <button type="button" onClick={() => { setFilters({ ...filters, province: 'Huíla' }); navigate('home'); }}>Huíla (Lubango)</button>
        </div>
        <div className="footer-col">
          <strong>Anfitriões</strong>
          <button type="button" onClick={() => navigate('host')}>Publicar o meu alojamento</button>
          <button type="button" onClick={() => navigate('host')}>Gerir calendário</button>
        </div>
        <div className="footer-col footer-mvp">
          <strong>Nota MVP</strong>
          <p>Pagamentos 100% simulados nesta demonstração. Sem cobrança real nem documentos reais.</p>
        </div>
      </footer>

      {compareIds.length > 0 && view !== 'detail' && (
        <div className="compare-tray">
          <span>{compareIds.length} para comparar</span>
          {compareListings.map((l) => <span key={l.id} className="tray-chip">{l.municipality} <button type="button" aria-label="Remover" onClick={() => toggleCompare(l.id)}>×</button></span>)}
          <button type="button" className="btn-primary btn-small" disabled={compareIds.length < 2} onClick={() => setCompareOpen(true)}>
            {compareIds.length < 2 ? 'Escolhe mais 1 para comparar' : 'Ver comparação'}
          </button>
        </div>
      )}

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      <PaymentModal
        booking={paymentBooking} listing={paymentListing}
        onClose={() => setPaymentBookingId(null)}
        onPaid={() => { setPaymentBookingId(null); navigate('trips'); }}
      />
      {compareOpen && <CompareModal listings={compareListings} onClose={() => setCompareOpen(false)} onOpen={openListing} />}

      <div className="toasts">
        {store.toasts.map((t) => <div key={t.id} className={`toast toast-${t.tone}`}>{t.text}</div>)}
      </div>
    </div>
  );
}

/* ---------------- Detail ---------------- */

function DetailView({ listing, initial, onBack, onNeedAuth, onReserve }: {
  listing: Listing;
  initial: { checkIn: string; checkOut: string; guests: number };
  onBack: () => void;
  onNeedAuth: () => void;
  onReserve: (p: ReservePayload) => void;
}) {
  const { currentUser, reviews, isFavorite, toggleFavorite, toast } = useStore();
  const [photoIdx, setPhotoIdx] = useState(0);
  const [checkIn, setCheckIn] = useState(initial.checkIn ?? '');
  const [checkOut, setCheckOut] = useState(initial.checkOut ?? '');
  const [guests, setGuests] = useState(Math.min(initial.guests || 2, listing.maxGuests));
  const [showCalendar, setShowCalendar] = useState(false);

  const nights = nightsBetween(checkIn, checkOut);
  const breakdown = nights > 0 ? calculatePrice(listing, checkIn, checkOut, guests) : null;
  const listingReviews = reviews.filter((r) => r.listingId === listing.id);
  const isOwn = currentUser?.id === listing.hostId;
  const fav = currentUser ? isFavorite(listing.id) : false;

  function handleReserve() {
    if (!checkIn || !checkOut) { setShowCalendar(true); toast('Escolhe primeiro as datas no calendário.', 'err'); return; }
    onReserve({ listing, checkIn, checkOut, guests });
  }

  return (
    <main className="page-wrap detail-wrap">
      <button type="button" className="btn-ghost back-btn" onClick={onBack}>← Voltar aos resultados</button>
      <div className="detail-head">
        <div>
          <h1 className="detail-title">{listing.title}</h1>
          <p className="muted">★ <strong>{listing.rating.toFixed(2)}</strong> ({listing.reviewsCount} avaliações) · {listing.zone} · {listing.province}</p>
        </div>
        <div className="detail-head-actions">
          <button type="button" className="btn-ghost btn-small"
            onClick={() => { if (!currentUser) { toast('Entra para guardar favoritos.', 'info'); onNeedAuth(); return; } toggleFavorite(listing.id); }}>
            {fav ? '♥ Guardado' : '♡ Guardar'}
          </button>
          <button type="button" className="btn-ghost btn-small" onClick={() => { navigator.clipboard?.writeText(window.location.href).catch(() => {}); toast('Ligação copiada (demonstração).'); }}>Partilhar</button>
        </div>
      </div>

      <div className="gallery">
        <div className="gallery-main">
          <img src={listing.photos[photoIdx]} alt={listing.title} />
          <button type="button" className="photo-nav prev big" aria-label="Foto anterior" onClick={() => setPhotoIdx((i) => (i - 1 + listing.photos.length) % listing.photos.length)}>‹</button>
          <button type="button" className="photo-nav next big" aria-label="Foto seguinte" onClick={() => setPhotoIdx((i) => (i + 1) % listing.photos.length)}>›</button>
        </div>
        <div className="gallery-thumbs">
          {listing.photos.map((p, i) => (
            <button type="button" key={i} className={i === photoIdx ? 'thumb selected' : 'thumb'} onClick={() => setPhotoIdx(i)}>
              <img src={p} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      </div>

      <div className="detail-grid">
        <div className="detail-main">
          <section className="detail-section">
            <div className="host-line">
              <span className="avatar big-avatar">{listing.hostName.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
              <div>
                <strong>Anfitrião: {listing.hostName}</strong>
                <p className="muted small">Anfitrião desde {listing.hostSince} · identidade verificada (demonstração)</p>
              </div>
            </div>
            <p className="listing-meta-lg">{listing.type} · até {listing.maxGuests} hóspedes · {listing.bedrooms} quartos · {listing.bathrooms} WC</p>
            <p>{listing.description}</p>
          </section>

          <section className="detail-section">
            <h2>O que este lugar oferece</h2>
            <ul className="amenities-grid">
              {listing.amenities.map((a) => <li key={a}><span className="amenity-check">✓</span>{a}</li>)}
            </ul>
          </section>

          <section className="detail-section">
            <h2>Regras da casa</h2>
            <ul className="rules-list">
              <li>⏰ Check-in a partir das <strong>{listing.checkInTime}</strong> · check-out até às <strong>{listing.checkOutTime}</strong> (hora local do alojamento)</li>
              <li>🌙 Estadia entre {listing.minNights} e {listing.maxNights} noites · reserva no próprio dia permitida</li>
              <li>👥 {listing.includedGuests} hóspedes incluídos; hóspedes extra: {formatAOA(listing.extraGuestFee)}/noite</li>
              <li>↩️ Cancelamento gratuito até 48h antes do check-in (política demonstrativa do MVP)</li>
              <li>🔒 Morada exacta partilhada apenas com reserva confirmada, até ao check-out previsto</li>
            </ul>
          </section>

          <section className="detail-section">
            <h2>Localização aproximada</h2>
            <div className="map-card">
              <span className="map-pin">📍</span>
              <div>
                <strong>{listing.zone}</strong>
                <p className="muted small">{listing.municipality}, {listing.province} — Angola</p>
                <p className="muted small">Mostramos apenas a zona aproximada. A morada e coordenadas exactas são privadas e libertadas no servidor após pagamento verificado.</p>
              </div>
            </div>
          </section>

          <section className="detail-section">
            <h2>Avaliações de hóspedes</h2>
            {listingReviews.length === 0 ? <p className="muted">Ainda sem avaliações publicadas para este alojamento.</p> : listingReviews.map((r) => (
              <article key={r.id} className="review-item">
                <div className="review-head"><span className="avatar">{r.authorName.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
                  <span><strong>{r.authorName}</strong><small> · {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)} · {formatDate(r.createdAt.slice(0, 10))}</small></span></div>
                <p>{r.comment}</p>
              </article>
            ))}
          </section>
        </div>

        <aside className="booking-card">
          <div className="booking-price-row">
            <span className="booking-price">{formatAOA(listing.pricePerNight)}<small> / noite</small></span>
            <span className="muted small">★ {listing.rating.toFixed(2)} ({listing.reviewsCount})</span>
          </div>

          <button type="button" className="date-picker-btn" onClick={() => setShowCalendar((s) => !s)}>
            <span><small>Entrada</small><strong>{checkIn ? formatDate(checkIn) : 'Adicionar data'}</strong></span>
            <span><small>Saída</small><strong>{checkOut ? formatDate(checkOut) : 'Adicionar data'}</strong></span>
          </button>
          {showCalendar && <Calendar listingId={listing.id} checkIn={checkIn} checkOut={checkOut} onSelect={(ci, co) => { setCheckIn(ci); setCheckOut(co); }} />}

          <label className="booking-guests">Hóspedes
            <select value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
              {Array.from({ length: listing.maxGuests }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n} hóspede{n > 1 ? 's' : ''}</option>)}
            </select>
          </label>

          {breakdown && nights > 0 ? (
            <>
              <div className="price-lines">
                <div><span>{formatAOA(listing.pricePerNight)} × {nights} noite(s)</span><span>{formatAOA(breakdown.nightlyTotal)}</span></div>
                {breakdown.extraGuestsTotal > 0 && <div><span>Hóspedes extra ({guests - listing.includedGuests} × {formatAOA(listing.extraGuestFee)})</span><span>{formatAOA(breakdown.extraGuestsTotal)}</span></div>}
                <div><span>Taxa de limpeza</span><span>{formatAOA(breakdown.cleaningFee)}</span></div>
                {breakdown.lengthDiscount > 0 && <div className="discount-line"><span>Desconto estadia longa 7+ noites</span><span>− {formatAOA(breakdown.lengthDiscount)}</span></div>}
                <div><span>Taxa de serviço ONDJANGO</span><span>{formatAOA(breakdown.serviceFee)}</span></div>
                <div className="total-line"><span>Total</span><span>{formatAOA(breakdown.total)}</span></div>
              </div>
              {breakdown.lengthDiscount === 0 && nights >= 3 && <p className="discount-hint">💡 Fica 7+ noites e poupa 10% nas noites.</p>}
            </>
          ) : (
            <p className="muted small">Escolhe as datas para veres o preço final completo — sem cobranças surpresa.</p>
          )}

          {isOwn ? (
            <p className="own-note">Este é o teu anúncio. Vês as reservas recebidas no painel de anfitrião.</p>
          ) : (
            <button type="button" className="btn-primary btn-full" onClick={handleReserve}>
              {currentUser ? 'Reservar agora' : 'Entrar para reservar'}
            </button>
          )}
          <p className="booking-note">Reserva instantânea após pagamento verificado.<br />As datas ficam bloqueadas 15 minutos para ti.</p>
          <p className="booking-note">🔒 Pagamento simulado no MVP — sem cobrança real.</p>
        </aside>
      </div>
    </main>
  );
}
