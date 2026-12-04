export interface OrderReadyDetail {
  queueCode: string;
  stallName: string;
}

const ORDER_READY_EVENT = 'kantinfast:order-ready';
const DEDUPE_WINDOW_MS = 5000;
const recentNotifications = new Map<string, number>();

/**
 * Mengirim notifikasi “pesanan siap” sekali per kode antrean dalam jendela
 * waktu singkat. Dipakai oleh timer global dan tombol simulasi agar
 * pop-up/suara tidak muncul dua kali untuk transisi yang sama.
 */
export function notifyOrderReady(detail: OrderReadyDetail) {
  if (typeof window === 'undefined') return;

  const now = Date.now();
  const lastSent = recentNotifications.get(detail.queueCode) ?? 0;
  if (now - lastSent < DEDUPE_WINDOW_MS) return;

  recentNotifications.set(detail.queueCode, now);
  window.dispatchEvent(
    new CustomEvent<OrderReadyDetail>(ORDER_READY_EVENT, { detail }),
  );
}

export function subscribeOrderReady(handler: (detail: OrderReadyDetail) => void) {
  const listener = (event: Event) => {
    handler((event as CustomEvent<OrderReadyDetail>).detail);
  };

  window.addEventListener(ORDER_READY_EVENT, listener);
  return () => window.removeEventListener(ORDER_READY_EVENT, listener);
}
