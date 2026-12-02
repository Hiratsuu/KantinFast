import { useEffect, useId, useRef, type ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useFocusTrap } from '@/lib/useFocusTrap';

type ConfirmTone = 'primary' | 'warning' | 'danger';

const TONE_STYLES: Record<ConfirmTone, { iconWrap: string; icon: string; confirm: string }> = {
  primary: {
    iconWrap: 'bg-primary-50',
    icon: 'text-primary-700',
    confirm: 'bg-primary-700 hover:bg-primary-800',
  },
  warning: {
    iconWrap: 'bg-warning-50',
    icon: 'text-warning-600',
    confirm: 'bg-warning-600 hover:bg-warning-700',
  },
  danger: {
    iconWrap: 'bg-error-50',
    icon: 'text-error-600',
    confirm: 'bg-error-600 hover:bg-error-700',
  },
};

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: ConfirmTone;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Dialog konfirmasi yang bisa dipakai ulang, lengkap dengan focus trap dan Escape. */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Batal',
  tone = 'warning',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const toneStyles = TONE_STYLES[tone];

  // Untuk aksi konfirmasi, fokus awal diarahkan ke "Batal" agar aman.
  useFocusTrap(dialogRef, open, cancelRef);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      onCancel();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-5">
      <div
        className="animate-fade-in absolute inset-0 bg-stone-900/50 backdrop-blur-sm"
        onClick={onCancel}
      />
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        className="animate-scale-in relative w-full max-w-sm overflow-hidden rounded-3xl bg-white p-6 shadow-2xl focus:outline-none"
      >
        <div className="flex flex-col items-center text-center">
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-full ${toneStyles.iconWrap}`}
          >
            <AlertTriangle className={`h-7 w-7 ${toneStyles.icon}`} aria-hidden="true" />
          </div>
          <h2 id={titleId} className="mt-4 text-lg font-bold text-stone-800">
            {title}
          </h2>
          <p id={descriptionId} className="mt-2 text-sm leading-relaxed text-stone-500">
            {description}
          </p>
        </div>

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={onConfirm}
            className={`btn-press w-full rounded-2xl py-3.5 text-sm font-bold text-white shadow-lg ${toneStyles.confirm}`}
          >
            {confirmLabel}
          </button>
          <button
            type="button"
            ref={cancelRef}
            onClick={onCancel}
            className="btn-press w-full rounded-2xl bg-stone-100 py-3 text-sm font-semibold text-stone-600 hover:bg-stone-200"
          >
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
