'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { AppNotification, Booking, DateBlock, Listing, Review, User } from '../types';
import { addDays, overlaps } from './dates';

interface ServerState {
  user: User | null;
  listings: Listing[];
  reviews: Review[];
  bookings: Booking[];
  blocks: DateBlock[];
  favorites: string[];
  notifications: AppNotification[];
  busy: Record<string, { start: string; end: string }[]>;
}

const EMPTY_STATE: ServerState = {
  user: null,
  listings: [],
  reviews: [],
  bookings: [],
  blocks: [],
  favorites: [],
  notifications: [],
  busy: {},
};

interface ApiResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

async function api<T>(path: string, method = 'GET', body?: unknown): Promise<ApiResult<T>> {
  try {
    const res = await fetch(path, {
      method,
      cache: 'no-store',
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const payload = (await res.json().catch(() => ({}))) as { error?: string } & T;
    if (!res.ok) return { ok: false, error: payload.error ?? 'Erro no servidor.' };
    return { ok: true, data: payload };
  } catch {
    return { ok: false, error: 'Não foi possível ligar ao servidor.' };
  }
}

export interface CreateBookingInput {
  listingId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
}

interface Store {
  currentUser: User | null;
  listings: Listing[];
  bookings: Booking[];
  blocks: DateBlock[];
  reviews: Review[];
  notifications: AppNotification[];
  favorites: string[];
  toasts: { id: string; text: string; tone: 'ok' | 'err' | 'info' }[];
  toast: (text: string, tone?: 'ok' | 'err' | 'info') => void;
  loading: boolean;

  login: (email: string, password: string) => Promise<string | null>;
  register: (name: string, email: string, password: string) => Promise<string | null>;
  logout: () => Promise<void>;
  becomeHost: (legalName: string, phone: string) => Promise<boolean>;

  isFavorite: (listingId: string) => boolean;
  toggleFavorite: (listingId: string) => Promise<void>;

  isAvailable: (listingId: string, checkIn: string, checkOut: string, excludeBookingId?: string) => boolean;
  unavailableDates: (listingId: string) => Set<string>;
  activeClaims: (listingId: string) => { start: string; end: string }[];

  createBooking: (payload: CreateBookingInput) => Promise<Booking | null>;
  payBooking: (bookingId: string, method: string) => Promise<boolean>;
  cancelBooking: (bookingId: string, reason?: string) => Promise<boolean>;
  expireHolds: () => Promise<void>;

  addBlock: (listingId: string, start: string, end: string, reason: string) => Promise<boolean>;
  removeBlock: (blockId: string) => Promise<boolean>;
  createListing: (listing: Listing) => Promise<boolean>;
  updateListing: (id: string, patch: Partial<Listing>) => Promise<boolean>;
  setListingStatus: (id: string, status: Listing['status']) => Promise<boolean>;

  addReview: (r: { bookingId: string; rating: number; comment: string }) => Promise<boolean>;
  markNotificationsRead: (userId: string) => Promise<void>;
}

const StoreContext = createContext<Store | null>(null);

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore fora do StoreProvider');
  return ctx;
}

function uid(prefix: string): string {
  return prefix + '_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ServerState>(EMPTY_STATE);
  const [toasts, setToasts] = useState<Store['toasts']>([]);
  const [loading, setLoading] = useState(true);

  const toast = useCallback((text: string, tone: 'ok' | 'err' | 'info' = 'ok') => {
    const id = uid('toast');
    setToasts((t) => [...t.slice(-3), { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const refresh = useCallback(async () => {
    const r = await api<ServerState>('/api/state');
    if (r.ok && r.data) setState(r.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
    const t = setInterval(() => {
      void refresh();
    }, 30000);
    return () => clearInterval(t);
  }, [refresh]);

  const login = useCallback(
    async (email: string, password: string) => {
      const r = await api<{ user: User }>('/api/auth/login', 'POST', { email, password });
      if (!r.ok) return r.error ?? 'Não foi possível iniciar sessão.';
      await refresh();
      return null;
    },
    [refresh],
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const r = await api<{ user: User }>('/api/auth/register', 'POST', { name, email, password });
      if (!r.ok) return r.error ?? 'Não foi possível criar a conta.';
      await refresh();
      return null;
    },
    [refresh],
  );

  const logout = useCallback(async () => {
    await api('/api/auth/logout', 'POST');
    setState(EMPTY_STATE);
    await refresh();
  }, [refresh]);

  const becomeHost = useCallback(
    async (legalName: string, phone: string) => {
      const r = await api('/api/me/host', 'POST', { legalName, phone });
      if (!r.ok) {
        toast(r.error ?? 'Não foi possível activar a conta de anfitrião.', 'err');
        return false;
      }
      await refresh();
      return true;
    },
    [refresh, toast],
  );

  const toggleFavorite = useCallback(
    async (listingId: string) => {
      const r = await api('/api/favorites', 'POST', { listingId });
      if (!r.ok) {
        toast(r.error ?? 'Não foi possível actualizar os favoritos.', 'err');
        return;
      }
      await refresh();
    },
    [refresh, toast],
  );

  const isFavorite = useCallback((listingId: string) => state.favorites.includes(listingId), [state.favorites]);

  const isAvailable = useCallback(
    (listingId: string, checkIn: string, checkOut: string, _excludeBookingId?: string) => {
      if (!checkIn || !checkOut || checkIn >= checkOut) return true;
      const ranges = state.busy[listingId] ?? [];
      return !ranges.some((b) => overlaps(checkIn, checkOut, b.start, b.end));
    },
    [state.busy],
  );

  const activeClaims = useCallback((listingId: string) => state.busy[listingId] ?? [], [state.busy]);

  const unavailableDates = useCallback(
    (listingId: string) => {
      const set = new Set<string>();
      for (const c of state.busy[listingId] ?? []) {
        let cur = c.start;
        let guard = 0;
        while (cur < c.end && guard++ < 400) {
          set.add(cur);
          cur = addDays(cur, 1);
        }
      }
      return set;
    },
    [state.busy],
  );

  const createBooking = useCallback(
    async (payload: CreateBookingInput) => {
      const r = await api<{ booking: Booking }>('/api/bookings', 'POST', payload);
      if (!r.ok || !r.data) {
        toast(r.error ?? 'Não foi possível criar a reserva.', 'err');
        return null;
      }
      await refresh();
      return r.data.booking;
    },
    [refresh, toast],
  );

  const payBooking = useCallback(
    async (bookingId: string, method: string) => {
      const r = await api(`/api/bookings/${bookingId}/pay`, 'POST', { method });
      if (!r.ok) {
        toast(r.error ?? 'Não foi possível confirmar o pagamento.', 'err');
        return false;
      }
      await refresh();
      return true;
    },
    [refresh, toast],
  );

  const cancelBooking = useCallback(
    async (bookingId: string, reason?: string) => {
      const r = await api(`/api/bookings/${bookingId}/cancel`, 'POST', { reason });
      if (!r.ok) {
        toast(r.error ?? 'Não foi possível cancelar a reserva.', 'err');
        return false;
      }
      await refresh();
      return true;
    },
    [refresh, toast],
  );

  const expireHolds = useCallback(async () => {
    await refresh();
  }, [refresh]);

  const addBlock = useCallback(
    async (listingId: string, start: string, end: string, reason: string) => {
      const r = await api('/api/blocks', 'POST', { listingId, start, end, reason });
      if (!r.ok) {
        toast(r.error ?? 'Não foi possível bloquear as datas.', 'err');
        return false;
      }
      await refresh();
      return true;
    },
    [refresh, toast],
  );

  const removeBlock = useCallback(
    async (blockId: string) => {
      const r = await api(`/api/blocks/${blockId}`, 'DELETE');
      if (!r.ok) {
        toast(r.error ?? 'Não foi possível remover o bloqueio.', 'err');
        return false;
      }
      await refresh();
      return true;
    },
    [refresh, toast],
  );

  const createListing = useCallback(
    async (listing: Listing) => {
      const r = await api('/api/listings', 'POST', listing);
      if (!r.ok) {
        toast(r.error ?? 'Não foi possível criar o anúncio.', 'err');
        return false;
      }
      await refresh();
      return true;
    },
    [refresh, toast],
  );

  const updateListing = useCallback(
    async (id: string, patch: Partial<Listing>) => {
      const r = await api(`/api/listings/${id}`, 'PATCH', patch);
      if (!r.ok) {
        toast(r.error ?? 'Não foi possível actualizar o anúncio.', 'err');
        return false;
      }
      await refresh();
      return true;
    },
    [refresh, toast],
  );

  const setListingStatus = useCallback(
    async (id: string, status: Listing['status']) => {
      const r = await api(`/api/listings/${id}`, 'PATCH', { status });
      if (!r.ok) {
        toast(r.error ?? 'Não foi possível alterar o estado do anúncio.', 'err');
        return false;
      }
      await refresh();
      return true;
    },
    [refresh, toast],
  );

  const addReview = useCallback(
    async (input: { bookingId: string; rating: number; comment: string }) => {
      const r = await api('/api/reviews', 'POST', input);
      if (!r.ok) {
        toast(r.error ?? 'Não foi possível publicar a avaliação.', 'err');
        return false;
      }
      await refresh();
      return true;
    },
    [refresh, toast],
  );

  const markNotificationsRead = useCallback(async (_userId: string) => {
    setState((p) => ({ ...p, notifications: p.notifications.map((n) => ({ ...n, read: true })) }));
    await api('/api/notifications/read', 'POST');
  }, []);

  const value: Store = {
    currentUser: state.user,
    listings: state.listings,
    bookings: state.bookings,
    blocks: state.blocks,
    reviews: state.reviews,
    notifications: state.notifications,
    favorites: state.favorites,
    toasts,
    toast,
    loading,
    login,
    register,
    logout,
    becomeHost,
    isFavorite,
    toggleFavorite,
    isAvailable,
    unavailableDates,
    activeClaims,
    createBooking,
    payBooking,
    cancelBooking,
    expireHolds,
    addBlock,
    removeBlock,
    createListing,
    updateListing,
    setListingStatus,
    addReview,
    markNotificationsRead,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
