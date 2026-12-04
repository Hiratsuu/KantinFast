import { useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, Banknote, QrCode, User, X } from 'lucide-react';
import { STALLS, formatRupiah } from '@/lib/data';
import type { HistoryOrder, PaymentMethod, StallId } from '@/lib/types';
import { useApp } from '@/store-context';
import { createOrder, generateQueueCode } from '@/lib/orders';
import { useFocusTrap } from '@/lib/useFocusTrap';

export function IdentitySheet() {
  const {
    session,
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
    pickupOption,
    setPickupOption,
    orderNotes,
    setOrderNotes,
  } = useApp();
  const isDemoAccount = session?.role === 'demo';
  const qrPanelRef = useRef<HTMLDivElement>(null);

  const [name, setName] = useState('');
  const [nim, setNim] = useState('');
  const [wa, setWa] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>('cash');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const sheetRef = useRef<HTMLDivElement>(null);

  useFocusTrap(sheetRef, identityOpen);

  // Prefill from saved profile
  useEffect(() => {
    if (identityOpen && profile) {
      setName(profile.name);
      setNim(profile.nim);
      setWa(profile.wa);
    }
  }, [identityOpen, profile]);

  // Saat QRIS dipilih, pastikan panel QR langsung terlihat tanpa perlu scroll.
  useEffect(() => {
    if (!identityOpen || payment !== 'qris') return;

    const timer = window.setTimeout(() => {
      const panel = qrPanelRef.current;
      if (!panel) return;

      const scroller = panel.closest('.overflow-y-auto') as HTMLElement | null;
      if (!scroller) {
        panel.scrollIntoView({ block: 'center' });
        return;
      }

      const panelRect = panel.getBoundingClientRect();
      const scrollerRect = scroller.getBoundingClientRect();
      const relativeTop = panelRect.top - scrollerRect.top + scroller.scrollTop;
      const target = relativeTop - (scroller.clientHeight - panelRect.height) / 2;
      scroller.scrollTo({ top: Math.max(0, target), behavior: 'auto' });
    }, 120);

    return () => window.clearTimeout(timer);
  }, [identityOpen, payment]);

  if (!identityOpen) return null;

  const stallName = STALLS.find((stall) => stall.id === cartStallId)?.name ?? '';

  const handleSubmit = async () => {
    setError('');
    if (cart.length === 0) {
      setError('Keranjang masih kosong. Pilih menu dulu ya!');
      return;
    }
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
      // Generate a queue code that is not used by any existing order.
      const queueCode = generateQueueCode();

      const orderData = {
        queue_code: queueCode,
        stall_id: cartStallId ?? '',
        stall_name: stallName,
        items: cart,
        pickup_option: pickupOption,
        timing: isDemoAccount ? ('demo' as const) : ('realtime' as const),
        notes: orderNotes.trim() || null,
        customer_name: name.trim(),
        customer_nim: nim.trim(),
        customer_wa: wa.trim() || null,
        payment_method: payment,
        total_amount: cartTotal,
        status: 'received' as const,
      };

      const created = await createOrder(orderData);
      const code = created.queue_code;
      setLastOrderQueueCode(code);

      // Save profile so it auto-fills next time
      setProfile({ name: name.trim(), nim: nim.trim(), wa: wa.trim() });

      // Save to localStorage history
      const historyOrder: HistoryOrder = {
        id: created.id,
        queue_code: code,
        stall_id: (cartStallId ?? '') as StallId,
        stall_name: stallName,
        items: cart.map((i) => ({ ...i })),
        pickup_option: pickupOption,
        timing: created.timing,
        notes: orderNotes.trim() || null,
        total_amount: cartTotal,
        payment_method: payment,
        status: created.status,
        created_at: created.created_at,
      };
      addHistory(historyOrder);

      clearCart();
      closeIdentity();

      // Reset form
      setName('');
      setNim('');
      setWa('');
      setPayment('cash');

      // Navigate to tracking
      goToTracking(code);
      showToast('Pesanan berhasil dibuat!', 'success');
    } catch (err) {
      setError('Gagal membuat pesanan. Coba lagi ya.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex flex-col md:items-center md:justify-center md:p-6">
      {/* Backdrop */}
      <div
        className="animate-fade-in absolute inset-0 bg-stone-900/50 backdrop-blur-sm"
        onClick={closeIdentity}
      />

      {/* Sheet */}
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="identity-sheet-title"
        tabIndex={-1}
        className="animate-slide-up relative mt-auto flex max-h-[92vh] flex-col rounded-t-3xl bg-stone-50 shadow-2xl focus:outline-none md:mt-0 md:max-h-[85vh] md:w-full md:max-w-xl md:rounded-3xl"
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 md:hidden">
          <div className="h-1.5 w-12 rounded-full bg-stone-300" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pb-3 pt-2">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary-700" />
            <h2 id="identity-sheet-title" className="text-lg font-bold text-stone-800">
              Identitas Pemesan
            </h2>
          </div>
          <button
            onClick={closeIdentity}
            aria-label="Tutup form identitas"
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
              <label
                htmlFor="identity-name"
                className="mb-1.5 block text-sm font-semibold text-stone-700"
              >
                Nama Lengkap / Panggilan <span className="text-error-500">*</span>
              </label>
              <input
                id="identity-name"
                name="name"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError('');
                }}
                placeholder="Contoh: Budi Santoso"
                className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 placeholder:text-stone-500 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-100"
              />
            </div>

            {/* NIM */}
            <div>
              <label
                htmlFor="identity-nim"
                className="mb-1.5 block text-sm font-semibold text-stone-700"
              >
                NIM Mahasiswa <span className="text-error-500">*</span>
              </label>
              <input
                id="identity-nim"
                name="nim"
                autoComplete="off"
                value={nim}
                readOnly
                aria-describedby="identity-nim-hint"
                inputMode="numeric"
                className="w-full cursor-not-allowed rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-500 focus:outline-none"
              />
              <p id="identity-nim-hint" className="mt-1 text-xs text-stone-500">
                NIM mengikuti akun yang sedang login dan tidak bisa diubah.
              </p>
            </div>

            {/* WhatsApp */}
            <div>
              <label
                htmlFor="identity-wa"
                className="mb-1.5 block text-sm font-semibold text-stone-700"
              >
                No. WhatsApp <span className="text-stone-500 font-normal">(Opsional)</span>
              </label>
              <input
                id="identity-wa"
                name="wa"
                type="tel"
                autoComplete="tel"
                value={wa}
                onChange={(e) => setWa(e.target.value)}
                placeholder="Contoh: 081234567890"
                inputMode="tel"
                className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 placeholder:text-stone-500 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-100"
              />
            </div>
          </div>

          {/* Pickup time (carried from cart) */}
          <div className="mt-5">
            <h3 className="mb-2.5 text-sm font-bold text-stone-800">Waktu Ambil</h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setPickupOption('now')}
                className={`btn-press rounded-2xl border-2 p-3 text-center transition-colors ${
                  pickupOption === 'now'
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-stone-200 bg-white'
                }`}
              >
                <span className="block text-sm font-bold text-stone-800">Ambil Sekarang</span>
                <span className="mt-0.5 block text-xs text-stone-500">
                  {isDemoAccount ? '±45 detik (demo)' : '±5 menit'}
                </span>
              </button>
              <button
                onClick={() => setPickupOption('later')}
                className={`btn-press rounded-2xl border-2 p-3 text-center transition-colors ${
                  pickupOption === 'later'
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
                  <Banknote className="h-5 w-5 text-success-700" />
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

            {payment === 'qris' && (
              <div
                ref={qrPanelRef}
                role="region"
                aria-label="Pembayaran QRIS"
                className="mt-3 rounded-2xl border border-dashed border-accent-300 bg-white p-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-accent-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent-700">
                    {isDemoAccount ? 'QRIS Demo' : 'QRIS'}
                  </span>
                  <span className="text-[11px] text-stone-500">
                    {isDemoAccount ? 'Simulasi pembayaran' : 'Scan untuk membayar'}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-4">
                  <div className="w-36 shrink-0 rounded-xl bg-white p-2 ring-1 ring-stone-200">
                    <img
                      src={`${import.meta.env.BASE_URL}qris-demo.svg`}
                      alt={
                        isDemoAccount
                          ? 'QR code QRIS demo KantinFast'
                          : 'QR code pembayaran QRIS KantinFast'
                      }
                      className="h-auto w-full"
                    />
                  </div>
                  <div className="min-w-0 flex-1 text-left">
                    <p className="text-sm font-bold text-stone-800">
                      {isDemoAccount ? 'KantinFast Demo' : 'KantinFast'}
                    </p>
                    <p className="mt-0.5 text-[11px] text-stone-500">
                      {isDemoAccount ? 'NMID: ID-DEMO-KANTINFAST' : 'NMID: ID-KANTINFAST-01'}
                    </p>
                    <p className="mt-2 text-xs text-stone-500">Nominal</p>
                    <p className="text-lg font-extrabold text-primary-700">
                      {formatRupiah(cartTotal)}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-stone-500">
                      {isDemoAccount
                        ? 'Scan dengan aplikasi pembayaran. QR ini hanya simulasi dan tidak memproses transaksi nyata.'
                        : 'Scan dengan aplikasi pembayaran, lalu tunjukkan bukti pembayaran ke kasir saat mengambil pesanan.'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Notes from cart (re-show) */}
          <div className="mt-5">
            <h3 className="mb-2 text-sm font-bold text-stone-800">Catatan Pesanan (Opsional)</h3>
            <textarea
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              aria-label="Catatan pesanan"
              rows={2}
              placeholder="Contoh: Geprek cabai 2, jangan terlalu asin"
              className="w-full resize-none rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 placeholder:text-stone-500 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-100"
            />
          </div>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mx-5 mb-3 flex items-center gap-2 rounded-xl bg-error-50 px-4 py-3"
          >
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
            className="btn-press flex w-full items-center justify-center gap-2 rounded-2xl bg-primary-700 py-4 text-base font-bold text-white shadow-lg shadow-primary-600/30 hover:bg-primary-800 disabled:opacity-60"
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
