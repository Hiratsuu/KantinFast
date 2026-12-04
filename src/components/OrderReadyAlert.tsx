import { useCallback, useEffect, useRef, useState } from 'react';
import { BellRing, ChevronRight, Volume2 } from 'lucide-react';
import { subscribeOrderReady, type OrderReadyDetail } from '@/lib/notifications';
import { useFocusTrap } from '@/lib/useFocusTrap';
import { useApp } from '@/store-context';

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  const AudioContextClass =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!audioContext) audioContext = new AudioContextClass();
  return audioContext;
}

/** Bunyi lonceng singkat memakai Web Audio API — tanpa file audio tambahan. */
function playReadyChime() {
  const context = getAudioContext();
  if (!context) return;

  const play = () => {
    const start = context.currentTime;
    const notes = [
      { frequency: 880, offset: 0 },
      { frequency: 1174.66, offset: 0.16 },
      { frequency: 1567.98, offset: 0.32 },
    ];

    notes.forEach(({ frequency, offset }) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const noteStart = start + offset;

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, noteStart);
      gain.gain.setValueAtTime(0.0001, noteStart);
      gain.gain.exponentialRampToValueAtTime(0.18, noteStart + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.4);

      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(noteStart);
      oscillator.stop(noteStart + 0.42);
    });
  };

  if (context.state === 'suspended') {
    context.resume().then(play).catch(() => {
      /* browser bisa memblokir audio sebelum interaksi pengguna */
    });
  } else {
    play();
  }
}

export function OrderReadyAlert() {
  const { goToTracking } = useApp();
  const [alert, setAlert] = useState<OrderReadyDetail | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useFocusTrap(dialogRef, Boolean(alert));

  // Buka kunci audio pada interaksi pertama agar bunyi notifikasi diizinkan browser.
  useEffect(() => {
    const unlock = () => {
      getAudioContext()?.resume().catch(() => {
        /* ignore */
      });
    };

    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(
    () =>
      subscribeOrderReady((detail) => {
        setAlert(detail);
        playReadyChime();
        if (typeof navigator.vibrate === 'function') {
          navigator.vibrate([180, 90, 180]);
        }
      }),
    [],
  );

  const close = useCallback(() => setAlert(null), []);

  const viewTicket = useCallback(() => {
    if (!alert) return;
    const queueCode = alert.queueCode;
    setAlert(null);
    goToTracking(queueCode);
  }, [alert, goToTracking]);

  useEffect(() => {
    if (!alert) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [alert, close]);

  if (!alert) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-5">
      <div
        className="animate-fade-in absolute inset-0 bg-stone-900/60 backdrop-blur-sm"
        onClick={close}
      />

      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="order-ready-title"
        aria-describedby="order-ready-description"
        tabIndex={-1}
        className="animate-scale-in relative w-full max-w-sm overflow-hidden rounded-3xl bg-white text-center shadow-2xl focus:outline-none"
      >
        <div className="bg-gradient-to-br from-success-600 to-success-700 px-6 pb-7 pt-7 text-white">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/15 ring-4 ring-white/10">
            <BellRing className="h-8 w-8 animate-pulse-soft" aria-hidden="true" />
          </div>
          <h2 id="order-ready-title" className="mt-4 text-lg font-extrabold">
            Pesanan Siap Diambil!
          </h2>
          <p className="mt-1 text-xs font-medium uppercase tracking-wider text-white/80">
            Nomor Antrean
          </p>
          <p className="mt-0.5 text-4xl font-extrabold tracking-tight">{alert.queueCode}</p>
        </div>

        <div className="px-6 py-5">
          <p id="order-ready-description" className="text-sm leading-relaxed text-stone-600">
            Pesananmu dari{' '}
            <span className="font-bold text-stone-800">{alert.stallName}</span> sudah siap.
            Datangi stan dan tunjukkan nomor antreanmu.
          </p>

          <div className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-success-50 px-3 py-2 text-xs font-semibold text-success-700">
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            Notifikasi suara sudah dibunyikan
          </div>

          <button
            type="button"
            autoFocus
            onClick={viewTicket}
            className="btn-press mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary-700 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary-600/30 hover:bg-primary-800"
          >
            Lihat Tiket
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={close}
            className="btn-press mt-2 w-full rounded-2xl bg-stone-100 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-200"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
