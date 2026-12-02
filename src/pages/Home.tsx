import { useMemo, useState } from 'react';
import { ChevronRight, Clock, Flame, Package, Search, Star, UtensilsCrossed } from 'lucide-react';
import { STALLS } from '@/lib/data';
import type { Stall } from '@/lib/types';
import { useApp } from '@/store-context';
import { CartBadge } from '@/components/CartBadge';

export function Home() {
  const {
    cartCount,
    openCart,
    openStall,
    lastOrderQueueCode,
    history,
    goToTracking,
  } = useApp();
  const [query, setQuery] = useState('');

  const activeOrder = useMemo(() => {
    if (!lastOrderQueueCode) return null;
    return (
      history.find(
        (order) => order.queue_code === lastOrderQueueCode && order.status !== 'ready',
      ) ?? null
    );
  }, [history, lastOrderQueueCode]);

  const filteredStalls = useMemo(() => {
    if (!query.trim()) return STALLS;
    const q = query.toLowerCase();
    return STALLS.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.tagline.toLowerCase().includes(q) ||
        s.menu.some((m) => m.name.toLowerCase().includes(q)),
    );
  }, [query]);

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-gradient-to-b from-primary-700 to-primary-600 pb-5 pt-[calc(env(safe-area-inset-top,0px)+1.5rem)] text-white shadow-lg md:top-16 md:pb-8 md:pt-8">
        <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
          <div className="flex items-center justify-between md:hidden">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
                <UtensilsCrossed className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold leading-none tracking-tight">KantinFast</h1>
                <p className="mt-0.5 text-xs text-white/90">Pesan dulu, ambil pas datang!</p>
              </div>
            </div>
            <CartBadge count={cartCount} onClick={openCart} />
          </div>

          <div className="md:flex md:items-center md:justify-between md:gap-10">
            <div className="hidden md:block md:max-w-xl">
              <h1 className="text-3xl font-extrabold tracking-tight">Mau makan apa hari ini?</h1>
              <p className="mt-2 text-sm font-medium text-white/90">
                Pilih stan favoritmu, pesan sekarang, dan ambil tanpa ngantri!.
              </p>
            </div>

            {/* Banner */}
            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-primary-900/25 px-4 py-3 backdrop-blur-sm md:mt-0 md:max-w-md md:flex-1">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20">
                <Clock className="h-[18px] w-[18px]" />
              </div>
              <p className="text-sm font-medium leading-snug text-white">
                Pesan sebelum kelas bubar, makanan siap pas kamu tiba!
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-5 pb-28 md:px-8 md:pb-16">
        {/* Search */}
        <div className="-mt-3 mb-5 md:mt-0 md:mb-6">
          <div className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-md ring-1 ring-stone-200/60">
            <Search className="h-5 w-5 shrink-0 text-stone-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari warung atau menu..."
              className="w-full bg-transparent text-sm font-medium text-stone-700 placeholder:text-stone-500 focus:outline-none"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="text-xs font-semibold text-stone-500 hover:text-stone-600"
              >
                Hapus
              </button>
            )}
          </div>
        </div>

        {/* Active order */}
        {activeOrder && (
          <button
            onClick={() => goToTracking(activeOrder.queue_code)}
            className="mb-5 flex w-full items-center gap-3 rounded-2xl bg-white px-4 py-3 text-left shadow-sm ring-1 ring-primary-200/70 transition-shadow hover:shadow-md md:mb-6"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
              <Package className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-wide text-primary-700">
                Pesanan Aktif
              </p>
              <p className="truncate text-sm font-bold text-stone-800">
                #{activeOrder.queue_code} ·{' '}
                {activeOrder.status === 'cooking' ? 'Sedang dimasak' : 'Diproses'}
              </p>
            </div>
            <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-primary-700">
              Lihat Tiket
              <ChevronRight className="h-4 w-4" />
            </span>
          </button>
        )}

        {/* Section title */}
        <div className="mb-3 flex items-center justify-between md:mb-4">
          <h2 className="text-base font-bold text-stone-800 md:text-lg">Daftar Stan Kantin</h2>
          <span className="text-xs font-medium text-stone-500">{filteredStalls.length} stan</span>
        </div>

        {/* Stall list */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {filteredStalls.map((stall) => (
            <StallCard key={stall.id} stall={stall} onClick={() => openStall(stall.id)} />
          ))}
          {filteredStalls.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-2xl bg-white py-12 text-center shadow-sm md:col-span-full">
              <Search className="mb-3 h-8 w-8 text-stone-300" />
              <p className="text-sm font-medium text-stone-500">
                Tidak ada warung atau menu yang cocok.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function StallCard({ stall, onClick }: { stall: Stall; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="btn-press group block w-full overflow-hidden rounded-3xl bg-white text-left shadow-sm ring-1 ring-stone-200/60 transition-shadow hover:shadow-md"
    >
      <div className="relative h-36 w-full overflow-hidden md:h-44">
        <img
          src={stall.image}
          alt={stall.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 backdrop-blur">
          <Star className="h-3.5 w-3.5 fill-warning-500 text-warning-500" />
          <span className="text-xs font-bold text-stone-800">{stall.rating}</span>
        </div>
        <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-success-500/90 px-2.5 py-1 backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-white" />
          <span className="text-xs font-bold text-white">Buka</span>
        </div>
        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="text-lg font-bold leading-tight text-white drop-shadow md:text-xl">{stall.name}</h3>
        </div>
      </div>
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <Flame className="h-4 w-4 text-primary-500" />
          <p className="text-sm font-medium text-stone-600">{stall.tagline}</p>
        </div>
        <p className="text-xs font-semibold text-stone-500">{stall.menu.length} menu</p>
      </div>
    </button>
  );
}
