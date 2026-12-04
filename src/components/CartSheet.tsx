import { useRef } from 'react';
import { ArrowLeft, Clock, Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import { STALLS, formatRupiah } from '@/lib/data';
import { useFocusTrap } from '@/lib/useFocusTrap';
import { useApp } from '@/store-context';

export function CartSheet() {
  const {
    session,
    cart,
    cartOpen,
    cartStallId,
    cartTotal,
    cartCount,
    closeCart,
    incrementQty,
    decrementQty,
    removeFromCart,
    openIdentity,
    goHome,
    pickupOption,
    setPickupOption,
    orderNotes,
    setOrderNotes,
  } = useApp();

  const isDemoAccount = session?.role === 'demo';
  const sheetRef = useRef<HTMLDivElement>(null);
  useFocusTrap(sheetRef, cartOpen);

  if (!cartOpen) return null;

  const stall = STALLS.find((s) => s.id === cartStallId);

  const handleCheckout = () => {
    openIdentity();
  };

  const handleBackHome = () => {
    closeCart();
    goHome();
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col md:items-center md:justify-center md:p-6">
      {/* Backdrop */}
      <div
        className="animate-fade-in absolute inset-0 bg-stone-900/50 backdrop-blur-sm"
        onClick={closeCart}
      />

      {/* Sheet */}
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-sheet-title"
        tabIndex={-1}
        className="animate-slide-up relative mt-auto flex max-h-[92vh] flex-col rounded-t-3xl bg-stone-50 shadow-2xl focus:outline-none md:mt-0 md:max-h-[85vh] md:w-full md:max-w-lg md:rounded-3xl"
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 md:hidden">
          <div className="h-1.5 w-12 rounded-full bg-stone-300" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pb-3 pt-2">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-primary-700" />
            <h2 id="cart-sheet-title" className="text-lg font-bold text-stone-800">
              Keranjang Pesanan
            </h2>
          </div>
          <button
            onClick={closeCart}
            aria-label="Tutup keranjang"
            className="btn-press flex h-9 w-9 items-center justify-center rounded-full bg-stone-200 text-stone-600 hover:bg-stone-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {cart.length === 0 ? (
          /* Empty state */
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-stone-100">
              <ShoppingCart className="h-8 w-8 text-stone-300" />
            </div>
            <p className="text-sm font-bold text-stone-600">Keranjang masih kosong</p>
            <p className="mt-1 text-xs text-stone-500">Yuk pilih makanan dari stan kantin!</p>
            <button
              onClick={handleBackHome}
              className="btn-press mt-5 flex items-center gap-1.5 rounded-full bg-primary-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-primary-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Beranda
            </button>
          </div>
        ) : (
          <>
            {/* Stall info */}
            {stall && (
              <div className="mx-5 mb-3 flex items-center gap-2 rounded-xl bg-primary-50 px-3 py-2">
                <span className="text-xs font-semibold text-primary-700">Stan:</span>
                <span className="text-xs font-bold text-primary-800">{stall.name}</span>
              </div>
            )}

            {/* Scrollable content */}
            <div className="no-scrollbar flex-1 overflow-y-auto px-5 pb-4">
              {/* Items */}
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-stone-200/60"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-14 w-14 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className="truncate text-sm font-bold text-stone-800">{item.name}</h4>
                      <p className="mt-0.5 text-xs font-semibold text-primary-700">
                        {formatRupiah(item.price)}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <button
                          onClick={() => decrementQty(item.id)}
                          aria-label={`Kurangi jumlah ${item.name}`}
                          className="btn-press flex h-7 w-7 items-center justify-center rounded-lg bg-stone-100 text-stone-600 hover:bg-stone-200"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-sm font-bold text-stone-700">
                          {item.qty}
                        </span>
                        <button
                          onClick={() => incrementQty(item.id)}
                          aria-label={`Tambah jumlah ${item.name}`}
                          className="btn-press flex h-7 w-7 items-center justify-center rounded-lg bg-primary-50 text-primary-700 hover:bg-primary-100"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-col items-end justify-between self-stretch">
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="btn-press text-stone-300 hover:text-error-500"
                        aria-label="Hapus item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                      <span className="text-sm font-bold text-stone-700">
                        {formatRupiah(item.price * item.qty)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pickup time */}
              <div className="mt-5">
                <h3 className="mb-2.5 text-sm font-bold text-stone-800">Pilih Waktu Ambil</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setPickupOption('now')}
                    className={`btn-press rounded-2xl border-2 p-3 text-left transition-colors ${
                      pickupOption === 'now'
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-stone-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-primary-700" />
                      <span className="text-sm font-bold text-stone-800">Ambil Sekarang</span>
                    </div>
                    <p className="mt-1 text-xs text-stone-500">
                      {isDemoAccount ? '±45 detik (demo)' : '±5 menit'}
                    </p>
                  </button>
                  <button
                    onClick={() => setPickupOption('later')}
                    className={`btn-press rounded-2xl border-2 p-3 text-left transition-colors ${
                      pickupOption === 'later'
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-stone-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-primary-700" />
                      <span className="text-sm font-bold text-stone-800">15 Menit Lagi</span>
                    </div>
                    <p className="mt-1 text-xs text-stone-500">Pas kelas bubar</p>
                  </button>
                </div>
              </div>

              {/* Notes */}
              <div className="mt-4">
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
                onClick={handleCheckout}
                className="btn-press flex w-full items-center justify-center gap-2 rounded-2xl bg-primary-700 py-4 text-base font-bold text-white shadow-lg shadow-primary-600/30 hover:bg-primary-800"
              >
                Lanjut ke Identitas
              </button>
              <button
                onClick={closeCart}
                className="btn-press mt-2 w-full rounded-2xl bg-stone-100 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-200"
              >
                Batal
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
