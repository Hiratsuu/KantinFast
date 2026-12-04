import type { OrderTiming, PickupOption } from '@/lib/types';

export interface StatusDelays {
  cookingSec: number;
  readySec: number;
}

/**
 * Aturan status pesanan.
 *
 * - Akun demo memakai timer cepat supaya auditor tidak menunggu lama.
 * - Akun pelanggan memakai waktu sebenarnya: “Ambil Sekarang” ±5 menit dan
 *   “15 Menit Lagi” benar-benar 15 menit.
 */
export function getStatusDelays(
  pickup: PickupOption,
  timing: OrderTiming = 'realtime',
): StatusDelays {
  if (timing === 'demo') {
    return pickup === 'later'
      ? { cookingSec: 5 * 60, readySec: 15 * 60 }
      : { cookingSec: 15, readySec: 45 };
  }

  return pickup === 'later'
    ? { cookingSec: 5 * 60, readySec: 15 * 60 }
    : { cookingSec: 2 * 60, readySec: 5 * 60 };
}

export function getEstimatedReadyAt(
  createdAt: string,
  pickup: PickupOption,
  timing: OrderTiming = 'realtime',
): Date {
  const created = new Date(createdAt).getTime();
  return new Date(created + getStatusDelays(pickup, timing).readySec * 1000);
}
