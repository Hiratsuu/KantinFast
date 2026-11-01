import { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  RotateCcw,
  Receipt,
  Store,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { formatRupiah } from '@/lib/data';
import type { HistoryOrder } from '@/lib/types';
import { useApp } from '@/store';

export function HistoryPage() {
  const { history, goHome, reorder } = useApp();
  const [ticketOrder, setTicketOrder] = useState<HistoryOrder | null>(null);

  const sortedHistory = useMemo(() => {
    return [...history].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
  }, [history]);

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white pb-3 pt-[calc(env(safe-area-inset-top,0px)+1.25rem)] shadow-sm">
        <div className="mx-auto max-w-md px-5">
          <div className="flex items-center gap-2">
            <HistoryIcon />
            <h1 className="text-lg font-bold text-stone-800">Riwayat Pesanan</h1>
          </div>
          <p className="mt-0.5 text-xs text-stone-400">
            {history.length > 0 ? `${history.length} pesanan tersimpan` : 'Belum ada pesanan'}
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-md px-5 pb-28 pt-4">
        {sortedHistory.length === 0 ? (
          <EmptyState onGoHome={goHome} />
        ) : (
          <div className="space-y-4">
            {sortedHistory.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onReorder={() => reorder(order)}
                onViewTicket={() => setTicketOrder(order)}
              />
            ))}
          </div>
        )}
      </main>

      {ticketOrder && (
        <TicketModal order={ticketOrder} onClose={() => setTicketOrder(null)} />
      )}
    </div>
  );
}

function HistoryIcon() {
  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-50">
      <Receipt className="h-4.5 w-4.5 text-primary-600" />
    </div>
  );
}

function EmptyState({ onGoHome }: { onGoHome: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl bg-white px-6 py-16 text-center shadow-sm ring-1 ring-stone-200/60">
      <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary-50">
        <UtensilsCrossed className="h-9 w-9 text-primary-300" />
      </div>
      <p className="text-base font-bold text-stone-700">Belum ada riwayat pesanan</p>
      <p className="mt-1.5 text-sm text-stone-400">Yuk jajan dulu!</p>
      <button
        onClick={onGoHome}
        className="btn-press mt-6 flex items-center gap-1.5 rounded-full bg-primary-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-primary-600/30 hover:bg-primary-700"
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
  onViewTicket,
}: {
  order: HistoryOrder;
  onReorder: () => void;
  onViewTicket: () => void;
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
        <div className="flex items-center gap-1 rounded-full bg-success-50 px-2.5 py-0.5">
          <CheckCircle2 className="h-3.5 w-3.5 text-success-500" />
          <span className="text-[11px] font-bold text-success-600">Selesai</span>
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
                <p className="text-[11px] text-stone-400">{item.qty}x {formatRupiah(item.price)}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-stone-400">{itemCount} item · #{order.queue_code}</span>
          <span className="text-base font-extrabold text-primary-600">
            {formatRupiah(order.total_amount)}
          </span>
        </div>
      </div>

      {/* Bottom: actions */}
      <div className="flex gap-2 border-t border-stone-100 px-4 py-3">
        <button
          onClick={onViewTicket}
          className="btn-press flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-stone-100 py-2.5 text-sm font-bold text-stone-600 hover:bg-stone-200"
        >
          <Eye className="h-4 w-4" />
          Lihat Tiket
        </button>
        <button
          onClick={onReorder}
          className="btn-press flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary-600 py-2.5 text-sm font-bold text-white shadow-sm shadow-primary-600/20 hover:bg-primary-700"
        >
          <RotateCcw className="h-4 w-4" />
          Pesan Lagi
        </button>
      </div>
    </div>
  );
}

function TicketModal({ order, onClose }: { order: HistoryOrder; onClose: () => void }) {
  const date = new Date(order.created_at);
  const dateStr = date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const timeStr = date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-5">
      <div
        className="animate-fade-in absolute inset-0 bg-stone-900/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="animate-scale-in relative w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Ticket header */}
        <div className="relative bg-primary-600 px-6 pb-5 pt-6 text-center text-white">
          <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/10" />
          <button
            onClick={onClose}
            className="btn-press absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/20"
          >
            <X className="h-4 w-4 text-white" />
          </button>
          <p className="text-xs font-semibold uppercase tracking-wider text-white/80">Bukti Tiket</p>
          <h2 className="mt-1 text-4xl font-extrabold tracking-tight drop-shadow">{order.queue_code}</h2>
        </div>

        {/* Dashed separator */}
        <div className="relative">
          <div className="absolute left-0 right-0 -top-3 flex justify-between px-0">
            <div className="h-6 w-6 rounded-full bg-stone-50" style={{ marginLeft: '-12px' }} />
            <div className="h-6 w-6 rounded-full bg-stone-50" style={{ marginRight: '-12px' }} />
          </div>
          <div className="mx-6 border-t-2 border-dashed border-stone-200" />
        </div>

        {/* Ticket body */}
        <div className="px-6 py-5">
          <div className="mb-4 space-y-2.5">
            <Row label="Stan" value={order.stall_name} />
            <Row label="Tanggal" value={`${dateStr}, ${timeStr}`} />
            <Row
              label="Waktu Ambil"
              value={order.pickup_option === 'now' ? 'Ambil Sekarang' : '15 Menit Lagi'}
            />
            <Row
              label="Pembayaran"
              value={order.payment_method === 'cash' ? 'Tunai' : 'QRIS'}
            />
          </div>

          <div className="rounded-xl bg-stone-50 px-3 py-3">
            <p className="mb-2 text-xs font-bold text-stone-500">Item Pesanan</p>
            <div className="space-y-1.5">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-xs">
                  <span className="text-stone-600">{item.qty}x {item.name}</span>
                  <span className="font-semibold text-stone-700">
                    {formatRupiah(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>
            {order.notes && (
              <p className="mt-2 text-xs italic text-stone-400">"{order.notes}"</p>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-3">
            <span className="text-sm font-bold text-stone-700">Total</span>
            <span className="text-lg font-extrabold text-primary-600">
              {formatRupiah(order.total_amount)}
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-stone-100 px-6 py-4 text-center">
          <div className="mb-1 flex items-center justify-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-success-500" />
            <span className="text-xs font-bold text-success-600">Pesanan Selesai</span>
          </div>
          <p className="text-[11px] text-stone-400">Tunjukkan tiket ini ke stan kantin</p>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs font-medium text-stone-400">{label}</span>
      <span className="text-sm font-semibold text-stone-700">{value}</span>
    </div>
  );
}
