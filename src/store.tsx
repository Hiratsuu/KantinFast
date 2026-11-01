import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CartItem, HistoryOrder, MenuItem, Screen, StallId, StudentProfile } from '@/lib/types';
import { STALLS } from '@/lib/data';

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'info';
}

interface AppState {
  screen: Screen;
  selectedStallId: StallId | null;
  cart: CartItem[];
  cartOpen: boolean;
  identityOpen: boolean;
  cartStallId: StallId | null;
  toasts: Toast[];
  lastOrderQueueCode: string | null;
  history: HistoryOrder[];
  profile: StudentProfile | null;
  goHome: () => void;
  goToTracking: () => void;
  goToHistory: () => void;
  goToProfile: () => void;
  setScreen: (s: Screen) => void;
  openStall: (id: StallId) => void;
  addToCart: (item: MenuItem, stallId: StallId) => void;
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
  setProfile: (p: StudentProfile | null) => void;
}

const HISTORY_KEY = 'kantinfast_history';
const PROFILE_KEY = 'kantinfast_profile';

function loadHistory(): HistoryOrder[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as HistoryOrder[];
  } catch {
    return [];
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
  const [cartOpen, setCartOpen] = useState(false);
  const [identityOpen, setIdentityOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [lastOrderQueueCode, setLastOrderQueueCode] = useState<string | null>(null);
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

  const goToTracking = useCallback(() => {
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

  const addToCart = useCallback(
    (item: MenuItem, stallId: StallId) => {
      setCartStallId(stallId);
      setCart((prev) => {
        const existing = prev.find((c) => c.id === item.id);
        if (existing) {
          return prev.map((c) => (c.id === item.id ? { ...c, qty: c.qty + 1 } : c));
        }
        return [...prev, { ...item, qty: 1 }];
      });
      showToast(`${item.name} ditambahkan ke keranjang`, 'success');
    },
    [showToast],
  );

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
  }, []);

  const reorder = useCallback(
    (order: HistoryOrder) => {
      setCartStallId(order.stall_id);
      setCart(order.items.map((i) => ({ ...i })));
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

  const addHistory = useCallback((order: HistoryOrder) => {
    setHistory((prev) => [order, ...prev]);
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
    toasts,
    lastOrderQueueCode,
    history,
    profile,
    goHome,
    goToTracking,
    goToHistory,
    goToProfile,
    setScreen,
    openStall,
    addToCart,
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
