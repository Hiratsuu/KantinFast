import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Home,
  ListChecks,
  Package,
  Receipt,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { formatRupiah } from '@/lib/data';
import type { CartItem, OrderStatus, PickupOption, PaymentMethod } from '@/lib/types';
import { useApp } from '@/store';
import { supabase } from '@/lib/supabase';

interface TrackingOrder {
  id: string;
  queue_code: string;
  stall_id: string;
  stall_name: string;
  items: CartItem[];
  pickup_option: PickupOption;
  notes: string | null;
  customer_name: string;
  customer_nim: string;
  customer_wa: string | null;
  payment_method: PaymentMethod;
  total_amount: number;
  status: OrderStatus;
}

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
  const { lastOrderQueueCode, goHome, openStall, selectedStallId } = useApp();
  const [order, setOrder] = useState<TrackingOrder | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOrder = useCallback(async () => {
    if (!lastOrderQueueCode) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('queue_code', lastOrderQueueCode)
      .maybeSingle();
    if (!error && data) {
      setOrder(data as TrackingOrder);
    }
    setLoading(false);
  }, [lastOrderQueueCode]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const handleSimulate = async () => {
    if (!order) return;
    const nextStatus: OrderStatus =
      order.status === 'received' ? 'cooking' : order.status === 'cooking' ? 'ready' : 'received';
    const { error } = await supabase
      .from('orders')
      .update({ status: nextStatus })
      .eq('queue_code', order.queue_code);
    if (!error) {
      setOrder({ ...order, status: nextStatus });
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-3 border-primary-200 border-t-primary-600" />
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
        <p className="mt-1 text-xs text-stone-400">Yuk buat pesanan baru di kantin!</p>
        <button
          onClick={goHome}
          className="btn-press mt-5 flex items-center gap-1.5 rounded-full bg-primary-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-primary-700"
        >
          <Home className="h-4 w-4" />
          Kembali ke Beranda
        </button>
      </div>
    );
  }

  const currentStep = statusIndex(order.status);
  const isReady = order.status === 'ready';

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white pb-3 pt-[calc(env(safe-area-inset-top,0px)+1.25rem)] shadow-sm">
        <div className="mx-auto max-w-md px-4">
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

      <main className="mx-auto max-w-md px-4 pb-32 pt-5">
        {/* Queue number card */}
        <div
          className={`relative overflow-hidden rounded-3xl p-6 text-center shadow-lg transition-colors ${
            isReady ? 'bg-success-600' : 'bg-primary-600'
          }`}
        >
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
          <div className="absolute -bottom-12 -left-6 h-28 w-28 rounded-full bg-white/10" />
          <div className="relative">
            <p className="text-sm font-semibold uppercase tracking-wider text-white/80">
              Nomor Antrean
            </p>
            <h1 className="mt-1 text-5xl font-extrabold tracking-tight text-white drop-shadow">
              {order.queue_code}
            </h1>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-white" />
              <span className="text-xs font-bold text-white">
                {isReady ? 'Makanan sudah siap!' : 'Tunggu notifikasi ya'}
              </span>
            </div>
          </div>
        </div>

        {/* Customer identity */}
        <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200/60">
          <h2 className="mb-3 text-sm font-bold text-stone-800">Identitas Pemesan</h2>
          <div className="space-y-2.5">
            <InfoRow label="Nama" value={order.customer_name} />
            <InfoRow label="NIM" value={order.customer_nim} />
            {order.customer_wa && <InfoRow label="WhatsApp" value={order.customer_wa} />}
            <InfoRow label="Stan Tujuan" value={order.stall_name} />
            <InfoRow
              label="Waktu Ambil"
              value={order.pickup_option === 'now' ? 'Ambil Sekarang (±10 mnt)' : '15 Menit Lagi'}
            />
            <InfoRow
              label="Pembayaran"
              value={order.payment_method === 'cash' ? 'Bayar di Tempat (Tunai)' : 'QRIS'}
            />
          </div>
        </div>

        {/* Order items */}
        <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200/60">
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
                    <p className="text-xs text-stone-400">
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
            <span className="text-lg font-extrabold text-primary-600">
              {formatRupiah(order.total_amount)}
            </span>
          </div>
        </div>

        {/* Progress tracker */}
        <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200/60">
          <h2 className="mb-4 text-sm font-bold text-stone-800">Status Pesanan</h2>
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
                            : 'border-stone-200 bg-white text-stone-400'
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
                        isCurrent ? 'text-primary-600' : isDone ? 'text-stone-600' : 'text-stone-400'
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
              <Package className="h-5 w-5 shrink-0 text-success-600" />
              <p className="text-sm font-bold text-success-700">
                Makanan siap diambil! Datang ke stan dan tunjukkan nomor antreanmu.
              </p>
            </div>
          )}
        </div>

        {/* Simulate button */}
        <div className="mt-4 rounded-3xl border-2 border-dashed border-stone-300 bg-white p-5">
          <div className="mb-2 flex items-center gap-2">
            <Clock className="h-4 w-4 text-stone-400" />
            <p className="text-xs font-semibold text-stone-400">Mode Demo</p>
          </div>
          <p className="mb-3 text-sm text-stone-500">
            Tombol di bawah untuk simulasi perubahan status pesanan (demo/testing).
          </p>
          <button
            onClick={handleSimulate}
            className="btn-press flex w-full items-center justify-center gap-2 rounded-2xl bg-stone-800 py-3 text-sm font-bold text-white hover:bg-stone-900"
          >
            Simulasikan Status Berubah
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </main>

      {/* Bottom action */}
      <div className="fixed inset-x-0 bottom-0 z-50 bg-gradient-to-t from-stone-50 via-stone-50 to-transparent px-4 pb-[calc(env(safe-area-inset-bottom,0px)+1rem)] pt-6">
        <div className="mx-auto flex max-w-md gap-3">
          <button
            onClick={goHome}
            className="btn-press flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-white py-3.5 text-sm font-bold text-stone-700 shadow-md ring-1 ring-stone-200/60 hover:bg-stone-50"
          >
            <Home className="h-4 w-4" />
            Kembali ke Beranda
          </button>
          <button
            onClick={() => {
              if (selectedStallId) {
                openStall(selectedStallId);
              } else {
                goHome();
              }
            }}
            className="btn-press flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-primary-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary-600/30 hover:bg-primary-700"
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
      <span className="text-xs font-medium text-stone-400">{label}</span>
      <span className="text-sm font-semibold text-stone-700">{value}</span>
    </div>
  );
}
