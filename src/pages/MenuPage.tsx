import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Clock, Plus, Star, UtensilsCrossed } from 'lucide-react';
import { STALLS, formatRupiah } from '@/lib/data';
import type { MenuItem } from '@/lib/types';
import { useApp } from '@/store-context';
import { CartBadge } from '@/components/CartBadge';

type MenuCategory = MenuItem['category'];

const CATEGORY_ORDER: MenuCategory[] = ['Makanan', 'Minuman', 'Cemilan'];

export function MenuPage() {
  const { selectedStallId, goHome, cartCount, openCart, addToCart, cartTotal, cart } = useApp();
  const stall = STALLS.find((s) => s.id === selectedStallId);
  const [activeCategory, setActiveCategory] = useState<'all' | MenuCategory>('all');

  // Kembali ke "Semua" saat pindah stan agar tidak terjebak di kategori kosong.
  useEffect(() => {
    setActiveCategory('all');
  }, [selectedStallId]);

  // Hanya tampilkan kategori yang benar-benar tersedia di stan ini.
  const categories = useMemo<Array<'all' | MenuCategory>>(() => {
    if (!stall) return ['all'];
    return [
      'all',
      ...CATEGORY_ORDER.filter((category) =>
        stall.menu.some((item) => item.category === category),
      ),
    ];
  }, [stall]);

  const visibleCategory = categories.includes(activeCategory) ? activeCategory : 'all';

  const filteredMenu = useMemo(() => {
    if (!stall) return [];
    if (visibleCategory === 'all') return stall.menu;
    return stall.menu.filter((m) => m.category === visibleCategory);
  }, [stall, visibleCategory]);

  if (!stall) return null;

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white pb-3 pt-[calc(env(safe-area-inset-top,0px)+1.25rem)] shadow-sm md:top-16 md:pb-4 md:pt-4">
        <div className="mx-auto w-full max-w-6xl px-4 md:px-8">
          <div className="flex items-center justify-between">
            <button
              onClick={goHome}
              className="btn-press flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-200"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali
            </button>
            <div className="md:hidden">
              <CartBadge count={cartCount} onClick={openCart} />
            </div>
          </div>

          {/* Stall info */}
          <div className="mt-3 flex items-center gap-3 md:mt-4">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl md:h-20 md:w-20">
              <img src={stall.image} alt={stall.name} className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-lg font-bold text-stone-800 md:text-2xl">{stall.name}</h1>
              <div className="mt-1 flex items-center gap-3">
                <span className="flex items-center gap-1 text-xs font-semibold text-stone-600">
                  <Star className="h-3.5 w-3.5 fill-warning-500 text-warning-500" />
                  {stall.rating}
                </span>
                <span className="flex items-center gap-1.5 rounded-full bg-success-50 px-2 py-0.5 text-xs font-bold text-success-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-success-500" />
                  Buka Sekarang
                </span>
              </div>
            </div>
          </div>

          {/* Category tabs */}
          <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`btn-press shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                  visibleCategory === cat
                    ? 'bg-primary-700 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {cat === 'all' ? 'Semua' : cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-32 pt-4 md:px-8 md:pb-24">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {filteredMenu.map((item) => (
            <MenuItemCard
              key={item.id}
              item={item}
              qty={cart.find((c) => c.id === item.id)?.qty ?? 0}
              onAdd={() => addToCart(item, stall.id)}
            />
          ))}

          {filteredMenu.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-3xl bg-white px-6 py-14 text-center shadow-sm ring-1 ring-stone-200/60 md:col-span-full">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-50">
                <UtensilsCrossed className="h-8 w-8 text-primary-300" />
              </div>
              <p className="text-sm font-bold text-stone-700">Belum ada menu di kategori ini</p>
              <p className="mt-1 text-xs text-stone-500">
                Coba pilih kategori lain atau lihat semua menu yang tersedia.
              </p>
              <button
                onClick={() => setActiveCategory('all')}
                className="btn-press mt-5 rounded-full bg-primary-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-primary-800"
              >
                Lihat Semua Menu
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Floating cart bar */}
      {cartCount > 0 && (
        <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom,0px)+5.75rem)] z-50 px-4 md:bottom-6">
          <button
            onClick={openCart}
            className="btn-press mx-auto flex w-full max-w-md items-center justify-between rounded-2xl bg-primary-700 px-5 py-4 text-white shadow-xl shadow-primary-600/30 hover:bg-primary-800 md:max-w-lg"
          >
            <div className="flex items-center gap-3">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">
                <UtensilsCrossed className="h-[18px] w-[18px]" />
                <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-white px-1 text-[11px] font-bold text-primary-700">
                  {cartCount}
                </span>
              </div>
              <span className="text-sm font-bold">Lihat Keranjang</span>
            </div>
            <span className="text-base font-extrabold">{formatRupiah(cartTotal)}</span>
          </button>
        </div>
      )}
    </div>
  );
}

function MenuItemCard({
  item,
  qty,
  onAdd,
}: {
  item: MenuItem;
  qty: number;
  onAdd: () => void;
}) {
  return (
    <div className="flex gap-4 rounded-3xl bg-white p-3 shadow-sm ring-1 ring-stone-200/60 md:p-4">
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl md:h-28 md:w-28">
        <img src={item.image} alt={item.name} loading="lazy" className="h-full w-full object-cover" />
        <div className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-full bg-stone-900/80 px-2 py-0.5 backdrop-blur">
          <Clock className="h-3 w-3 text-white" />
          <span className="text-[10px] font-bold text-white">±{item.cookTime} mnt</span>
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div>
          <h2 className="text-sm font-bold leading-snug text-stone-800 md:text-base">{item.name}</h2>
          <p className="mt-0.5 line-clamp-2 text-xs text-stone-500 md:text-sm">{item.description}</p>
        </div>
        <div className="flex items-end justify-between">
          <span className="text-base font-extrabold text-primary-700">
            {formatRupiah(item.price)}
          </span>
          {qty > 0 ? (
            <div className="flex items-center gap-2.5">
              <span className="animate-scale-in rounded-lg bg-primary-50 px-2 py-1 text-xs font-bold text-primary-700">
                {qty}x
              </span>
              <button
                onClick={onAdd}
                aria-label={`Tambah satu ${item.name}`}
                className="btn-press flex h-9 w-9 items-center justify-center rounded-xl bg-primary-700 text-white shadow-sm hover:bg-primary-800"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              onClick={onAdd}
              className="btn-press flex items-center gap-1 rounded-xl bg-primary-50 px-3 py-2 text-sm font-bold text-primary-700 hover:bg-primary-100"
            >
              <Plus className="h-4 w-4" />
              Tambah
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
