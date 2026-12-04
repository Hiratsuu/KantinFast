import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Home,
  Info,
  ListChecks,
  Package,
  QrCode,
  Receipt,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { formatRupiah } from '@/lib/data';
import type { Order, OrderStatus, StallId } from '@/lib/types';
import { useApp } from '@/store-context';
import { getOrderByQueueCode, updateOrderStatus } from '@/lib/orders';
import { getEstimatedReadyAt } from '@/lib/simulation';
import { notifyOrderReady } from '@/lib/notifications';

const STEPS: { key: OrderStatus; label: string; icon: typeof CheckCircle2 }[] = [
  { key: 'received', label: 'Pesanan Diterima', icon: Receipt },
  { key: 'cooking', label: 'Sedang Dimasak', icon: UtensilsCrossed },
  { key: 'ready', label: 'Siap Diambil!', icon: Package },
];

function statusIndex(status: OrderStatus): number {
  if (status === 'received') return 0;
  if (status === 'cooking') return 1;
  return 2;
}

export function Tracking() {
  const {
    session,
    lastOrderQueueCode,
    trackingQueueCode,
    goHome,
    openStall,
    selectedStallId,
    updateHistoryStatus,
  } = useApp();
  const isDemoAccount = session?.role === 'demo';
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  // The queue code to show: an explicitly viewed order (e.g. opened from
  // history) wins, otherwise fall back to the last created order.
  const activeQueueCode = trackingQueueCode ?? lastOrderQueueCode;

  const fetchOrder = useCallback(async () => {
    if (!activeQueueCode) {
      setOrder(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await getOrderByQueueCode(activeQueueCode);
      setOrder(data);
      if (data) updateHistoryStatus(data.queue_code, data.status);
    } catch (err) {
      console.error(err);
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }, [activeQueueCode, updateHistoryStatus]);

  // Muat dan refresh data saat halaman ini dibuka/aktif
  useEffect(() => {
    fetchOrder();
    // Refresh ringan tiap 3 detik agar stepper sinkron dengan background timer di App.tsx
    const syncInterval = setInterval(() => {
      fetchOrder();
    }, 3000);
    return () => clearInterval(syncInterval);
  }, [fetchOrder]);

  const handleSimulate = async () => {
    if (!isDemoAccount || !order || order.status === 'ready') return;
    const nextStatus: OrderStatus = order.status === 'received' ? 'cooking' : 'ready';
    try {
      await updateOrderStatus(order.queue_code, nextStatus);
      setOrder({ ...order, status: nextStatus });
      updateHistoryStatus(order.queue_code, nextStatus);

      if (nextStatus === 'ready') {
        notifyOrderReady({
          queueCode: order.queue_code,
          stallName: order.stall_name,
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && !order) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-primary-200 border-t-primary-600" />
          <p className="text-sm font-medium text-stone-500">Memuat tiket antrean...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-stone-50 px-6 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-stone-100">
          <Receipt className="h-8 w-8 text-stone-300" />
        </div>
        <p className="text-sm font-bold text-stone-600">Tidak ada pesanan aktif</p>
        <p className="mt-1 text-xs text-stone-500">Yuk buat pesanan baru di kantin!</p>
        <button
          onClick={goHome}
          className="btn-press mt-5 flex items-center gap-1.5 rounded-full bg-primary-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-primary-800"
        >
          <Home className="h-4 w-4" />
          Kembali ke Beranda
        </button>
      </div>
    );
  }

  const currentStep = statusIndex(order.status);
  const isReady = order.status === 'ready';
  const orderTiming = order.timing ?? (isDemoAccount ? 'demo' : 'realtime');
  const isDemoTiming = orderTiming === 'demo';
  const estimatedReady = getEstimatedReadyAt(
    order.created_at,
    order.pickup_option,
    orderTiming,
  );
  const estimatedReadyLabel = isReady
    ? 'Sudah siap'
    : order.pickup_option === 'now'
      ? isDemoTiming
        ? '±45 detik (demo)'
        : '±5 menit'
      : `±15 menit (${estimatedReady.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        })})`;

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white pb-3 pt-[calc(env(safe-area-inset-top,0px)+1.25rem)] shadow-sm md:top-16 md:pb-4 md:pt-4">
        <div className="mx-auto w-full max-w-5xl px-4 md:px-8">
          <div className="flex items-center justify-between">
            <button
              onClick={goHome}
              className="btn-press flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-200"
            >
              <Home className="h-4 w-4" />
              Beranda
            </button>
            <div className="flex items-center gap-1.5 text-xs font-bold text-stone-500">
              <ListChecks className="h-4 w-4" />
              Tiket Antrean
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 pb-32 pt-5 md:px-8 md:pb-28">
        <div className="mt-0 space-y-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-4 lg:space-y-0">
          {/* Queue number card */}
          <div
            className={`relative overflow-hidden rounded-3xl p-6 text-center shadow-lg transition-colors ${
              isReady ? 'bg-success-700' : 'bg-primary-700'
            }`}
          >
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
            <div className="absolute -bottom-12 -left-6 h-28 w-28 rounded-full bg-white/10" />
            <div className="relative">
              <p className="text-sm font-semibold uppercase tracking-wider text-white">
                Nomor Antrean
              </p>
              <h1 className="mt-1 text-5xl font-extrabold tracking-tight text-white drop-shadow">
                {order.queue_code}
              </h1>
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-stone-900/25 px-3 py-1 backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-white" />
                <span className="text-xs font-bold text-white">
                  {isReady ? 'Makanan sudah siap diambil!' : 'Pesanan sedang diproses dapur'}
                </span>
              </div>
            </div>
          </div>

          {/* Customer identity */}
          <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200/60">
            <h2 className="mb-3 text-sm font-bold text-stone-800">Identitas Pemesan</h2>
            <div className="space-y-2.5">
              <InfoRow label="Nama" value={order.customer_name} />
              <InfoRow label="NIM" value={order.customer_nim} />
              {order.customer_wa && <InfoRow label="WhatsApp" value={order.customer_wa} />}
              <InfoRow label="Stan Tujuan" value={order.stall_name} />
              <InfoRow
                label="Waktu Ambil"
                value={
                  order.pickup_option === 'now'
                    ? isDemoTiming
                      ? 'Ambil Sekarang (±45 detik)'
                      : 'Ambil Sekarang (±5 menit)'
                    : '15 Menit Lagi'
                }
              />
              <InfoRow label="Estimasi Siap" value={estimatedReadyLabel} />
              <InfoRow
                label="Pembayaran"
                value={
                  order.payment_method === 'cash'
                    ? 'Bayar di Tempat (Tunai)'
                    : isDemoTiming
                      ? 'QRIS (Demo)'
                      : 'QRIS'
                }
              />
            </div>
          </div>

          {/* Order items */}
          <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200/60">
            <h2 className="mb-3 text-sm font-bold text-stone-800">Rincian Pesanan</h2>
            <div className="space-y-2.5">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-11 w-11 rounded-lg object-cover"
                    />
                    <div>
                      <p className="text-sm font-semibold text-stone-700">{item.name}</p>
                      <p className="text-xs text-stone-500">
                        {item.qty} x {formatRupiah(item.price)}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-stone-700">
                    {formatRupiah(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>
            {order.notes && (
              <div className="mt-3 rounded-xl bg-stone-50 px-3 py-2.5">
                <p className="text-xs font-semibold text-stone-500">Catatan:</p>
                <p className="mt-0.5 text-xs text-stone-600">{order.notes}</p>
              </div>
            )}
            <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-3">
              <span className="text-sm font-medium text-stone-500">Total</span>
              <span className="text-lg font-extrabold text-primary-700">
                {formatRupiah(order.total_amount)}
              </span>
            </div>
          </div>

          {/* QRIS payment — tetap terlihat setelah pesanan dibuat */}
          {order.payment_method === 'qris' && (
            <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200/60">
              <div className="flex items-center gap-2">
                <QrCode className="h-4 w-4 text-accent-600" />
                <h2 className="text-sm font-bold text-stone-800">
                  {isDemoTiming ? 'Pembayaran QRIS Demo' : 'Pembayaran QRIS'}
                </h2>
              </div>
              <div className="mt-3 flex items-center gap-4">
                <div className="w-32 shrink-0 rounded-xl bg-white p-2 ring-1 ring-stone-200">
                  <img
                    src={`${import.meta.env.BASE_URL}qris-demo.svg`}
                    alt={
                      isDemoTiming
                        ? 'QR code QRIS demo KantinFast'
                        : 'QR code pembayaran QRIS KantinFast'
                    }
                    className="h-auto w-full"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-stone-800">
                    {isDemoTiming ? 'KantinFast Demo' : 'KantinFast'}
                  </p>
                  <p className="mt-0.5 text-[11px] text-stone-500">
                    {isDemoTiming ? 'NMID: ID-DEMO-KANTINFAST' : 'NMID: ID-KANTINFAST-01'}
                  </p>
                  <p className="mt-2 text-xs text-stone-500">Nominal</p>
                  <p className="text-lg font-extrabold text-primary-700">
                    {formatRupiah(order.total_amount)}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-stone-500">
                    {isDemoTiming
                      ? 'QR ini hanya simulasi dan tidak memproses transaksi nyata.'
                      : 'Scan dengan aplikasi pembayaran, lalu tunjukkan bukti pembayaran ke kasir saat mengambil pesanan.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Progress tracker */}
          <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200/60">
            <h2 className="mb-4 text-sm font-bold text-stone-800">Status Pesanan Real-Time</h2>
            <div className="relative">
              {/* Progress line */}
              <div className="absolute left-5 top-5 h-0.5 w-[calc(100%-2.5rem)] bg-stone-200" />
              <div
                className="absolute left-5 top-5 h-0.5 bg-primary-500 transition-all duration-700"
                style={{ width: `calc((100% - 2.5rem) * ${currentStep / 2})` }}
              />
              {/* Steps */}
              <div className="relative flex justify-between">
                {STEPS.map((step, i) => {
                  const Icon = step.icon;
                  const isDone = i < currentStep;
                  const isCurrent = i === currentStep;
                  return (
                    <div key={step.key} className="flex flex-col items-center gap-2">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                          isDone
                            ? 'border-primary-500 bg-primary-500 text-white'
                            : isCurrent
                              ? `border-primary-500 ${isReady ? 'bg-success-500' : 'bg-primary-500'} text-white ${!isReady ? 'animate-pulse-soft' : ''}`
                              : 'border-stone-200 bg-white text-stone-500'
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 className="h-5 w-5" />
                        ) : (
                          <Icon className="h-5 w-5" />
                        )}
                      </div>
                      <span
                        className={`text-center text-[11px] font-semibold leading-tight ${
                          isCurrent ? 'text-primary-700' : isDone ? 'text-stone-600' : 'text-stone-500'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {isReady && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-success-50 px-4 py-3">
                <Package className="h-5 w-5 shrink-0 text-success-700" />
                <p className="text-sm font-bold text-success-700">
                  Makanan siap diambil! Datangi stan dan tunjukkan nomor antreanmu.
                </p>
              </div>
            )}
          </div>

          {/* Panduan Pengambilan */}
          <div className="rounded-3xl bg-amber-50/70 p-5 ring-1 ring-amber-200/60">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-sm">
                <Package className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-stone-800">Petunjuk Pengambilan</h3>
                <p className="mt-1 text-xs leading-relaxed text-stone-600">
                  1. Pantau status hingga berubah menjadi <span className="font-bold text-success-700">"Siap Diambil!"</span>.<br />
                  2. Langsung datangi stan <strong>{order.stall_name}</strong>.<br />
                  3. Tunjukkan nomor antrean <strong>{order.queue_code}</strong> ke penjual untuk mengambil makananmu.
                </p>
              </div>
            </div>
          </div>

          {isDemoAccount ? (
            /* Mode Demo — hanya untuk akun dengan role demo */
            <div className="rounded-3xl border-2 border-dashed border-stone-300 bg-white p-5">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Clock className="h-4 w-4 text-stone-500" />
                <p className="text-xs font-semibold text-stone-500">Mode Demo</p>
                <span className="rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-700">
                  Akun Demo
                </span>
              </div>
              <p className="mb-3 text-sm text-stone-500">
                Status otomatis: “Ambil Sekarang” ±45 detik, sedangkan “15 Menit Lagi” mengikuti
                waktu ambil ±15 menit. Tombol di bawah bisa memajukan status secara manual.
              </p>
              <div className="mb-3 flex items-start gap-2 rounded-xl bg-accent-50 px-3 py-2">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent-600" />
                <p className="text-xs font-medium text-accent-700">
                  Data demo: semua pesanan disimpan di localStorage perangkat ini (tanpa server).
                </p>
              </div>
              <button
                onClick={handleSimulate}
                disabled={isReady}
                className="btn-press flex w-full items-center justify-center gap-2 rounded-2xl bg-stone-800 py-3 text-sm font-bold text-white hover:bg-stone-900 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isReady ? 'Pesanan Sudah Siap' : 'Simulasikan Status Berubah'}
                {!isReady && <ChevronRight className="h-4 w-4" />}
              </button>
            </div>
          ) : (
            /* Akun pelanggan: status mengikuti waktu nyata */
            <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200/60">
              <div className="mb-2 flex items-center gap-2">
                <Clock className="h-4 w-4 text-stone-500" />
                <p className="text-xs font-semibold text-stone-500">Status Pesanan</p>
              </div>
              <p className="text-sm text-stone-500">
                Pesanan diproses sesuai waktu ambil yang kamu pilih. Halaman ini diperbarui
                otomatis saat status berubah.
              </p>
              <p className="mt-3 rounded-xl bg-stone-50 px-3 py-2 text-xs font-medium text-stone-600">
                Estimasi siap: <span className="font-bold text-stone-700">{estimatedReadyLabel}</span>
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Bottom action */}
      <div className="fixed inset-x-0 bottom-0 z-50 bg-gradient-to-t from-stone-50 via-stone-50 to-transparent px-4 pb-[calc(env(safe-area-inset-bottom,0px)+1rem)] pt-6 md:pb-6">
        <div className="mx-auto flex max-w-md gap-3 md:max-w-3xl">
          <button
            onClick={goHome}
            className="btn-press flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-white py-3.5 text-sm font-bold text-stone-700 shadow-md ring-1 ring-stone-200/60 hover:bg-stone-50"
          >
            <Home className="h-4 w-4" />
            Kembali ke Beranda
          </button>
          <button
            onClick={() => {
              if (order.stall_id) {
                openStall(order.stall_id as StallId);
              } else if (selectedStallId) {
                openStall(selectedStallId);
              } else {
                goHome();
              }
            }}
            className="btn-press flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-primary-700 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary-600/30 hover:bg-primary-800"
          >
            <UtensilsCrossed className="h-4 w-4" />
            Pesan Lagi
          </button>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs font-medium text-stone-500">{label}</span>
      <span className="text-sm font-semibold text-stone-700">{value}</span>
    </div>
  );
}