'use client';

import { useMemo, useState } from 'react';
import { useStore } from '../lib/store';
import { monthGrid, parseISODate, todayISO, toISODate } from '../lib/dates';

interface Props {
  listingId: string;
  checkIn: string;
  checkOut: string;
  onSelect: (checkIn: string, checkOut: string) => void;
}

const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

export default function Calendar({ listingId, checkIn, checkOut, onSelect }: Props) {
  const { unavailableDates } = useStore();
  const unavailable = useMemo(() => unavailableDates(listingId), [unavailableDates, listingId]);
  const base = useMemo(() => { const d = parseISODate(todayISO()); return { y: d.getFullYear(), m: d.getMonth() }; }, []);
  const [offset, setOffset] = useState(0);
  const today = todayISO();

  function handleDay(day: string) {
    if (day < today || unavailable.has(day)) return;
    if (!checkIn || (checkIn && checkOut) || day < checkIn) {
      onSelect(day, '');
    } else if (day > checkIn) {
      // garantir que o intervalo não atravessa datas ocupadas
      let cur = checkIn;
      const d = parseISODate(checkIn);
      let blocked = false;
      for (let i = 0; i < 40; i++) {
        if (unavailable.has(toISODate(d))) { blocked = true; break; }
        if (toISODate(d) >= day) break;
        d.setDate(d.getDate() + 1);
        cur = toISODate(d);
        void cur;
      }
      if (blocked) { onSelect(day, ''); return; }
      onSelect(checkIn, day);
    } else {
      onSelect(day, '');
    }
  }

  function renderMonth(monthOffset: number) {
    const d = new Date(base.y, base.m + monthOffset, 1);
    const y = d.getFullYear(); const m = d.getMonth();
    const cells = monthGrid(y, m);
    return (
      <div className="cal-month" key={monthOffset}>
        <div className="cal-month-title">{MONTHS[m]} {y}</div>
        <div className="cal-weekdays">{['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((w, i) => <span key={i}>{w}</span>)}</div>
        <div className="cal-grid">
          {cells.map((day, i) => {
            if (!day) return <span key={i} className="cal-empty" />;
            const isPast = day < today;
            const isBlocked = unavailable.has(day);
            const inRange = checkIn && checkOut && day >= checkIn && day <= checkOut;
            const isEdge = day === checkIn || day === checkOut;
            return (
              <button
                type="button" key={i} disabled={isPast || isBlocked}
                className={`cal-day ${isBlocked ? 'is-blocked' : ''} ${inRange ? 'in-range' : ''} ${isEdge ? 'is-edge' : ''}`}
                onClick={() => handleDay(day)}
                aria-label={day}
              >{parseISODate(day).getDate()}</button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="calendar">
      <div className="cal-head">
        <button type="button" className="icon-btn" disabled={offset <= 0} onClick={() => setOffset((o) => Math.max(0, o - 1))} aria-label="Mês anterior">‹</button>
        <span>Escolhe as datas</span>
        <button type="button" className="icon-btn" disabled={offset >= 10} onClick={() => setOffset((o) => Math.min(10, o + 1))} aria-label="Mês seguinte">›</button>
      </div>
      <div className="cal-months">{renderMonth(offset)}{renderMonth(offset + 1)}</div>
      <p className="cal-legend"><span className="lg-free" /> Livre &nbsp; <span className="lg-blocked" /> Ocupado &nbsp; <span className="lg-sel" /> A tua estadia</p>
    </div>
  );
}
