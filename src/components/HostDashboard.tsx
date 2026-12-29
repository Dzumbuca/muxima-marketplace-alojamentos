'use client';

import { useMemo, useState } from 'react';
import type { Listing, ListingType } from '../types';
import { useStore } from '../lib/store';
import { formatAOA, formatDate, todayISO, uid } from '../lib/dates';
import { ALL_AMENITIES, PHOTO_PRESETS, PROVINCES } from '../data/seed';

const TYPES: ListingType[] = ['Apartamento', 'Casa', 'Estúdio', 'Quarto', 'Villa'];

const STATUS_PT: Record<Listing['status'], string> = {
  approved: 'Publicado', pending: 'Em revisão (pendente de aprovação)', suspended: 'Suspenso/pausado',
};

export default function HostDashboard({ onOpenListing }: { onOpenListing: (id: string) => void }) {
  const store = useStore();
  const { currentUser, listings, bookings, blocks, becomeHost, createListing, updateListing, setListingStatus, addBlock, removeBlock, cancelBooking, toast } = store;
  const [tab, setTab] = useState<'listings' | 'bookings' | 'calendar' | 'new'>('listings');
  const [legalName, setLegalName] = useState('');
  const [phone, setPhone] = useState('');
  const [agree, setAgree] = useState(false);

  // form novo anúncio
  const [f, setF] = useState({
    title: '', type: 'Apartamento' as ListingType, province: 'Luanda', municipality: 'Maianga',
    zone: '', exactAddress: '', pricePerNight: 35000, cleaningFee: 10000, extraGuestFee: 6000,
    includedGuests: 2, maxGuests: 4, bedrooms: 2, bathrooms: 1, description: '',
    photo: PHOTO_PRESETS[0], photo2: PHOTO_PRESETS[3],
    amenities: ['Wi-Fi rápido', 'Ar condicionado'] as string[],
  });
  const [blockDraft, setBlockDraft] = useState<Record<string, { start: string; end: string; reason: string }>>({});

  const myListings = useMemo(
    () => currentUser ? listings.filter((l) => l.hostId === currentUser.id) : [],
    [listings, currentUser],
  );
  const incoming = useMemo(
    () => currentUser ? bookings.filter((b) => b.hostId === currentUser.id) : [],
    [bookings, currentUser],
  );
  const pendingListings = useMemo(() => listings.filter((l) => l.status === 'pending'), [listings]);
  const earnings = incoming.filter((b) => b.status === 'confirmed' || b.status === 'completed')
    .reduce((sum, b) => sum + b.breakdown.total, 0);

  if (!currentUser) return null;

  function toggleAmenity(a: string) {
    setF((s) => ({ ...s, amenities: s.amenities.includes(a) ? s.amenities.filter((x) => x !== a) : [...s.amenities, a] }));
  }

  async function submitBecomeHost(e: React.FormEvent) {
    e.preventDefault();
    if (legalName.trim().length < 5) { toast('Indica o nome legal completo (privado, nunca público).', 'err'); return; }
    if (!agree) { toast('Confirma que tens legitimidade para disponibilizar o imóvel.', 'err'); return; }
    const ok = await becomeHost(legalName.trim(), phone);
    if (ok) toast('Conta de anfitrião activada! Já podes criar o teu primeiro anúncio.');
  }

  async function submitListing(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser) return;
    if (f.title.trim().length < 8) { toast('Dá um título claro ao anúncio (mín. 8 caracteres).', 'err'); return; }
    if (f.pricePerNight < 5000) { toast('Preço por noite demasiado baixo (mínimo demonstrativo 5.000 Kz).', 'err'); return; }
    if (!f.exactAddress.trim()) { toast('Indica a morada exacta (fica privada — só partilhamos após reserva confirmada).', 'err'); return; }
    const listing: Listing = {
      id: uid('l'), title: f.title.trim(), type: f.type, province: f.province, municipality: f.municipality,
      zone: f.zone.trim() || `${f.municipality}, ${f.province}`, exactAddress: f.exactAddress.trim(),
      pricePerNight: Number(f.pricePerNight), cleaningFee: Number(f.cleaningFee), extraGuestFee: Number(f.extraGuestFee),
      includedGuests: Number(f.includedGuests), maxGuests: Number(f.maxGuests),
      bedrooms: Number(f.bedrooms), bathrooms: Number(f.bathrooms),
      amenities: f.amenities, photos: [f.photo, f.photo2, PHOTO_PRESETS[5]],
      description: f.description.trim() || 'Anúncio criado pelo anfitrião.',
      checkInTime: '14:00', checkOutTime: '11:00', minNights: 1, maxNights: 30,
      hostId: currentUser.id, hostName: currentUser.name, hostSince: new Date().getFullYear(),
      rating: 0, reviewsCount: 0, status: 'pending',
    };
    const ok = await createListing(listing);
    if (!ok) return;
    toast('Anúncio criado e enviado para revisão. Fica público após aprovação (admin demo pode aprovar).');
    setTab('listings');
  }

  async function submitBlock(listingId: string) {
    const d = blockDraft[listingId];
    if (!d?.start || !d?.end || d.end <= d.start) { toast('Escolhe um intervalo válido para bloquear.', 'err'); return; }
    if (!store.isAvailable(listingId, d.start, d.end)) { toast('Esse intervalo já tem reserva confirmada ou hold activo.', 'err'); return; }
    const ok = await addBlock(listingId, d.start, d.end, d.reason || 'Bloqueio do anfitrião');
    if (ok) toast('Datas bloqueadas no calendário.');
  }

  return (
    <main className="page-wrap">
      <h1 className="page-title">Painel de anfitrião</h1>
      <p className="page-sub">Gerir anúncios, calendário e reservas recebidas.{currentUser.isAdmin ? ' Também tens a fila de moderação de admin.' : ''}</p>

      {currentUser.isAdmin && pendingListings.length > 0 && (
        <section className="admin-queue">
          <h2>⏳ Moderação — anúncios pendentes ({pendingListings.length})</h2>
          {pendingListings.map((l) => (
            <div key={l.id} className="admin-row">
              <img src={l.photos[0]} alt="" />
              <div>
                <strong>{l.title}</strong>
                <p className="muted small">{l.zone} · {formatAOA(l.pricePerNight)}/noite · por {l.hostName}</p>
              </div>
              <div className="row-actions">
                <button type="button" className="btn-primary btn-small" onClick={async () => { if (await setListingStatus(l.id, 'approved')) toast('Anúncio aprovado e publicado.'); }}>Aprovar e publicar</button>
                <button type="button" className="btn-danger btn-small" onClick={async () => { if (await setListingStatus(l.id, 'suspended')) toast('Anúncio rejeitado/suspenso.', 'info'); }}>Rejeitar</button>
              </div>
            </div>
          ))}
        </section>
      )}

      {!currentUser.isHost && !currentUser.isAdmin ? (
        <section className="card-panel">
          <h2>Torna-te anfitrião</h2>
          <p className="muted">Para publicar alojamentos precisamos do nome legal completo (privado — nunca aparece no anúncio), telefone verificado e confirmação de legitimidade para disponibilizar o imóvel. No MVP demonstrativo não carregamos documentos reais.</p>
          <form onSubmit={submitBecomeHost} className="form-stack form-narrow">
            <label>Nome legal completo*
              <input value={legalName} onChange={(e) => setLegalName(e.target.value)} placeholder="Como consta no documento" required />
            </label>
            <label>Telefone (ex.: +244 923 000 000)
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+244 ..." />
            </label>
            <label className="checkbox-row">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
              Confirmo que tenho legitimidade para disponibilizar este imóvel e aceito as regras da plataforma.
            </label>
            <button type="submit" className="btn-primary">Activar conta de anfitrião</button>
          </form>
        </section>
      ) : (
        <>
          <div className="host-stats">
            <div className="stat-box"><span>Meus anúncios</span><strong>{myListings.length}</strong></div>
            <div className="stat-box"><span>Reservas recebidas</span><strong>{incoming.length}</strong></div>
            <div className="stat-box"><span>Receita confirmada (simulada)</span><strong>{formatAOA(earnings)}</strong></div>
            <div className="stat-box"><span>Bloqueios activos</span><strong>{blocks.filter((b) => myListings.some((l) => l.id === b.listingId)).length}</strong></div>
          </div>

          <div className="tabs-row host-tabs">
            {([['listings', 'Meus alojamentos'], ['bookings', 'Reservas recebidas'], ['calendar', 'Calendário e bloqueios'], ['new', '+ Novo alojamento']] as const).map(([key, label]) => (
              <button type="button" key={key} className={tab === key ? 'tab active' : 'tab'} onClick={() => setTab(key)}>{label}</button>
            ))}
          </div>

          {tab === 'listings' && (
            <div className="host-listings">
              {myListings.length === 0 && <div className="empty-state"><h2>Sem anúncios ainda</h2><p>Cria o teu primeiro alojamento — leva menos de dois minutos.</p><button type="button" className="btn-primary" onClick={() => setTab('new')}>Criar anúncio</button></div>}
              {myListings.map((l) => (
                <article key={l.id} className="admin-row host-row">
                  <img src={l.photos[0]} alt="" onClick={() => onOpenListing(l.id)} />
                  <div className="grow">
                    <strong>{l.title}</strong>
                    <p className="muted small">{l.zone} · {formatAOA(l.pricePerNight)}/noite · {l.status === 'approved' ? `★ ${l.rating.toFixed(2)} (${l.reviewsCount})` : STATUS_PT[l.status]}</p>
                    <label className="inline-label">Preço/noite (Kz)
                      <input type="number" defaultValue={l.pricePerNight} min={1000} step={500}
                        onBlur={async (e) => { const v = Number(e.target.value); if (v !== l.pricePerNight && v >= 1000) { if (await updateListing(l.id, { pricePerNight: v })) toast('Preço actualizado.'); } }} />
                    </label>
                  </div>
                  <div className="row-actions col">
                    <button type="button" className="btn-ghost btn-small" onClick={() => onOpenListing(l.id)}>Ver anúncio</button>
                    {l.status === 'approved'
                      ? <button type="button" className="btn-ghost btn-small" onClick={async () => { if (await setListingStatus(l.id, 'suspended')) toast('Anúncio pausado.', 'info'); }}>Pausar</button>
                      : l.status === 'suspended' && <button type="button" className="btn-primary btn-small" onClick={async () => { if (await setListingStatus(l.id, 'approved')) toast('Anúncio publicado.'); }}>Publicar</button>}
                  </div>
                </article>
              ))}
            </div>
          )}

          {tab === 'bookings' && (
            <div className="trips-list">
              {incoming.length === 0 && <div className="empty-state"><h2>Sem reservas recebidas</h2><p>Quando um hóspede confirmar pagamento, a reserva aparece aqui.</p></div>}
              {incoming.map((b) => {
                const listing = listings.find((l) => l.id === b.listingId);
                return (
                  <div key={b.id} className="trip-card slim">
                    <div className="trip-body">
                      <div className="trip-head">
                        <h3>{listing?.title ?? b.listingId}</h3>
                        <span className={`status-badge st-${b.status}`}>{b.status === 'pending_payment' ? 'A aguardar pagamento' : b.status}</span>
                      </div>
                      <p className="muted">Hóspede: <strong>{b.guestName}</strong> · {formatDate(b.checkIn)} → {formatDate(b.checkOut || b.checkIn)} · {b.guests} hóspede(s)</p>
                      <p>Total: <strong>{formatAOA(b.breakdown.total)}</strong> (simulado){b.paymentMethod ? ` · ${b.paymentMethod}` : ''}</p>
                      {b.status === 'confirmed' && b.checkIn > todayISO() && (
                        <button type="button" className="btn-danger btn-small" onClick={async () => { if (await cancelBooking(b.id, 'Cancelada pelo anfitrião')) toast('Reserva cancelada. O hóspede foi notificado.'); }}>Cancelar reserva</button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'calendar' && (
            <div>
              {myListings.map((l) => {
                const d = blockDraft[l.id] ?? { start: '', end: '', reason: '' };
                const myBlocks = blocks.filter((b) => b.listingId === l.id);
                return (
                  <section key={l.id} className="card-panel">
                    <h3>{l.title}</h3>
                    <div className="block-form">
                      <label>Bloquear de<input type="date" min={todayISO()} value={d.start} onChange={(e) => setBlockDraft((s) => ({ ...s, [l.id]: { ...d, start: e.target.value } }))} /></label>
                      <label>até<input type="date" min={todayISO()} value={d.end} onChange={(e) => setBlockDraft((s) => ({ ...s, [l.id]: { ...d, end: e.target.value } }))} /></label>
                      <label className="grow-label">Motivo<input value={d.reason} placeholder="Ex.: manutenção, uso pessoal…" onChange={(e) => setBlockDraft((s) => ({ ...s, [l.id]: { ...d, reason: e.target.value } }))} /></label>
                      <button type="button" className="btn-primary btn-small" onClick={() => submitBlock(l.id)}>Bloquear datas</button>
                    </div>
                    {myBlocks.length === 0 ? <p className="muted small">Nenhum bloqueio manual. As reservas confirmadas ocupam o calendário automaticamente.</p> : (
                      <ul className="block-list">
                        {myBlocks.map((b) => (
                          <li key={b.id}><span>{formatDate(b.start)} → {formatDate(b.end)} — {b.reason}</span>
                            <button type="button" className="btn-ghost btn-small" onClick={async () => { if (await removeBlock(b.id)) toast('Bloqueio removido.'); }}>Remover</button></li>
                        ))}
                      </ul>
                    )}
                  </section>
                );
              })}
              {myListings.length === 0 && <p className="muted">Cria primeiro um alojamento.</p>}
            </div>
          )}

          {tab === 'new' && (
            <form onSubmit={submitListing} className="card-panel form-stack">
              <h2>Novo alojamento</h2>
              <p className="muted">O anúncio entra em revisão e só fica público após aprovação. A morada exacta nunca é pública.</p>
              <label>Título do anúncio*<input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Ex.: Apartamento T2 com varanda na Maianga" required /></label>
              <div className="field-grid">
                <label>Tipo
                  <select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as ListingType })}>
                    {TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </label>
                <label>Província
                  <select value={f.province} onChange={(e) => { const p = e.target.value; setF({ ...f, province: p, municipality: PROVINCES[p][0] }); }}>
                    {Object.keys(PROVINCES).map((p) => <option key={p}>{p}</option>)}
                  </select>
                </label>
                <label>Município / zona
                  <select value={f.municipality} onChange={(e) => setF({ ...f, municipality: e.target.value })}>
                    {(PROVINCES[f.province] ?? []).map((m) => <option key={m}>{m}</option>)}
                  </select>
                </label>
                <label>Zona pública mostrada
                  <input value={f.zone} onChange={(e) => setF({ ...f, zone: e.target.value })} placeholder="Ex.: Maianga — perto da marginal" />
                </label>
              </div>
              <label>Morada exacta (privada, só após confirmação)*<input value={f.exactAddress} onChange={(e) => setF({ ...f, exactAddress: e.target.value })} placeholder="Rua, número, bairro…" required /></label>
              <div className="field-grid">
                <label>Preço/noite (Kz)*<input type="number" min={1000} step={500} value={f.pricePerNight} onChange={(e) => setF({ ...f, pricePerNight: Number(e.target.value) })} /></label>
                <label>Taxa de limpeza (Kz)<input type="number" min={0} step={500} value={f.cleaningFee} onChange={(e) => setF({ ...f, cleaningFee: Number(e.target.value) })} /></label>
                <label>Extra por hóspede/noite (Kz)<input type="number" min={0} step={500} value={f.extraGuestFee} onChange={(e) => setF({ ...f, extraGuestFee: Number(e.target.value) })} /></label>
              </div>
              <div className="field-grid">
                <label>Hóspedes incluídos<input type="number" min={1} value={f.includedGuests} onChange={(e) => setF({ ...f, includedGuests: Number(e.target.value) })} /></label>
                <label>Máx. hóspedes<input type="number" min={1} value={f.maxGuests} onChange={(e) => setF({ ...f, maxGuests: Number(e.target.value) })} /></label>
                <label>Quartos<input type="number" min={0} value={f.bedrooms} onChange={(e) => setF({ ...f, bedrooms: Number(e.target.value) })} /></label>
                <label>Casas de banho<input type="number" min={1} value={f.bathrooms} onChange={(e) => setF({ ...f, bathrooms: Number(e.target.value) })} /></label>
              </div>
              <label>Descrição<textarea rows={4} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} placeholder="Descreve o espaço, a luz, a localização e o que torna a estadia especial…" /></label>
              <div>
                <p className="field-label">Comodidades</p>
                <div className="amenity-checks">
                  {ALL_AMENITIES.map((a) => (
                    <label key={a} className="chip-check"><input type="checkbox" checked={f.amenities.includes(a)} onChange={() => toggleAmenity(a)} />{a}</label>
                  ))}
                </div>
              </div>
              <div>
                <p className="field-label">Fotografia de capa (escolhe uma imagem demonstrativa)</p>
                <div className="photo-picker">
                  {PHOTO_PRESETS.map((p) => (
                    <button type="button" key={p} className={f.photo === p ? 'picker-img selected' : 'picker-img'} onClick={() => setF({ ...f, photo: p })}>
                      <img src={p} alt="" loading="lazy" />
                    </button>
                  ))}
                </div>
              </div>
              <button type="submit" className="btn-primary">Enviar anúncio para revisão</button>
            </form>
          )}
        </>
      )}
    </main>
  );
}
