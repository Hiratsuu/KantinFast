import { useEffect, useMemo } from 'react';
import { AppProvider, useApp } from '@/store';
import { Toaster } from '@/components/Toaster';
import { BottomNav } from '@/components/BottomNav';
import { DesktopNav } from '@/components/DesktopNav';
import { Home } from '@/pages/Home';
import { MenuPage } from '@/pages/MenuPage';
import { Tracking } from '@/pages/Tracking';
import { HistoryPage } from '@/pages/HistoryPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { CartSheet } from '@/components/CartSheet';
import { IdentitySheet } from '@/components/IdentitySheet';
import { StallChangeDialog } from '@/components/StallChangeDialog';
import { getOrdersByQueueCodes, updateOrderStatus } from '@/lib/orders';
import type { OrderStatus } from '@/lib/types';

// Waktu simulasi perpindahan status otomatis (detik)
const COOKING_DELAY_SEC = 15; // 15 detik -> Sedang Dimasak
const READY_DELAY_SEC = 45;   // 45 detik -> Siap Diambil

function AppContent() {
  const { screen, history, updateHistoryStatus } = useApp();

  const activeQueueCodes = useMemo(
    () =>
      history
        .filter((order) => order.status !== 'ready')
        .map((order) => order.queue_code),
    [history],
  );

  // TIMER GLOBAL: memajukan status semua pesanan aktif berdasarkan waktu pembuatannya,
  // sehingga pesanan lama tidak tertinggal saat pengguna membuat pesanan baru.
  useEffect(() => {
    if (activeQueueCodes.length === 0) return;

    const timer = setInterval(async () => {
      try {
        const orders = await getOrdersByQueueCodes(activeQueueCodes);

        for (const currentOrder of orders) {
          if (!currentOrder || currentOrder.status === 'ready') continue;

          // Hitung selisih detik sejak pesanan dibuat
          const createdTime = currentOrder.created_at
            ? new Date(currentOrder.created_at).getTime()
            : Date.now();
          const elapsedSec = Math.floor((Date.now() - createdTime) / 1000);

          let targetStatus: OrderStatus = currentOrder.status;
          if (elapsedSec >= READY_DELAY_SEC) {
            targetStatus = 'ready';
          } else if (elapsedSec >= COOKING_DELAY_SEC) {
            targetStatus = 'cooking';
          }

          // Jika status harus maju, sinkronkan ke database/localStorage & store
          if (targetStatus !== currentOrder.status) {
            await updateOrderStatus(currentOrder.queue_code, targetStatus);
            updateHistoryStatus(currentOrder.queue_code, targetStatus);
          }
        }
      } catch (err) {
        console.error('Background timer error:', err);
      }
    }, 2000); // Evaluasi tiap 2 detik tanpa henti

    return () => clearInterval(timer);
  }, [activeQueueCodes, updateHistoryStatus]);

  return (
    <div className="min-h-screen bg-stone-50">
      <DesktopNav />

      {screen === 'home' && <Home />}
      {screen === 'menu' && <MenuPage />}
      {screen === 'tracking' && <Tracking />}
      {screen === 'history' && <HistoryPage />}
      {screen === 'profile' && <ProfilePage />}

      {/* Global modals */}
      <CartSheet />
      <IdentitySheet />
      <StallChangeDialog />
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