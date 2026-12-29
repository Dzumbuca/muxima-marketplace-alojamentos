'use client';

import { useState } from 'react';
import type { Listing } from '../types';
import { useStore } from '../lib/store';
import { formatAOA } from '../lib/dates';

interface Props {
  listing: Listing;
  onOpen: (id: string) => void;
  onNeedAuth: () => void;
  compareSelected: boolean;
  onToggleCompare: (id: string) => void;
}

export default function ListingCard({ listing, onOpen, onNeedAuth, compareSelected, onToggleCompare }: Props) {
  const { currentUser, isFavorite, toggleFavorite, toast } = useStore();
  const [photoIdx, setPhotoIdx] = useState(0);
  const fav = currentUser ? isFavorite(listing.id) : false;

  function handleFav(e: React.MouseEvent) {
    e.stopPropagation();
    if (!currentUser) { toast('Entra na tua conta para guardar favoritos.', 'info'); onNeedAuth(); return; }
    toggleFavorite(listing.id);
    toast(fav ? 'Removido dos favoritos.' : 'Guardado nos teus favoritos.');
  }

  return (
    <article className="listing-card" onClick={() => onOpen(listing.id)}>
      <div className="listing-photo-wrap">
        <img src={listing.photos[photoIdx]} alt={listing.title} loading="lazy" />
        {listing.photos.length > 1 && (
          <>
            <button type="button" className="photo-nav prev" aria-label="Foto anterior"
              onClick={(e) => { e.stopPropagation(); setPhotoIdx((i) => (i - 1 + listing.photos.length) % listing.photos.length); }}>‹</button>
            <button type="button" className="photo-nav next" aria-label="Foto seguinte"
              onClick={(e) => { e.stopPropagation(); setPhotoIdx((i) => (i + 1) % listing.photos.length); }}>›</button>
            <div className="photo-dots">
              {listing.photos.map((_, i) => <span key={i} className={i === photoIdx ? 'dot on' : 'dot'} />)}
            </div>
          </>
        )}
        <button type="button" className={`fav-btn ${fav ? 'is-fav' : ''}`} onClick={handleFav} aria-label="Guardar favorito">
          {fav ? '♥' : '♡'}
        </button>
        {listing.featured && <span className="badge-featured">Em destaque</span>}
      </div>
      <div className="listing-body">
        <div className="listing-top-row">
          <span className="listing-zone">{listing.zone}</span>
          <span className="listing-rating">★ {listing.rating.toFixed(2)} <small>({listing.reviewsCount})</small></span>
        </div>
        <h3 className="listing-title">{listing.title}</h3>
        <p className="listing-meta">
          {listing.type} · {listing.bedrooms} quarto{listing.bedrooms !== 1 ? 's' : ''} · {listing.bathrooms} WC · até {listing.maxGuests} hóspedes
        </p>
        <p className="listing-amenities-preview">{listing.amenities.slice(0, 3).join(' · ')}</p>
        <div className="listing-foot">
          <span className="listing-price">{formatAOA(listing.pricePerNight)} <small>/ noite</small></span>
          <label className="compare-check" onClick={(e) => e.stopPropagation()}>
            <input type="checkbox" checked={compareSelected} onChange={() => onToggleCompare(listing.id)} />
            Comparar
          </label>
        </div>
      </div>
    </article>
  );
}
