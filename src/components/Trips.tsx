'use client';

import { useState } from 'react';
import type { Booking } from '../types';
import { useStore } from '../lib/store';
import { formatAOA, formatDate, todayISO } from '../lib/dates';

const STATUS_LABEL: Record<Booking['status'], string> = {
  pending_payment: 'A aguardar pagamento',
  confirmed: 'Confirmada',
  expired: 'Hold expirado',
  cancelled: 'Cancelada',
  completed: 'Concluída',
};

interface Props {
  onOpenListing: (id: string) => void;
  onResumePayment: (booking: Booking) => void;
  onExplore: () => void;
}

export default function Trips({ onOpenListing, onResumePayment, onExplore }: Props) {
  const { currentUser, bookings, listings, cancelBooking, addReview, reviews, toast } = useStore();
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [reviewDraft, setReviewDraft] = useState<Record<string, { rating: number; comment: string }>>({});

  if (!currentUser) return null;
  const mine = bookings.filter((b) => b.guestId === currentUser.id);
  const today = todayISO();

  async function doCancel(b: Booking) {
    const ok = await cancelBooking(b.id, b.status === 'pending_payment' ? 'Hold libertado pelo hóspede' : 'Cancelada pelo hóspede');
    setConfirmCancelId(null);
    if (ok) toast('Reserva cancelada. As datas foram libertadas.');
  }

  async function submitReview(b: Booking) {
    const draft = reviewDraft[b.id];
    if (!draft || draft.rating === 0) { toast('Escolhe uma classificação de 1 a 5 estrelas.', 'err'); return; }
    const ok = await addReview({ bookingId: b.id, rating: draft.rating, comment: draft.comment });
    if (!ok) return;
    toast('Obrigado! A tua avaliação foi publicada.');
    setReviewDraft((d) => ({ ...d, [b.id]: { rating: 0, comment: '' } }));
  }

  return (
    <main className="page-wrap">
      <h1 className="page-title">As minhas reservas</h1>
      <p className="page-sub">Olá, {currentUser.name.split(' ')[0]}. Aqui acompanhas pagamentos, reservas confirmadas e avaliações.</p>

      {mine.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🧳</div>
          <h2>Ainda não tens reservas</h2>
          <p>Pesquisa alojamentos em Luanda, Benguela, Lubango e muito mais — e reserva em minutos.</p>
          <button type="button" className="btn-primary" onClick={onExplore}>Explorar alojamentos</button>
        </div>
      ) : (
        <div className="trips-list">
          {mine.map((b) => {
            const listing = listings.find((l) => l.id === b.listingId);
            if (!listing) return null;
            const hasReview = reviews.some((r) => r.bookingId === b.id);
            const canReview = (b.status === 'completed' || (b.status === 'confirmed' && b.checkOut <= today)) && !hasReview;
            const showAddress = b.status === 'confirmed' || b.status === 'completed';
            const draft = reviewDraft[b.id] ?? { rating: 0, comment: '' };
            return (
              <article key={b.id} className="trip-card">
                <img src={listing.photos[0]} alt="" className="trip-photo" onClick={() => onOpenListing(listing.id)} />
                <div className="trip-body">
                  <div className="trip-head">
                    <h3>{listing.title}</h3>
                    <span className={`status-badge st-${b.status}`}>{STATUS_LABEL[b.status]}</span>
                  </div>
                  <p className="muted">{listing.zone} · Anfitrião: {listing.hostName}</p>
                  <p className="trip-dates">{formatDate(b.checkIn)} → {formatDate(b.checkOut)} · {b.nights} noite(s) · {b.guests} hóspede(s) · <strong>{formatAOA(b.breakdown.total)}</strong>{b.paymentMethod ? ` · pago por ${b.paymentMethod} (simulação)` : ''}</p>
                  {showAddress && (
                    <p className="exact-address">📍 <strong>Endereço exacto:</strong> {listing.exactAddress}</p>
                  )}
                  {b.status === 'pending_payment' && (
                    <p className="hold-warn">⏰ Pagamento por concluir dentro do hold de 15 minutos — depois disso as datas são libertadas.</p>
                  )}
                  {b.cancelReason && <p className="muted small">Motivo: {b.cancelReason}</p>}

                  <div className="trip-actions">
                    {b.status === 'pending_payment' && (
                      <button type="button" className="btn-primary btn-small" onClick={() => onResumePayment(b)}>Concluir pagamento</button>
                    )}
                    {(b.status === 'confirmed' || b.status === 'pending_payment') && b.checkIn > today && (
                      confirmCancelId === b.id ? (
                        <>
                          <span className="muted small">Confirmas o cancelamento?</span>
                          <button type="button" className="btn-danger btn-small" onClick={() => doCancel(b)}>Sim, cancelar</button>
                          <button type="button" className="btn-ghost btn-small" onClick={() => setConfirmCancelId(null)}>Voltar</button>
                        </>
                      ) : (
                        <button type="button" className="btn-ghost btn-small" onClick={() => setConfirmCancelId(b.id)}>Cancelar reserva</button>
                      )
                    )}
                    <button type="button" className="btn-ghost btn-small" onClick={() => onOpenListing(listing.id)}>Ver anúncio</button>
                  </div>

                  {canReview && (
                    <div className="review-form">
                      <p><strong>Como foi a tua estadia?</strong></p>
                      <div className="stars-input">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <button type="button" key={s} className={s <= draft.rating ? 'star on' : 'star'}
                            onClick={() => setReviewDraft((d) => ({ ...d, [b.id]: { ...draft, rating: s } }))} aria-label={`${s} estrelas`}>★</button>
                        ))}
                      </div>
                      <textarea value={draft.comment} placeholder="Conta como foi — ajuda outros hóspedes (publicado automaticamente, moderação posterior)."
                        onChange={(e) => setReviewDraft((d) => ({ ...d, [b.id]: { ...draft, comment: e.target.value } }))} rows={3} />
                      <button type="button" className="btn-primary btn-small" onClick={() => submitReview(b)}>Publicar avaliação</button>
                    </div>
                  )}
                  {hasReview && <p className="muted small">✓ Já avaliaste esta estadia.</p>}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
