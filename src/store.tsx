import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  CartItem,
  HistoryOrder,
  MenuItem,
  OrderStatus,
  PickupOption,
  Screen,
  StallId,
  StudentProfile,
} from '@/lib/types';
import { STALLS } from '@/lib/data';

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'info';
}

interface PendingStallChange {
  item: MenuItem;
  stallId: StallId;
}

interface AppState {
  screen: Screen;
  selectedStallId: StallId | null;
  cart: CartItem[];
  cartOpen: boolean;
  identityOpen: boolean;
  cartStallId: StallId | null;
  pickupOption: PickupOption;
  orderNotes: string;
  pendingStallChange: PendingStallChange | null;
  toasts: Toast[];
  lastOrderQueueCode: string | null;
  trackingQueueCode: string | null;
  history: HistoryOrder[];
  profile: StudentProfile | null;
  goHome: () => void;
  goToTracking: (queueCode?: string) => void;
  goToHistory: () => void;
  goToProfile: () => void;
  setScreen: (s: Screen) => void;
  openStall: (id: StallId) => void;
  addToCart: (item: MenuItem, stallId: StallId) => void;
  confirmStallChange: () => void;
  cancelStallChange: () => void;
  setPickupOption: (option: PickupOption) => void;
  setOrderNotes: (notes: string) => void;
  removeFromCart: (menuId: string) => void;
  incrementQty: (menuId: string) => void;
  decrementQty: (menuId: string) => void;
  clearCart: () => void;
  reorder: (order: HistoryOrder) => void;
  cartCount: number;
  cartTotal: number;
  openCart: () => void;
  closeCart: () => void;
  openIdentity: () => void;
  closeIdentity: () => void;
  showToast: (message: string, type?: 'success' | 'info') => void;
  setLastOrderQueueCode: (code: string) => void;
  addHistory: (order: HistoryOrder) => void;
  updateHistoryStatus: (queueCode: string, status: OrderStatus) => void;
  setProfile: (p: StudentProfile | null) => void;
}

const HISTORY_KEY = 'kantinfast_history';
const PROFILE_KEY = 'kantinfast_profile';
const LAST_ORDER_KEY = 'kantinfast_last_order';

function loadHistory(): HistoryOrder[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Older records were saved before status existed; default to 'ready'
    // and let the order store sync the real status on the history page.
    return (parsed as HistoryOrder[]).map((order) => ({
      ...order,
      status: order.status ?? 'ready',
    }));
  } catch {
    return [];
  }
}

function loadLastOrderQueueCode(): string | null {
  try {
    return localStorage.getItem(LAST_ORDER_KEY);
  } catch {
    return null;
  }
}

function loadProfile(): StudentProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StudentProfile;
  } catch {
    return null;
  }
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [screen, setScreenState] = useState<Screen>('home');
  const [selectedStallId, setSelectedStallId] = useState<StallId | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartStallId, setCartStallId] = useState<StallId | null>(null);
  const [pickupOption, setPickupOption] = useState<PickupOption>('now');
  const [orderNotes, setOrderNotes] = useState('');
  const [pendingStallChange, setPendingStallChange] = useState<PendingStallChange | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [identityOpen, setIdentityOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [lastOrderQueueCode, setLastOrderQueueCodeState] = useState<string | null>(() =>
    loadLastOrderQueueCode(),
  );
  const [trackingQueueCode, setTrackingQueueCode] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryOrder[]>(() => loadHistory());
  const [profile, setProfileState] = useState<StudentProfile | null>(() => loadProfile());

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      /* ignore */
    }
  }, [history]);

  useEffect(() => {
    try {
      if (profile) {
        localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
      } else {
        localStorage.removeItem(PROFILE_KEY);
      }
    } catch {
      /* ignore */
    }
  }, [profile]);

  const setScreen = useCallback((s: Screen) => {
    setScreenState(s);
    window.scrollTo({ top: 0 });
  }, []);

  const goHome = useCallback(() => {
    setScreenState('home');
    setSelectedStallId(null);
    setCartOpen(false);
    setIdentityOpen(false);
    window.scrollTo({ top: 0 });
  }, []);

  const goToTracking = useCallback((queueCode?: string) => {
    if (queueCode) setTrackingQueueCode(queueCode);
    setScreenState('tracking');
    setCartOpen(false);
    setIdentityOpen(false);
    window.scrollTo({ top: 0 });
  }, []);

  const goToHistory = useCallback(() => {
    setScreenState('history');
    setCartOpen(false);
    setIdentityOpen(false);
    window.scrollTo({ top: 0 });
  }, []);

  const goToProfile = useCallback(() => {
    setScreenState('profile');
    setCartOpen(false);
    setIdentityOpen(false);
    window.scrollTo({ top: 0 });
  }, []);

  const openStall = useCallback((id: StallId) => {
    setSelectedStallId(id);
    setScreenState('menu');
    window.scrollTo({ top: 0 });
  }, []);

  const showToast = useCallback((message: string, type: 'success' | 'info' = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2500);
  }, []);

  const addItemToCart = useCallback((item: MenuItem, stallId: StallId) => {
    setCartStallId(stallId);
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        return prev.map((c) => (c.id === item.id ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { ...item, qty: 1 }];
    });
  }, []);

  const addToCart = useCallback(
    (item: MenuItem, stallId: StallId) => {
      if (cart.length > 0 && cartStallId && cartStallId !== stallId) {
        setPendingStallChange({ item, stallId });
        return;
      }
      addItemToCart(item, stallId);
      showToast(`${item.name} ditambahkan ke keranjang`, 'success');
    },
    [addItemToCart, cart.length, cartStallId, showToast],
  );

  const confirmStallChange = useCallback(() => {
    if (!pendingStallChange) return;
    const { item, stallId } = pendingStallChange;
    setCart([{ ...item, qty: 1 }]);
    setCartStallId(stallId);
    setPickupOption('now');
    setOrderNotes('');
    setPendingStallChange(null);
    const stall = STALLS.find((s) => s.id === stallId);
    showToast(`Keranjang diganti ke ${stall?.name ?? 'stan baru'}`, 'success');
  }, [pendingStallChange, showToast]);

  const cancelStallChange = useCallback(() => {
    setPendingStallChange(null);
  }, []);

  const removeFromCart = useCallback((menuId: string) => {
    setCart((prev) => prev.filter((c) => c.id !== menuId));
  }, []);

  const incrementQty = useCallback((menuId: string) => {
    setCart((prev) =>
      prev.map((c) => (c.id === menuId ? { ...c, qty: c.qty + 1 } : c)),
    );
  }, []);

  const decrementQty = useCallback((menuId: string) => {
    setCart((prev) =>
      prev
        .map((c) => (c.id === menuId ? { ...c, qty: c.qty - 1 } : c))
        .filter((c) => c.qty > 0),
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setCartStallId(null);
    setPickupOption('now');
    setOrderNotes('');
  }, []);

  const reorder = useCallback(
    (order: HistoryOrder) => {
      setCartStallId(order.stall_id);
      setCart(order.items.map((i) => ({ ...i })));
      setPickupOption('now');
      setOrderNotes('');
      showToast(`Menu dari ${order.stall_name} dimasukkan ke keranjang!`, 'success');
      setCartOpen(true);
    },
    [showToast],
  );

  const openCart = useCallback(() => setCartOpen(true), []);
  const closeCart = useCallback(() => setCartOpen(false), []);
  const openIdentity = useCallback(() => {
    setCartOpen(false);
    setIdentityOpen(true);
  }, []);
  const closeIdentity = useCallback(() => setIdentityOpen(false), []);

  const setLastOrderQueueCode = useCallback((code: string) => {
    setLastOrderQueueCodeState(code);
    try {
      localStorage.setItem(LAST_ORDER_KEY, code);
    } catch {
      /* ignore */
    }
  }, []);

  const addHistory = useCallback((order: HistoryOrder) => {
    setHistory((prev) => [order, ...prev]);
  }, []);

  const updateHistoryStatus = useCallback((queueCode: string, status: OrderStatus) => {
    setHistory((prev) => {
      let changed = false;
      const next = prev.map((order) => {
        if (order.queue_code !== queueCode || order.status === status) return order;
        changed = true;
        return { ...order, status };
      });
      return changed ? next : prev;
    });
  }, []);

  const setProfile = useCallback((p: StudentProfile | null) => {
    setProfileState(p);
  }, []);

  const cartCount = useMemo(() => cart.reduce((sum, c) => sum + c.qty, 0), [cart]);
  const cartTotal = useMemo(
    () => cart.reduce((sum, c) => sum + c.price * c.qty, 0),
    [cart],
  );

  const value: AppState = {
    screen,
    selectedStallId,
    cart,
    cartOpen,
    identityOpen,
    cartStallId,
    pickupOption,
    orderNotes,
    pendingStallChange,
    toasts,
    lastOrderQueueCode,
    trackingQueueCode,
    history,
    profile,
    goHome,
    goToTracking,
    goToHistory,
    goToProfile,
    setScreen,
    openStall,
    addToCart,
    confirmStallChange,
    cancelStallChange,
    setPickupOption,
    setOrderNotes,
    removeFromCart,
    incrementQty,
    decrementQty,
    clearCart,
    reorder,
    cartCount,
    cartTotal,
    openCart,
    closeCart,
    openIdentity,
    closeIdentity,
    showToast,
    setLastOrderQueueCode,
    addHistory,
    updateHistoryStatus,
    setProfile,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export { STALLS };
