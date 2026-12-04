export type StallId =
  | 'ayam-geprek'
  | 'soto-nasgor'
  | 'kedai-kopi'
  | 'mie-bakso'
  | 'nasi-bowl'
  | 'dimsum-sushi'
  | 'kopi-dessert'
  | 'burger-pizza';

export interface Stall {
  id: StallId;
  name: string;
  rating: number;
  isOpen: boolean;
  tagline: string;
  image: string;
  menu: MenuItem[];
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  cookTime: number;
  image: string;
  category: 'Makanan' | 'Minuman' | 'Cemilan';
}

export interface CartItem extends MenuItem {
  qty: number;
}

export type PickupOption = 'now' | 'later';
export type PaymentMethod = 'cash' | 'qris';
export type OrderStatus = 'received' | 'cooking' | 'ready';
export type AccountRole = 'demo' | 'customer';
/** Demo memakai timer cepat; realtime mengikuti waktu ambil sebenarnya. */
export type OrderTiming = 'demo' | 'realtime';

export interface Order {
  id: string;
  queue_code: string;
  stall_id: string;
  stall_name: string;
  items: CartItem[];
  pickup_option: PickupOption;
  timing?: OrderTiming;
  notes: string | null;
  customer_name: string;
  customer_nim: string;
  customer_wa: string | null;
  payment_method: PaymentMethod;
  total_amount: number;
  status: OrderStatus;
  created_at: string;
}

export interface HistoryOrder {
  id: string;
  queue_code: string;
  stall_id: StallId;
  stall_name: string;
  items: CartItem[];
  pickup_option: PickupOption;
  timing?: OrderTiming;
  notes: string | null;
  total_amount: number;
  payment_method: PaymentMethod;
  status: OrderStatus;
  created_at: string;
}

export interface StudentProfile {
  name: string;
  nim: string;
  wa: string;
}

export type Screen = 'home' | 'menu' | 'tracking' | 'history' | 'profile';
