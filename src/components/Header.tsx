'use client';

import { useEffect, useRef, useState } from 'react';
import { useStore } from '../lib/store';

interface Props {
  view: string;
  onNavigate: (view: string) => void;
  onOpenAuth: () => void;
}

export default function Header({ view, onNavigate, onOpenAuth }: Props) {
  const { currentUser, logout, notifications, markNotificationsRead, toast } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const myNotifs = currentUser ? notifications.filter((n) => n.userId === currentUser.id) : [];
  const unread = myNotifs.filter((n) => !n.read).length;

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) { setMenuOpen(false); setBellOpen(false); }
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const initials = currentUser ? currentUser.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() : '';

  function nav(v: string) {
    setMenuOpen(false); setBellOpen(false);
    if ((v === 'trips' || v === 'favorites' || v === 'host') && !currentUser) {
      toast('Entra na tua conta para continuar.', 'info');
      onOpenAuth();
      return;
    }
    onNavigate(v);
  }

  return (
    <header className="app-header">
      <button type="button" className="logo" onClick={() => onNavigate('home')} aria-label="ONDJANGO — início">
        <span className="logo-mark">O</span>
        <span className="logo-name">ONDJANGO<small>alojamentos em Angola</small></span>
      </button>

      <button type="button" className="icon-btn hamburger" onClick={() => setMenuOpen((o) => !o)} aria-label="Abrir menu">
        ☰
      </button>

      <nav className={`main-nav ${menuOpen ? 'open' : ''}`}>
        <button type="button" className={view === 'home' ? 'nav-link active' : 'nav-link'} onClick={() => nav('home')}>Explorar</button>
        <button type="button" className={view === 'favorites' ? 'nav-link active' : 'nav-link'} onClick={() => nav('favorites')}>Favoritos</button>
        <button type="button" className={view === 'trips' ? 'nav-link active' : 'nav-link'} onClick={() => nav('trips')}>As tuas reservas</button>
        <button type="button" className={view === 'host' ? 'nav-link active' : 'nav-link'} onClick={() => nav('host')}>Anfitrião</button>
      </nav>

      <div className="header-actions" ref={menuRef}>
        {currentUser && (
          <div className="bell-wrap">
            <button type="button" className="bell-btn" aria-label="Notificações"
              onClick={() => { setBellOpen((o) => !o); setMenuOpen(false); if (!bellOpen) markNotificationsRead(currentUser.id); }}>
              🔔{unread > 0 && <span className="bell-count">{unread}</span>}
            </button>
            {bellOpen && (
              <div className="dropdown notif-dropdown">
                <p className="dropdown-title">Notificações</p>
                {myNotifs.length === 0 ? <p className="muted small">Sem notificações ainda.</p> : myNotifs.slice(0, 10).map((n) => (
                  <div key={n.id} className={`notif-item ${n.read ? '' : 'unread'}`}>
                    <p>{n.text}</p>
                    <small>{new Date(n.createdAt).toLocaleString('pt-AO')}</small>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {currentUser ? (
          <div className="bell-wrap">
            <button type="button" className="avatar-btn" onClick={() => { setMenuOpen((o) => !o); setBellOpen(false); }} aria-label="Menu da conta">
              <span className="avatar">{initials}</span>
              <span className="avatar-name">{currentUser.name.split(' ')[0]}</span>
              <span aria-hidden>▾</span>
            </button>
            {menuOpen && (
              <div className="dropdown">
                <p className="dropdown-title">{currentUser.name}<small>{currentUser.email}{currentUser.isAdmin ? ' · Admin' : currentUser.isHost ? ' · Anfitrião' : ''}</small></p>
                <button type="button" onClick={() => nav('trips')}>As tuas reservas</button>
                <button type="button" onClick={() => nav('favorites')}>Favoritos</button>
                <button type="button" onClick={() => nav('host')}>Painel de anfitrião</button>
                <button type="button" className="danger" onClick={() => { logout(); setMenuOpen(false); toast('Sessão terminada.', 'info'); }}>Terminar sessão</button>
              </div>
            )}
          </div>
        ) : (
          <button type="button" className="btn-primary btn-header" onClick={onOpenAuth}>Entrar / Criar conta</button>
        )}
      </div>
    </header>
  );
}
