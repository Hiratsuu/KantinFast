import { ShoppingBag } from 'lucide-react';

export function CartBadge({ count, onClick }: { count: number; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="btn-press relative flex h-10 w-10 items-center justify-center rounded-full bg-primary-50 text-primary-700 transition-colors hover:bg-primary-100"
    >
      <ShoppingBag className="h-5 w-5" aria-hidden="true" />
      <span className="sr-only">
        Lihat keranjang{count > 0 ? `, ${count} item` : ''}
      </span>
      {count > 0 && (
        <span
          aria-hidden="true"
          className="animate-scale-in absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary-700 px-1 text-[11px] font-bold text-white shadow-md ring-2 ring-white"
        >
          {count > 99 ? '99+' : count}
        </span>
      )}
    </button>
  );
}
