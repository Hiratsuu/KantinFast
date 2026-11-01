import { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, Banknote, QrCode, User, X } from 'lucide-react';
import { formatRupiah } from '@/lib/data';
import type { HistoryOrder, PaymentMethod, StallId } from '@/lib/types';
import { useApp } from '@/store';
import { supabase } from '@/lib/supabase';

export function IdentitySheet() {
  const {
    identityOpen,
    closeIdentity,
    cart,
    cartStallId,
    cartTotal,
    cartCount,
    clearCart,
    goToTracking,
    setLastOrderQueueCode,
    showToast,
    addHistory,
    setProfile,
    profile,
  } = useApp();

  const [name, setName] = useState('');
  const [nim, setNim] = useState('');
  const [wa, setWa] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>('cash');
  const [pickup, setPickup] = useState<'now' | 'later'>('now');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Prefill from saved profile
  useEffect(() => {
    if (identityOpen && profile) {
      setName(profile.name);
      setNim(profile.nim);
      setWa(profile.wa);
    }
  }, [identityOpen, profile]);

  if (!identityOpen) return null;

  const stallName =
    cartStallId === 'ayam-geprek'
      ? 'Ayam Geprek Kampus'
      : cartStallId === 'soto-nasgor'
        ? 'Soto & Nasgor Mas Bro'
        : cartStallId === 'kedai-kopi'
          ? 'Kedai Kopi & Jus Segar'
          : '';

  const handleSubmit = async () => {
    setError('');
    if (!name.trim()) {
      setError('Nama lengkap wajib diisi. Yuk isi dulu!');
      return;
    }
    if (!nim.trim()) {
      setError('NIM mahasiswa wajib diisi. Yuk isi dulu!');
      return;
    }

    setSubmitting(true);
    try {
      // Generate queue code
      const queueCode = `KF-${Math.floor(100 + Math.random() * 900)}`;

      const orderData = {
        queue_code: queueCode,
        stall_id: cartStallId ?? '',
        stall_name: stallName,
        items: cart,
        pickup_option: pickup,
        notes: notes.trim() || null,
        customer_name: name.trim(),
        customer_nim: nim.trim(),
        customer_wa: wa.trim() || null,
        payment_method: payment,
        total_amount: cartTotal,
        status: 'received' as const,
      };

      const { data, error: insertError } = await supabase
        .from('orders')
        .insert(orderData)
        .select()
        .single();

      if (insertError) throw insertError;

      const code = data?.queue_code ?? queueCode;
      setLastOrderQueueCode(code);

      // Save profile so it auto-fills next time
      setProfile({ name: name.trim(), nim: nim.trim(), wa: wa.trim() });

      // Save to localStorage history
      const historyOrder: HistoryOrder = {
        id: data?.id ?? crypto.randomUUID(),
        queue_code: code,
        stall_id: (cartStallId ?? '') as StallId,
        stall_name: stallName,
        items: cart.map((i) => ({ ...i })),
        pickup_option: pickup,
        notes: notes.trim() || null,
        total_amount: cartTotal,
        payment_method: payment,
        created_at: new Date().toISOString(),
      };
      addHistory(historyOrder);

      clearCart();
      closeIdentity();

      // Reset form
      setName('');
      setNim('');
      setWa('');
      setNotes('');
      setPayment('cash');
      setPickup('now');

      // Navigate to tracking
      goToTracking();
      showToast('Pesanan berhasil dibuat!', 'success');
    } catch (err) {
      setError('Gagal membuat pesanan. Coba lagi ya.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex flex-col">
      {/* Backdrop */}
      <div
        className="animate-fade-in absolute inset-0 bg-stone-900/50 backdrop-blur-sm"
        onClick={closeIdentity}
      />

      {/* Sheet */}
      <div className="animate-slide-up relative mt-auto flex max-h-[92vh] flex-col rounded-t-3xl bg-stone-50 shadow-2xl">
        {/* Drag handle */}
        <div className="flex justify-center pt-3">
          <div className="h-1.5 w-12 rounded-full bg-stone-300" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pb-3 pt-2">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary-600" />
            <h2 className="text-lg font-bold text-stone-800">Identitas Pemesan</h2>
          </div>
          <button
            onClick={closeIdentity}
            className="btn-press flex h-9 w-9 items-center justify-center rounded-full bg-stone-200 text-stone-600 hover:bg-stone-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="no-scrollbar flex-1 overflow-y-auto px-5 pb-4">
          <div className="mb-4 flex items-center gap-2 rounded-xl bg-warning-50 px-4 py-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 text-warning-600" />
            <p className="text-xs font-medium text-warning-700">
              Lengkapi data diri untuk mencegah pesanan ghost (hilang tanpa pemilik).
            </p>
          </div>

          {/* Form */}
          <div className="space-y-4">
            {/* Nama */}
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-700">
                Nama Lengkap / Panggilan <span className="text-error-500">*</span>
              </label>
              <input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError('');
                }}
                placeholder="Contoh: Budi Santoso"
                className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 placeholder:text-stone-400 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-100"
              />
            </div>

            {/* NIM */}
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-700">
                NIM Mahasiswa <span className="text-error-500">*</span>
              </label>
              <input
                value={nim}
                onChange={(e) => {
                  setNim(e.target.value);
                  setError('');
                }}
                placeholder="Contoh: 2310512001"
                inputMode="numeric"
                className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 placeholder:text-stone-400 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-100"
              />
            </div>

            {/* WhatsApp */}
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-700">
                No. WhatsApp <span className="text-stone-400 font-normal">(Opsional)</span>
              </label>
              <input
                value={wa}
                onChange={(e) => setWa(e.target.value)}
                placeholder="Contoh: 081234567890"
                inputMode="tel"
                className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 placeholder:text-stone-400 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-100"
              />
            </div>
          </div>

          {/* Pickup time (carried from cart) */}
          <div className="mt-5">
            <h3 className="mb-2.5 text-sm font-bold text-stone-800">Waktu Ambil</h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setPickup('now')}
                className={`btn-press rounded-2xl border-2 p-3 text-center transition-colors ${
                  pickup === 'now'
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-stone-200 bg-white'
                }`}
              >
                <span className="block text-sm font-bold text-stone-800">Ambil Sekarang</span>
                <span className="mt-0.5 block text-xs text-stone-500">± 10 mnt</span>
              </button>
              <button
                onClick={() => setPickup('later')}
                className={`btn-press rounded-2xl border-2 p-3 text-center transition-colors ${
                  pickup === 'later'
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-stone-200 bg-white'
                }`}
              >
                <span className="block text-sm font-bold text-stone-800">15 Menit Lagi</span>
                <span className="mt-0.5 block text-xs text-stone-500">Pas kelas bubar</span>
              </button>
            </div>
          </div>

          {/* Payment method */}
          <div className="mt-5">
            <h3 className="mb-2.5 text-sm font-bold text-stone-800">Metode Pembayaran</h3>
            <div className="space-y-2.5">
              <button
                onClick={() => setPayment('cash')}
                className={`btn-press flex w-full items-center gap-3 rounded-2xl border-2 p-3.5 transition-colors ${
                  payment === 'cash'
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-stone-200 bg-white'
                }`}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-success-100">
                  <Banknote className="h-5 w-5 text-success-600" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold text-stone-800">Bayar di Tempat (Tunai)</p>
                  <p className="text-xs text-stone-500">Bayar saat ambil makanan</p>
                </div>
                <div
                  className={`ml-auto flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                    payment === 'cash' ? 'border-primary-500 bg-primary-500' : 'border-stone-300'
                  }`}
                >
                  {payment === 'cash' && <div className="h-2 w-2 rounded-full bg-white" />}
                </div>
              </button>
              <button
                onClick={() => setPayment('qris')}
                className={`btn-press flex w-full items-center gap-3 rounded-2xl border-2 p-3.5 transition-colors ${
                  payment === 'qris'
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-stone-200 bg-white'
                }`}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-100">
                  <QrCode className="h-5 w-5 text-accent-600" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold text-stone-800">QRIS</p>
                  <p className="text-xs text-stone-500">Scan & bayar pakai QR</p>
                </div>
                <div
                  className={`ml-auto flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                    payment === 'qris' ? 'border-primary-500 bg-primary-500' : 'border-stone-300'
                  }`}
                >
                  {payment === 'qris' && <div className="h-2 w-2 rounded-full bg-white" />}
                </div>
              </button>
            </div>
          </div>

          {/* Notes from cart (re-show) */}
          <div className="mt-5">
            <h3 className="mb-2 text-sm font-bold text-stone-800">Catatan Pesanan (Opsional)</h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Contoh: Geprek cabai 2, jangan terlalu asin"
              className="w-full resize-none rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 placeholder:text-stone-400 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-100"
            />
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mx-5 mb-3 flex items-center gap-2 rounded-xl bg-error-50 px-4 py-3">
            <AlertCircle className="h-5 w-5 shrink-0 text-error-500" />
            <p className="text-sm font-medium text-error-700">{error}</p>
          </div>
        )}

        {/* Footer */}
        <div className="border-t border-stone-200 bg-white px-5 pb-[calc(env(safe-area-inset-bottom,0px)+1rem)] pt-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-medium text-stone-500">
              Total ({cartCount} item)
            </span>
            <span className="text-xl font-extrabold text-stone-800">
              {formatRupiah(cartTotal)}
            </span>
          </div>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="btn-press flex w-full items-center justify-center gap-2 rounded-2xl bg-primary-600 py-4 text-base font-bold text-white shadow-lg shadow-primary-600/30 hover:bg-primary-700 disabled:opacity-60"
          >
            {submitting ? 'Memproses...' : 'Konfirmasi Pesanan'}
          </button>
          <button
            onClick={closeIdentity}
            className="btn-press mt-2 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-stone-100 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-200"
          >
            <ArrowLeft className="h-4 w-4" />
            Batal
          </button>
        </div>
      </div>
    </div>
  );
}
