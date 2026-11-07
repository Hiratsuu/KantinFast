import { History, Home, User } from 'lucide-react';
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

export function BottomNav() {
  const { screen, goHome, goToHistory, goToProfile, openStall, selectedStallId } = useApp();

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

  const activeScreen: Screen = screen === 'menu' ? 'home' : screen;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white/95 pb-[calc(env(safe-area-inset-bottom,0px)+0.25rem)] pt-2 backdrop-blur-lg md:hidden">
      <div className="mx-auto flex max-w-md items-center justify-around px-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeScreen === item.key;
          return (
            <button
              key={item.key}
              onClick={() => handleNav(item.key)}
              className="btn-press flex flex-1 flex-col items-center gap-1 py-1.5"
            >
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-primary-100 text-primary-600'
                    : 'text-stone-400'
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <span
                className={`text-[11px] font-bold transition-colors ${
                  isActive ? 'text-primary-600' : 'text-stone-400'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
