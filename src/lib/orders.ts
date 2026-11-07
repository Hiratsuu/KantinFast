import type { Order, OrderStatus } from '@/lib/types';
import { supabase } from '@/lib/supabase';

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

export async function createOrder(input: NewOrder): Promise<Order> {
  if (supabase) {
    const { data, error } = await supabase.from('orders').insert(input).select().single();
    if (error) throw error;
    return data as Order;
  }

  const order: Order = {
    ...input,
    id: createLocalId(),
    created_at: new Date().toISOString(),
  };
  writeLocalOrders([order, ...readLocalOrders()]);
  return order;
}

export async function getOrderByQueueCode(queueCode: string): Promise<Order | null> {
  if (supabase) {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('queue_code', queueCode)
      .maybeSingle();
    if (error) throw error;
    return (data as Order | null) ?? null;
  }

  return readLocalOrders().find((order) => order.queue_code === queueCode) ?? null;
}

export async function getOrdersByQueueCodes(queueCodes: string[]): Promise<Order[]> {
  if (queueCodes.length === 0) return [];

  if (supabase) {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .in('queue_code', queueCodes);
    if (error) throw error;
    return (data ?? []) as Order[];
  }

  const wanted = new Set(queueCodes);
  return readLocalOrders().filter((order) => wanted.has(order.queue_code));
}

export async function getOrderStatuses(
  queueCodes: string[],
): Promise<Record<string, OrderStatus>> {
  if (queueCodes.length === 0) return {};

  if (supabase) {
    const { data, error } = await supabase
      .from('orders')
      .select('queue_code, status')
      .in('queue_code', queueCodes);
    if (error) throw error;
    return ((data ?? []) as Array<{ queue_code: string; status: OrderStatus }>).reduce<
      Record<string, OrderStatus>
    >((acc, row) => {
      acc[row.queue_code] = row.status;
      return acc;
    }, {});
  }

  const wanted = new Set(queueCodes);
  return readLocalOrders()
    .filter((order) => wanted.has(order.queue_code))
    .reduce<Record<string, OrderStatus>>((acc, order) => {
      acc[order.queue_code] = order.status;
      return acc;
    }, {});
}

export async function updateOrderStatus(queueCode: string, status: OrderStatus): Promise<void> {
  if (supabase) {
    const { error } = await supabase
      .from('orders')
      .update({ status })
      .eq('queue_code', queueCode);
    if (error) throw error;
    return;
  }

  const orders = readLocalOrders().map((order) =>
    order.queue_code === queueCode ? { ...order, status } : order,
  );
  writeLocalOrders(orders);
}
