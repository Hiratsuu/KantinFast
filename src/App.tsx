import { useEffect, useMemo } from 'react';
import { AppProvider } from '@/store';
import { useApp } from '@/store-context';
import { Toaster } from '@/components/Toaster';
import { BottomNav } from '@/components/BottomNav';
import { DesktopNav } from '@/components/DesktopNav';
import { Home } from '@/pages/Home';
import { MenuPage } from '@/pages/MenuPage';
import { Tracking } from '@/pages/Tracking';
import { HistoryPage } from '@/pages/HistoryPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { AuthPage } from '@/pages/AuthPage';
import { CartSheet } from '@/components/CartSheet';
import { IdentitySheet } from '@/components/IdentitySheet';
import { OrderReadyAlert } from '@/components/OrderReadyAlert';
import { StallChangeDialog } from '@/components/StallChangeDialog';
import { getOrdersByQueueCodes, updateOrderStatus } from '@/lib/orders';
import { getStatusDelays } from '@/lib/simulation';
import { DEMO_ACCOUNT } from '@/lib/auth';
import { notifyOrderReady } from '@/lib/notifications';
import type { OrderStatus, OrderTiming } from '@/lib/types';

function AppContent() {
  const {
    screen,
    history,
    updateHistoryStatus,
    closeCart,
    closeIdentity,
    cancelStallChange,
  } = useApp();

  const activeQueueCodes = useMemo(
    () =>
      history
        .filter((order) => order.status !== 'ready')
        .map((order) => order.queue_code),
    [history],
  );

  // Tutup modal dengan tombol Escape agar bisa dipakai tanpa mouse.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      closeCart();
      closeIdentity();
      cancelStallChange();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeCart, closeIdentity, cancelStallChange]);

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
          // Pesanan lama belum menyimpan timing: anggap akun demo tetap cepat,
          // akun lain mengikuti waktu nyata.
          const timing: OrderTiming =
            currentOrder.timing ??
            (currentOrder.customer_nim === DEMO_ACCOUNT.nim ? 'demo' : 'realtime');
          const { cookingSec, readySec } = getStatusDelays(currentOrder.pickup_option, timing);

          let targetStatus: OrderStatus = currentOrder.status;
          if (elapsedSec >= readySec) {
            targetStatus = 'ready';
          } else if (elapsedSec >= cookingSec) {
            targetStatus = 'cooking';
          }

          // Jika status harus maju, sinkronkan ke database/localStorage & store
          if (targetStatus !== currentOrder.status) {
            if (targetStatus === 'ready') {
              notifyOrderReady({
                queueCode: currentOrder.queue_code,
                stallName: currentOrder.stall_name,
              });
            }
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
      <OrderReadyAlert />
      <Toaster />

      {/* Bottom navigation — hidden on tracking (has its own bottom actions) */}
      {screen !== 'tracking' && <BottomNav />}
    </div>
  );
}

function AppGate() {
  const { session } = useApp();

  if (!session) {
    return (
      <div className="min-h-screen bg-stone-50">
        <AuthPage />
        <Toaster />
      </div>
    );
  }

  return <AppContent />;
}

export default function App() {
  return (
    <AppProvider>
      <AppGate />
    </AppProvider>
  );
}