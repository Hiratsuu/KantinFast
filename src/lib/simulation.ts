import type { PickupOption } from '@/lib/types';

export interface StatusDelays {
  cookingSec: number;
  readySec: number;
}

/**
 * Aturan simulasi status pesanan.
 *
 * "Ambil Sekarang" sengaja dipercepat agar demo di kelas tetap singkat.
 * "15 Menit Lagi" mengikuti waktu ambil sebenarnya supaya label dan perilaku
 * aplikasi tidak saling bertentangan.
 */
export function getStatusDelays(pickup: PickupOption): StatusDelays {
  if (pickup === 'later') {
    return { cookingSec: 5 * 60, readySec: 15 * 60 };
  }
  return { cookingSec: 15, readySec: 45 };
}

export function getEstimatedReadyAt(createdAt: string, pickup: PickupOption): Date {
  const created = new Date(createdAt).getTime();
  return new Date(created + getStatusDelays(pickup).readySec * 1000);
}
