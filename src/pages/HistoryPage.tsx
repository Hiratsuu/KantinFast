import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  RotateCcw,
  Receipt,
  Store,
  UtensilsCrossed,
} from 'lucide-react';
import { formatRupiah } from '@/lib/data';
import type { HistoryOrder, OrderStatus } from '@/lib/types';
import { getOrderStatuses } from '@/lib/orders';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useApp } from '@/store-context';

const STATUS_META: Record<
  OrderStatus,
  { label: string; icon: typeof CheckCircle2; badgeClass: string; textClass: string }
> = {
  received: {
    label: 'Diproses',
    icon: Clock,
    badgeClass: 'bg-warning-50',
    textClass: 'text-warning-600',
  },
  cooking: {
    label: 'Sedang Dimasak',
    icon: UtensilsCrossed,
    badgeClass: 'bg-primary-50',
    textClass: 'text-primary-700',
  },
  ready: {
    label: 'Siap Diambil',
    icon: CheckCircle2,
    badgeClass: 'bg-success-50',
    textClass: 'text-success-700',
  },
};

export function HistoryPage() {
  const { history, cart, cartCount, goHome, reorder, goToTracking, updateHistoryStatus } = useApp();
  const [pendingReorder, setPendingReorder] = useState<HistoryOrder | null>(null);

  const handleReorder = (order: HistoryOrder) => {
    // Kalau keranjang masih kosong, langsung masukkan. Kalau sudah ada isinya,
    // minta konfirmasi dulu agar pesanan lama tidak tertimpa tanpa sadar.
    if (cart.length === 0) {
      reorder(order);
      return;
    }
    setPendingReorder(order);
  };

  const confirmReorder = () => {
    const order = pendingReorder;
    setPendingReorder(null);
    if (order) reorder(order);
  };

  const sortedHistory = useMemo(() => {
    return [...history].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
  }, [history]);

  // Keep the status shown in history in sync with the real order status.
  useEffect(() => {
    if (history.length === 0) return;
    let cancelled = false;

    getOrderStatuses(history.map((order) => order.queue_code))
      .then((statuses) => {
        if (cancelled) return;
        Object.entries(statuses).forEach(([queueCode, status]) => {
          updateHistoryStatus(queueCode, status);
        });
      })
      .catch((err) => console.error(err));

    return () => {
      cancelled = true;
    };
  }, [history, updateHistoryStatus]);

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white pb-3 pt-[calc(env(safe-area-inset-top,0px)+1.25rem)] shadow-sm md:top-16 md:pb-4 md:pt-4">
        <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
          <div className="flex items-center gap-2">
            <HistoryIcon />
            <h1 className="text-lg font-bold text-stone-800 md:text-xl">Riwayat Pesanan</h1>
          </div>
          <p className="mt-0.5 text-xs text-stone-500">
            {history.length > 0 ? `${history.length} pesanan tersimpan` : 'Belum ada pesanan'}
          </p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-5 pb-28 pt-4 md:px-8 md:pb-16">
        {sortedHistory.length === 0 ? (
          <EmptyState onGoHome={goHome} />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {sortedHistory.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onReorder={() => handleReorder(order)}
                onViewStatus={() => goToTracking(order.queue_code)}
              />
            ))}
          </div>
        )}
      </main>

      <ConfirmDialog
        open={pendingReorder !== null}
        title="Ganti isi keranjang?"
        description={
          <>
            Keranjangmu masih berisi <strong className="font-bold text-stone-700">{cartCount} item</strong>.
            Pesan lagi dari{' '}
            <strong className="font-bold text-stone-700">{pendingReorder?.stall_name}</strong> akan
            mengganti seluruh isi keranjang saat ini.
          </>
        }
        confirmLabel="Ya, ganti keranjang"
        cancelLabel="Batal"
        tone="warning"
        onConfirm={confirmReorder}
        onCancel={() => setPendingReorder(null)}
      />
    </div>
  );
}

function HistoryIcon() {
  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-50">
      <Receipt className="h-[18px] w-[18px] text-primary-700" />
    </div>
  );
}

function EmptyState({ onGoHome }: { onGoHome: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl bg-white px-6 py-16 text-center shadow-sm ring-1 ring-stone-200/60 md:mx-auto md:max-w-2xl">
      <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary-50">
        <UtensilsCrossed className="h-9 w-9 text-primary-300" />
      </div>
      <p className="text-base font-bold text-stone-700">Belum ada riwayat pesanan</p>
      <p className="mt-1.5 text-sm text-stone-500">Yuk jajan dulu!</p>
      <button
        onClick={onGoHome}
        className="btn-press mt-6 flex items-center gap-1.5 rounded-full bg-primary-700 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-primary-600/30 hover:bg-primary-800"
      >
        <UtensilsCrossed className="h-4 w-4" />
        Mulai Pesan
      </button>
    </div>
  );
}

function OrderCard({
  order,
  onReorder,
  onViewStatus,
}: {
  order: HistoryOrder;
  onReorder: () => void;
  onViewStatus: () => void;
}) {
  const date = new Date(order.created_at);
  const dateStr = date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const timeStr = date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const itemCount = order.items.reduce((s, i) => s + i.qty, 0);
  const statusMeta = STATUS_META[order.status] ?? STATUS_META.received;
  const StatusIcon = statusMeta.icon;

  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-stone-200/60">
      {/* Top: date + status */}
      <div className="flex items-center justify-between border-b border-stone-100 px-4 py-3">
        <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
          <Calendar className="h-3.5 w-3.5" />
          <span>{dateStr}</span>
          <span className="text-stone-300">·</span>
          <Clock className="h-3.5 w-3.5" />
          <span>{timeStr}</span>
        </div>
        <div className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 ${statusMeta.badgeClass}`}>
          <StatusIcon className={`h-3.5 w-3.5 ${statusMeta.textClass}`} />
          <span className={`text-[11px] font-bold ${statusMeta.textClass}`}>
            {statusMeta.label}
          </span>
        </div>
      </div>

      {/* Middle: stall + items */}
      <div className="px-4 py-4">
        <div className="mb-2.5 flex items-center gap-2">
          <Store className="h-4 w-4 text-primary-500" />
          <span className="text-sm font-bold text-stone-800">{order.stall_name}</span>
        </div>

        {/* Item thumbnails */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {order.items.map((item) => (
            <div key={item.id} className="flex shrink-0 items-center gap-2 rounded-xl bg-stone-50 px-2.5 py-2">
              <img
                src={item.image}
                alt={item.name}
                className="h-9 w-9 rounded-lg object-cover"
              />
              <div className="pr-1">
                <p className="max-w-[140px] truncate text-xs font-semibold text-stone-700">{item.name}</p>
                <p className="text-[11px] text-stone-500">{item.qty}x {formatRupiah(item.price)}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-stone-500">{itemCount} item · #{order.queue_code}</span>
          <span className="text-base font-extrabold text-primary-700">
            {formatRupiah(order.total_amount)}
          </span>
        </div>
      </div>

      {/* Bottom: actions */}
      <div className="flex gap-2 border-t border-stone-100 px-4 py-3">
        <button
          onClick={onViewStatus}
          className="btn-press flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-stone-100 py-2.5 text-sm font-bold text-stone-600 hover:bg-stone-200"
        >
          <Eye className="h-4 w-4" />
          Lihat Tiket
        </button>
        <button
          onClick={onReorder}
          className="btn-press flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary-700 py-2.5 text-sm font-bold text-white shadow-sm shadow-primary-600/20 hover:bg-primary-800"
        >
          <RotateCcw className="h-4 w-4" />
          Pesan Lagi
        </button>
      </div>
    </div>
  );
}

