import { useRef } from 'react';
import { AlertTriangle, ArrowRight, Store } from 'lucide-react';
import { STALLS } from '@/lib/data';
import { useFocusTrap } from '@/lib/useFocusTrap';
import { useApp } from '@/store-context';

export function StallChangeDialog() {
  const { pendingStallChange, cartStallId, confirmStallChange, cancelStallChange } = useApp();
  const dialogRef = useRef<HTMLDivElement>(null);

  useFocusTrap(dialogRef, Boolean(pendingStallChange));

  if (!pendingStallChange) return null;

  const currentStall = STALLS.find((stall) => stall.id === cartStallId);
  const nextStall = STALLS.find((stall) => stall.id === pendingStallChange.stallId);

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-5">
      <div
        className="animate-fade-in absolute inset-0 bg-stone-900/50 backdrop-blur-sm"
        onClick={cancelStallChange}
      />
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="stall-change-title"
        tabIndex={-1}
        className="animate-scale-in relative w-full max-w-sm overflow-hidden rounded-3xl bg-white p-6 shadow-2xl focus:outline-none"
      >
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-warning-50">
            <AlertTriangle className="h-7 w-7 text-warning-600" />
          </div>
          <h2 id="stall-change-title" className="mt-4 text-lg font-bold text-stone-800">
            Ganti stan dan kosongkan keranjang?
          </h2>
          <p className="mt-2 text-sm text-stone-500">
            Keranjangmu masih berisi menu dari{' '}
            <span className="font-semibold text-stone-700">
              {currentStall?.name ?? 'stan sebelumnya'}
            </span>
            . Untuk memesan dari{' '}
            <span className="font-semibold text-stone-700">
              {nextStall?.name ?? 'stan baru'}
            </span>
            , keranjang akan dikosongkan dulu.
          </p>
        </div>

        <div className="mt-5 flex items-center justify-center gap-2 rounded-2xl bg-stone-50 px-3 py-2.5 text-xs font-semibold text-stone-600">
          <Store className="h-4 w-4 shrink-0 text-stone-500" />
          <span className="max-w-[110px] truncate">{currentStall?.name ?? 'Stan lama'}</span>
          <ArrowRight className="h-4 w-4 shrink-0 text-stone-300" />
          <span className="max-w-[110px] truncate">{nextStall?.name ?? 'Stan baru'}</span>
        </div>

        <div className="mt-5 space-y-2.5">
          <button
            onClick={confirmStallChange}
            className="btn-press w-full rounded-2xl bg-primary-700 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary-600/30 hover:bg-primary-800"
          >
            Ya, Ganti Stan
          </button>
          <button
            onClick={cancelStallChange}
            className="btn-press w-full rounded-2xl bg-stone-100 py-3 text-sm font-semibold text-stone-600 hover:bg-stone-200"
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  );
}
