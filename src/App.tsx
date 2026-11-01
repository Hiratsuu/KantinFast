import { AppProvider, useApp } from '@/store';
import { Toaster } from '@/components/Toaster';
import { BottomNav } from '@/components/BottomNav';
import { Home } from '@/pages/Home';
import { MenuPage } from '@/pages/MenuPage';
import { Tracking } from '@/pages/Tracking';
import { HistoryPage } from '@/pages/HistoryPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { CartSheet } from '@/components/CartSheet';
import { IdentitySheet } from '@/components/IdentitySheet';

function AppContent() {
  const { screen } = useApp();

  return (
    <div className="min-h-screen bg-stone-50">
      {screen === 'home' && <Home />}
      {screen === 'menu' && <MenuPage />}
      {screen === 'tracking' && <Tracking />}
      {screen === 'history' && <HistoryPage />}
      {screen === 'profile' && <ProfilePage />}

      {/* Global modals */}
      <CartSheet />
      <IdentitySheet />
      <Toaster />

      {/* Bottom navigation — hidden on tracking (has its own bottom actions) */}
      {screen !== 'tracking' && <BottomNav />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
