import type { Order, OrderStatus } from '@/lib/types';

/**
 * Penyimpanan pesanan 100% lokal (localStorage).
 * Tidak ada backend/database: seluruh data demo hidup di perangkat pengguna.
 */
const ORDERS_KEY = 'kantinfast_orders';

export type NewOrder = Omit<Order, 'id' | 'created_at'>;

function readLocalOrders(): Order[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Order[]) : [];
  } catch {
    return [];
  }
}

function writeLocalOrders(orders: Order[]) {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  } catch {
    /* ignore storage quota / privacy-mode errors */
  }
}

function createLocalId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `local-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/**
 * Membuat kode antrean yang belum pernah dipakai (KF-100 sampai KF-999).
 * Dengan begitu dua pesanan tidak mungkin berbagi kode yang sama.
 */
export function generateQueueCode(): string {
  const used = new Set(readLocalOrders().map((order) => order.queue_code));

  for (let number = 100; number <= 999; number += 1) {
    const code = `KF-${number}`;
    if (!used.has(code)) return code;
  }

  // Cadangan jika 900 kode sudah terpakai: gunakan stempel waktu unik.
  return `KF-${Date.now().toString(36).toUpperCase()}`;
}

export async function createOrder(input: NewOrder): Promise<Order> {
  const order: Order = {
    ...input,
    id: createLocalId(),
    created_at: new Date().toISOString(),
  };
  writeLocalOrders([order, ...readLocalOrders()]);
  return order;
}

export async function getOrderByQueueCode(queueCode: string): Promise<Order | null> {
  return readLocalOrders().find((order) => order.queue_code === queueCode) ?? null;
}

export async function getOrdersByQueueCodes(queueCodes: string[]): Promise<Order[]> {
  if (queueCodes.length === 0) return [];

  const wanted = new Set(queueCodes);
  return readLocalOrders().filter((order) => wanted.has(order.queue_code));
}

export async function getOrderStatuses(
  queueCodes: string[],
): Promise<Record<string, OrderStatus>> {
  if (queueCodes.length === 0) return {};

  const wanted = new Set(queueCodes);
  return readLocalOrders()
    .filter((order) => wanted.has(order.queue_code))
    .reduce<Record<string, OrderStatus>>((acc, order) => {
      acc[order.queue_code] = order.status;
      return acc;
    }, {});
}

export async function updateOrderStatus(queueCode: string, status: OrderStatus): Promise<void> {
  const orders = readLocalOrders().map((order) =>
    order.queue_code === queueCode ? { ...order, status } : order,
  );
  writeLocalOrders(orders);
}
