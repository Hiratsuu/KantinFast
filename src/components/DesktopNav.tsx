import { History, Home, ShoppingBag, User, UtensilsCrossed } from 'lucide-react';
import type { Screen } from '@/lib/types';
import { useApp } from '@/store';

interface NavItem {
  key: Screen;
  label: string;
  icon: typeof Home;
}

const NAV_ITEMS: NavItem[] = [
  { key: 'home', label: 'Beranda', icon: Home },
  { key: 'history', label: 'Riwayat', icon: History },
  { key: 'profile', label: 'Profil', icon: User },
];

export function DesktopNav() {
  const {
    screen,
    goHome,
    goToHistory,
    goToProfile,
    openStall,
    selectedStallId,
    cartCount,
    openCart,
  } = useApp();

  const activeScreen: Screen = screen === 'menu' ? 'home' : screen;

  const handleNav = (key: Screen) => {
    if (key === 'home') {
      if (selectedStallId && screen === 'menu') {
        openStall(selectedStallId);
      } else {
        goHome();
      }
    } else if (key === 'history') {
      goToHistory();
    } else if (key === 'profile') {
      goToProfile();
    }
  };

  return (
    <header className="sticky top-0 z-40 hidden border-b border-stone-200/80 bg-white/90 backdrop-blur-lg md:block">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-6 lg:px-8">
        <button
          onClick={() => handleNav('home')}
          className="btn-press flex shrink-0 items-center gap-2.5"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white shadow-sm shadow-primary-600/30">
            <UtensilsCrossed className="h-5 w-5" />
          </div>
          <div className="text-left">
            <p className="text-base font-extrabold leading-none tracking-tight text-stone-800">
              KantinFast
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-stone-400">
              Pesan dulu, ambil pas datang!
            </p>
          </div>
        </button>

        <nav className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeScreen === item.key;
            return (
              <button
                key={item.key}
                onClick={() => handleNav(item.key)}
                className={`btn-press flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-stone-500 hover:bg-stone-100 hover:text-stone-700'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          onClick={openCart}
          className="btn-press relative flex shrink-0 items-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-primary-600/20 hover:bg-primary-700"
        >
          <ShoppingBag className="h-4 w-4" />
          Keranjang
          {cartCount > 0 && (
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-bold text-primary-600">
              {cartCount > 99 ? '99+' : cartCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
