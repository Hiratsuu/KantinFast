import { useApp } from '@/store-context';
import { CheckCircle2, Info, X } from 'lucide-react';

export function Toaster() {
  const { toasts } = useApp();

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-2 px-4 md:left-auto md:right-6 md:top-20 md:items-end md:px-0"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="animate-toast-in pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl bg-stone-900/95 px-4 py-3 shadow-xl backdrop-blur"
        >
          {t.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-success-400" />
          ) : (
            <Info className="h-5 w-5 shrink-0 text-accent-400" />
          )}
          <p className="flex-1 text-sm font-medium text-white">{t.message}</p>
          <X className="h-4 w-4 shrink-0 text-white/40" />
        </div>
      ))}
    </div>
  );
}
