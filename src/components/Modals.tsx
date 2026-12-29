'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Booking, Listing } from '../types';
import { useStore } from '../lib/store';
import { formatAOA, formatDate } from '../lib/dates';

/* ---------------- Auth ---------------- */

export function AuthModal({ open, onClose, onSuccess }: { open: boolean; onClose: () => void; onSuccess?: () => void }) {
  const { login, register, toast } = useStore();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  function finish(err: string | null) {
    if (err) { setError(err); return; }
    setError('');
    toast('Bem-vindo/a à ONDJANGO!');
    onClose();
    onSuccess?.();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (tab === 'login') {
      finish(await login(email, password));
    } else {
      if (name.trim().length < 2) { setError('Indica o teu nome.'); return; }
      if (password.length < 6) { setError('Usa uma palavra-passe com pelo menos 6 caracteres.'); return; }
      finish(await register(name, email, password));
    }
  }

  async function demo(em: string) {
    setEmail(em); setPassword('demo123');
    finish(await login(em, 'demo123'));
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Entrar na ONDJANGO">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Fechar">×</button>
        <h2 className="modal-title">{tab === 'login' ? 'Bem-vindo de volta' : 'Criar conta grátis'}</h2>
        <p className="modal-sub">Reserva em Angola com confirmação imediata após pagamento verificado.</p>
        <div className="tabs-row">
          <button type="button" className={tab === 'login' ? 'tab active' : 'tab'} onClick={() => setTab('login')}>Entrar</button>
          <button type="button" className={tab === 'register' ? 'tab active' : 'tab'} onClick={() => setTab('register')}>Criar conta</button>
        </div>
        <form onSubmit={submit} className="form-stack">
          {tab === 'register' && (
            <label>Nome completo
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Maria dos Santos" required />
            </label>
          )}
          <label>Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nome@email.ao" required />
          </label>
          <label>Palavra-passe
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn-primary btn-full">{tab === 'login' ? 'Entrar' : 'Criar conta e continuar'}</button>
        </form>
        <div className="demo-box">
          <p>Contas de demonstração (clique para entrar):</p>
          <div className="demo-btns">
            <button type="button" onClick={() => demo('hospede@demo.ao')}>Hóspede demo</button>
            <button type="button" onClick={() => demo('anfitriao@demo.ao')}>Anfitrião demo</button>
            <button type="button" onClick={() => demo('admin@ondjango.ao')}>Admin demo</button>
          </div>
          <small>Password de todas: <code>demo123</code></small>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Payment (simulador) ---------------- */

const METHODS = [
  { id: 'multicaixa', label: 'Multicaixa Express', hint: 'Simulação — confirma no telemóvel (demo)' },
  { id: 'referencia', label: 'Referência bancária', hint: 'Simulação — gera uma referência para teste' },
  { id: 'cartao', label: 'Cartão', hint: 'Simulação — sem cobrança real' },
];

export function PaymentModal({ booking, listing, onClose, onPaid }: {
  booking: Booking | null; listing: Listing | null; onClose: () => void; onPaid: () => void;
}) {
  const { payBooking, expireHolds, toast } = useStore();
  const [method, setMethod] = useState('multicaixa');
  const [processing, setProcessing] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [paidOk, setPaidOk] = useState(false);

  useEffect(() => {
    if (!booking) return;
    setPaidOk(false); setProcessing(false); setMethod('multicaixa');
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [booking?.id]);

  const remaining = useMemo(() => {
    if (!booking?.holdExpiresAt) return 0;
    return Math.max(0, new Date(booking.holdExpiresAt).getTime() - now);
  }, [booking, now]);

  const mm = String(Math.floor(remaining / 60000)).padStart(2, '0');
  const ss = String(Math.floor((remaining % 60000) / 1000)).padStart(2, '0');

  if (!booking || !listing) return null;
  const expired = remaining <= 0 && booking.status === 'pending_payment';

  async function pay() {
    if (expired) { void expireHolds(); toast('O tempo de reserva terminou. Escolhe novas datas.', 'err'); onClose(); return; }
    setProcessing(true);
    await new Promise((resolve) => setTimeout(resolve, 1300));
    const ok = await payBooking(booking!.id, METHODS.find((m) => m.id === method)?.label ?? method);
    setProcessing(false);
    if (ok) {
      setPaidOk(true);
      toast('Pagamento confirmado (simulador). Reserva confirmada!');
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal-wide" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Pagamento">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Fechar">×</button>
        {paidOk ? (
          <div className="payment-success">
            <div className="success-icon">✓</div>
            <h2 className="modal-title">Reserva confirmada</h2>
            <p>A tua estadia em <strong>{listing.title}</strong> está garantida.<br />
              {formatDate(booking.checkIn)} → {formatDate(booking.checkOut)} · {booking.nights} noite(s) · {formatAOA(booking.breakdown.total)}</p>
            <p className="muted">O endereço exacto está agora disponível em “As minhas reservas”.</p>
            <button type="button" className="btn-primary" onClick={onPaid}>Ver as minhas reservas</button>
          </div>
        ) : (
          <>
            <h2 className="modal-title">Confirmar e pagar</h2>
            <p className="modal-sub">{listing.title}<br />{formatDate(booking.checkIn)} → {formatDate(booking.checkOut)} · {booking.guests} hóspede(s)</p>
            <div className={`hold-banner ${expired ? 'is-expired' : ''}`}>
              {expired ? '⏰ O hold de 15 minutos terminou — as datas foram libertadas.' : `🔒 Datas bloqueadas para ti durante ${mm}:${ss} enquanto pagas.`}
            </div>
            <div className="price-lines">
              <div><span>{formatAOA(listing.pricePerNight)} × {booking.nights} noites</span><span>{formatAOA(booking.breakdown.nightlyTotal)}</span></div>
              {booking.breakdown.extraGuestsTotal > 0 && <div><span>Hóspedes extra</span><span>{formatAOA(booking.breakdown.extraGuestsTotal)}</span></div>}
              <div><span>Limpeza</span><span>{formatAOA(booking.breakdown.cleaningFee)}</span></div>
              {booking.breakdown.lengthDiscount > 0 && <div className="discount-line"><span>Desconto estadia longa (7+ noites)</span><span>− {formatAOA(booking.breakdown.lengthDiscount)}</span></div>}
              <div><span>Taxa de serviço ONDJANGO</span><span>{formatAOA(booking.breakdown.serviceFee)}</span></div>
              <div className="total-line"><span>Total a pagar</span><span>{formatAOA(booking.breakdown.total)}</span></div>
            </div>
            <div className="methods">
              {METHODS.map((m) => (
                <label key={m.id} className={`method ${method === m.id ? 'selected' : ''}`}>
                  <input type="radio" name="paymethod" checked={method === m.id} onChange={() => setMethod(m.id)} />
                  <span><strong>{m.label}</strong><small>{m.hint}</small></span>
                </label>
              ))}
            </div>
            {method === 'referencia' && <p className="ref-box">Referência de teste: <code>9{booking.id.slice(-6).toUpperCase()}AO</code> · Entidade 88001</p>}
            {method === 'cartao' && <p className="ref-box">Cartão de teste pré-preenchido: <code>•••• 4242</code> (sem cobrança real)</p>}
            <button type="button" className="btn-primary btn-full" disabled={processing || expired} onClick={pay}>
              {processing ? 'A processar pagamento (simulado)…' : expired ? 'Hold expirado' : `Pagar ${formatAOA(booking.breakdown.total)}`}
            </button>
            <p className="sim-note">MVP: pagamentos 100% simulados, sem dinheiro real. A integração com fornecedores (Multicaixa Express e outros) é a Fase 5 do plano.</p>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------------- Compare ---------------- */

export function CompareModal({ listings, onClose, onOpen }: {
  listings: Listing[]; onClose: () => void; onOpen: (id: string) => void;
}) {
  if (listings.length === 0) return null;
  const rows: Array<[string, (l: Listing) => string]> = [
    ['Preço / noite', (l) => formatAOA(l.pricePerNight)],
    ['Avaliação', (l) => `★ ${l.rating.toFixed(2)} (${l.reviewsCount} avaliações)`],
    ['Localização', (l) => `${l.municipality}, ${l.province}`],
    ['Tipo', (l) => l.type],
    ['Capacidade', (l) => `${l.maxGuests} hóspedes · ${l.bedrooms} quartos · ${l.bathrooms} WC`],
    ['Check-in / out', (l) => `${l.checkInTime} / ${l.checkOutTime}`],
    ['Taxa de limpeza', (l) => formatAOA(l.cleaningFee)],
    ['Comodidades', (l) => l.amenities.join(', ')],
  ];
  const cheapest = Math.min(...listings.map((l) => l.pricePerNight));
  const bestRated = Math.max(...listings.map((l) => l.rating));

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal-compare" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Comparar alojamentos">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Fechar">×</button>
        <h2 className="modal-title">Comparar alojamentos</h2>
        <div className="compare-scroll">
          <table className="compare-table">
            <thead>
              <tr>
                <th></th>
                {listings.map((l) => (
                  <th key={l.id}>
                    <img src={l.photos[0]} alt="" />
                    <span className="cmp-title">{l.title}</span>
                    <button type="button" className="btn-small" onClick={() => { onClose(); onOpen(l.id); }}>Ver detalhes</button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, fn]) => (
                <tr key={label}>
                  <td className="cmp-label">{label}</td>
                  {listings.map((l) => {
                    const highlight = (label === 'Preço / noite' && l.pricePerNight === cheapest) || (label === 'Avaliação' && l.rating === bestRated);
                    return <td key={l.id} className={highlight ? 'cmp-best' : ''}>{fn(l)}{highlight ? ' ✓' : ''}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
