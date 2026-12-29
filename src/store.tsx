import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { AuthUser, CartLine, FlashDealConfig, FlashDealItem, Order, OrderStatus, Product, Ticket, TicketStatus, UserProfile } from './types';
import { api } from './api';
import { apiGetFlashDeal, apiUpdateFlashDeal, apiAddFlashDealItem, apiDeleteFlashDealItem } from './services/api';
import defaultLogo from './assets/logo.png';

const DEFAULT_FLASH_DEAL: FlashDealConfig = {
  isActive: false,
  title: 'Flash Deal Drop',
  subtitle: 'LIMITED STOCK LEFT',
  festivalName: 'Festival Mega Drop',
  endTime: '',
  items: [],
};

function useLocalState<T>(key: string, initial: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem('sastika:' + key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('sastika:' + key, JSON.stringify(value));
    } catch {
      /* storage unavailable */
    }
  }, [key, value]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'sastika:' + key && e.newValue) {
        try {
          setValue(JSON.parse(e.newValue));
        } catch {}
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key]);

  return [value, setValue];
}

export interface CheckoutInfo {
  id?: string;
  name: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  payment: string;
  discount: number;
  paymentStatus?: 'Pending' | 'Paid' | 'Failed' | 'Refunded';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  isPreVerified?: boolean;
}

interface StoreShape {
  products: Product[];
  addProduct: (p: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  getProduct: (id: string) => Product | undefined;

  cart: CartLine[];
  cartCount: number;
  addToCart: (id: string, qty?: number) => boolean;
  setQty: (id: string, qty: number) => void;
  removeFromCart: (id: string) => void;
  wishlist: string[];
  toggleWish: (id: string) => boolean;
  coupon: string;
  setCoupon: (c: string) => void;

  authPromptModal: { open: boolean; title: string; message: string; redirectUrl?: string };
  setAuthPromptModal: (modal: { open: boolean; title: string; message: string; redirectUrl?: string }) => void;
  closeAuthPrompt: () => void;
  requireAuth: (actionName?: string, redirectUrl?: string) => boolean;

  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  placeOrder: (info: CheckoutInfo) => string;
  updateOrderStatus: (id: string, status: OrderStatus, cancelReason?: string) => void;

  tickets: Ticket[];
  addTicket: (t: Omit<Ticket, 'id' | 'status' | 'tech' | 'eta'> & { userId?: string }) => string;
  setTicketStatus: (id: string, status: TicketStatus) => void;
  deleteTicket: (id: string) => void;

  logo: string;
  setLogo: (logo: string) => void;

  serverOnline: boolean;
  productsLoading: boolean;
  recentlyViewed: string[];
  recordView: (id: string) => void;
  clearRecentlyViewed: () => void;

  flashDeal: FlashDealConfig;
  updateFlashDeal: (patch: Partial<FlashDealConfig>) => void;
  addFlashDealItem: (item: Omit<FlashDealItem, 'id'>) => void;
  removeFlashDealItem: (id: string) => void;

  settings: Record<string, any>;
  updateSettings: (patch: Record<string, any>) => Promise<void>;

  user: AuthUser | null;
  token: string | null;
  loginUser: (user: AuthUser, token?: string) => void;
  logoutUser: () => void;
  login: (email: string, pass: string) => Promise<{ success: boolean; message?: string }>;
  register: (data: { name: string; email: string; password: string; phone?: string }) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
}

const DEFAULT_STORE_SETTINGS: Record<string, any> = {
  business: 'Sastikaa Mobiles',
  gstin: '33BQTPJ5275L1Z6',
  email: 'sastikaamobiles.svk@gmail.com',
  phone: '+91 95434 34344',
  address: 'Sri Renga Complex, Near Kennedy Medicals, Sithurajapuram, Sivakasi - 626189',
  currency: 'INR (₹)',
  gstOn: true,
  lowStockAlerts: true,
  autoInvoice: true,
  smsUpdates: true,
  codOn: true,
  codFee: 50,
  upiOn: true,
  freeShipAbove: '0',
  managerName: 'S. Ramanathan',
  managerPhone: '+91 95434 34344',
  salesRepName: 'M. Karthi',
  salesRepPhone: '+91 98401 23456',
  adminUsername: 'admin@sastikaamobiles.com',
  heroBanners: [],
};

const DUMMY_PRODUCT_IDS = new Set([
  'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9', 'p10',
  'p11', 'p12', 'p13', 'p14', 'p15', 'p16', 'p17', 'p18'
]);
const DUMMY_ORDER_IDS = new Set([
  '#SM-884220', '#SM-884219', '#SM-884218', '#SM-884217', '#SM-884216', '#SM-884215',
  'SM-884220', 'SM-884219', 'SM-884218', 'SM-884217', 'SM-884216', 'SM-884215'
]);
const DUMMY_TICKET_IDS = new Set([
  'SR-5521', 'SR-5520', 'SR-5519', 'SR-5518', 'SR-5517', 'SR-5516', 'SR-5515'
]);

const Ctx = createContext<StoreShape | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const getCleanLocalProducts = (): Product[] => {
    try {
      const raw = localStorage.getItem('sastika:products_live');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter((p: Product) => !DUMMY_PRODUCT_IDS.has(p.id));
      }
    } catch {}
    return [];
  };

  const getCleanLocalOrders = (): Order[] => {
    try {
      const raw = localStorage.getItem('sastika:orders');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter((o: Order) => !DUMMY_ORDER_IDS.has(o.id));
      }
    } catch {}
    return [];
  };

  const getCleanLocalTickets = (): Ticket[] => {
    try {
      const raw = localStorage.getItem('sastika:tickets');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter((t: Ticket) => !DUMMY_TICKET_IDS.has(t.id));
      }
    } catch {}
    return [];
  };

  const [products, setProducts] = useLocalState<Product[]>('products_live', getCleanLocalProducts());
  const [user, setUser] = useLocalState<AuthUser | null>('auth_user_v3', null);
  const [token, setToken] = useLocalState<string | null>('customer_token', null);

  // Helper to load user-specific storage or empty for guests
  const getInitialCart = (): CartLine[] => {
    try {
      localStorage.removeItem('sastika:cart');
      const rawUser = localStorage.getItem('sastika:auth_user_v3');
      if (rawUser) {
        const u = JSON.parse(rawUser);
        if (u && u.id) {
          const userCart = localStorage.getItem(`sastika_cart_${u.id}`);
          if (userCart) {
            const parsed = JSON.parse(userCart);
            if (Array.isArray(parsed)) return parsed.filter((l: CartLine) => l && l.id && !DUMMY_PRODUCT_IDS.has(l.id));
          }
          if (Array.isArray(u.cart)) return u.cart.filter((l: CartLine) => l && l.id && !DUMMY_PRODUCT_IDS.has(l.id));
        }
      }
    } catch {}
    return [];
  };

  const getInitialWishlist = (): string[] => {
    try {
      localStorage.removeItem('sastika:wishlist');
      const rawUser = localStorage.getItem('sastika:auth_user_v3');
      if (rawUser) {
        const u = JSON.parse(rawUser);
        if (u && u.id) {
          const userWish = localStorage.getItem(`sastika_wishlist_${u.id}`);
          if (userWish) return JSON.parse(userWish);
          if (Array.isArray(u.wishlist)) return u.wishlist;
        }
      }
    } catch {}
    return [];
  };

  const [cart, setCart] = useState<CartLine[]>(getInitialCart);
  const [wishlist, setWishlist] = useState<string[]>(getInitialWishlist);
  const pendingCreateIdsRef = useRef<Set<string>>(new Set());
  const [coupon, setCoupon] = useLocalState<string>('coupon', '');
  const [orders, setOrders] = useLocalState<Order[]>('orders', getCleanLocalOrders());
  const [tickets, setTickets] = useLocalState<Ticket[]>('tickets', getCleanLocalTickets());
  // Robust logo state: discard any stale dev paths (/src/...) from localStorage
  const getInitialLogo = (): string => {
    try {
      const raw = localStorage.getItem('sastika:logo');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed === 'string' && parsed.trim() && !parsed.startsWith('/src/')) {
          return parsed;
        }
      }
    } catch {}
    return defaultLogo;
  };

  const [logo, setLogoState] = useState<string>(getInitialLogo);

  const setLogo = useCallback((newLogo: string) => {
    setLogoState(newLogo);
    try {
      if (newLogo && !newLogo.startsWith('/src/')) {
        localStorage.setItem('sastika:logo', JSON.stringify(newLogo));
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('sastika:logo');
      if (raw && (raw.includes('/src/') || raw.includes('undefined') || raw.includes('/logo.png'))) {
        localStorage.removeItem('sastika:logo');
        setLogoState(defaultLogo);
      }
    } catch {}
  }, []);
  useEffect(() => {
    try {
      ['products', 'products_v1', 'products_v2', 'products_v3', 'products_v4'].forEach((k) => {
        localStorage.removeItem('sastika:' + k);
      });
      const o = localStorage.getItem('sastika:orders');
      if (o) {
        const parsed = JSON.parse(o);
        if (Array.isArray(parsed)) {
          const cleaned = parsed.filter((it: Order) => !DUMMY_ORDER_IDS.has(it.id));
          localStorage.setItem('sastika:orders', JSON.stringify(cleaned));
        }
      }
      const t = localStorage.getItem('sastika:tickets');
      if (t) {
        const parsed = JSON.parse(t);
        if (Array.isArray(parsed)) {
          const cleaned = parsed.filter((it: Ticket) => !DUMMY_TICKET_IDS.has(it.id));
          localStorage.setItem('sastika:tickets', JSON.stringify(cleaned));
        }
      }
      const p = localStorage.getItem('sastika:products_live');
      if (p) {
        const parsed = JSON.parse(p);
        if (Array.isArray(parsed)) {
          const cleaned = parsed.filter((it: Product) => !DUMMY_PRODUCT_IDS.has(it.id));
          localStorage.setItem('sastika:products_live', JSON.stringify(cleaned));
        }
      }
    } catch {}
  }, []);
  const [serverOnline, setServerOnline] = useState<boolean>(false);
  const [productsLoading, setProductsLoading] = useState<boolean>(() => getCleanLocalProducts().length === 0);
  const [recentlyViewed, setRecentlyViewed] = useLocalState<string[]>('recently_viewed', []);
  const recordView = useCallback(
    (id: string) => {
      if (!id || DUMMY_PRODUCT_IDS.has(id)) return;
      setRecentlyViewed((prev) => {
        const next = [id, ...prev.filter((x) => x !== id)].slice(0, 10);
        if (prev.length === next.length && prev.every((v, i) => v === next[i])) return prev;
        return next;
      });
    },
    [setRecentlyViewed],
  );
  const clearRecentlyViewed = useCallback(() => setRecentlyViewed([]), [setRecentlyViewed]);
  const [flashDeal, setFlashDeal] = useLocalState<FlashDealConfig>('flash_deal_v4', DEFAULT_FLASH_DEAL);
  const [settings, setSettings] = useLocalState<Record<string, any>>('settings_v2', DEFAULT_STORE_SETTINGS);

  useEffect(() => {
    const handleSettingsChanged = () => {
      try {
        const raw = localStorage.getItem('sastika:settings');
        if (raw) {
          const parsed = JSON.parse(raw);
          setSettings((prev) => ({ ...prev, ...parsed }));
        }
      } catch {}
    };
    window.addEventListener('sastika:settings_changed', handleSettingsChanged);
    return () => window.removeEventListener('sastika:settings_changed', handleSettingsChanged);
  }, [setSettings]);

  const [authPromptModal, setAuthPromptModal] = useState<{
    open: boolean;
    title: string;
    message: string;
    redirectUrl?: string;
  }>({
    open: false,
    title: '',
    message: '',
  });

  const closeAuthPrompt = useCallback(() => {
    setAuthPromptModal((prev) => ({ ...prev, open: false }));
  }, []);

  const requireAuth = useCallback(
    (actionName?: string, redirectUrl?: string): boolean => {
      if (!user) {
        setAuthPromptModal({
          open: true,
          title: 'Sign In Required 🔒',
          message: `Please sign in with your email or Google account to ${actionName || 'perform this action'}. Once signed in, all your saved items will sync across all your devices!`,
          redirectUrl: redirectUrl || window.location.hash.replace(/^#/, '') || '/',
        });
        return false;
      }
      return true;
    },
    [user],
  );

  // Sync with backend API on mount
  useEffect(() => {
    let mounted = true;

    const applyProducts = (serverProducts: any) => {
      const cleanProducts = Array.isArray(serverProducts) ? serverProducts : (serverProducts as any)?.data;
      if (Array.isArray(cleanProducts)) {
        const seenIds = new Set<string>();
        const seenSkus = new Set<string>();
        const filtered: Product[] = [];
        for (const sp of cleanProducts as Product[]) {
          if (!sp || !sp.id || DUMMY_PRODUCT_IDS.has(sp.id)) continue;
          const normSku = sp.sku?.trim().toUpperCase();
          if (seenIds.has(sp.id)) continue;
          if (normSku && seenSkus.has(normSku)) continue;
          seenIds.add(sp.id);
          if (normSku) seenSkus.add(normSku);
          filtered.push(sp);
        }
        setProducts((prev) => {
          const pendingOptimistic = prev.filter(
            (p) =>
              p.id &&
              pendingCreateIdsRef.current.has(p.id) &&
              !filtered.some(
                (sp) =>
                  sp.id === p.id ||
                  (sp.sku && p.sku && sp.sku.trim().toUpperCase() === p.sku.trim().toUpperCase()),
              ),
          );
          const merged = pendingOptimistic.length > 0 ? [...pendingOptimistic, ...filtered] : filtered;
          if (prev.length === merged.length && JSON.stringify(prev) === JSON.stringify(merged)) {
            return prev;
          }
          return merged;
        });
      }
    };

    const applySettings = (serverSettings: any) => {
      const cleanSettings = serverSettings?.data || serverSettings;
      if (cleanSettings && typeof cleanSettings === 'object' && Object.keys(cleanSettings).length > 0) {
        setSettings((prev) => {
          const merged = { ...prev, ...cleanSettings };
          if (JSON.stringify(prev) === JSON.stringify(merged)) return prev;
          try {
            localStorage.setItem('sastika:settings', JSON.stringify(merged));
          } catch {}
          return merged;
        });
      }
    };

    const applyOrders = (serverOrders: any) => {
      const cleanOrders = Array.isArray(serverOrders) ? serverOrders : (serverOrders as any)?.data;
      if (Array.isArray(cleanOrders)) {
        const filtered = cleanOrders.filter((so: Order) => !DUMMY_ORDER_IDS.has(so.id));
        setOrders((prev) => (prev.length === filtered.length && JSON.stringify(prev) === JSON.stringify(filtered) ? prev : filtered));
      }
    };

    const applyTickets = (serverTickets: any) => {
      const cleanTickets = Array.isArray(serverTickets) ? serverTickets : (serverTickets as any)?.data;
      if (Array.isArray(cleanTickets)) {
        const filtered = cleanTickets.filter((st: Ticket) => !DUMMY_TICKET_IDS.has(st.id));
        setTickets((prev) => (prev.length === filtered.length && JSON.stringify(prev) === JSON.stringify(filtered) ? prev : filtered));
      }
    };

    const applyFlashDeal = (serverFlashDeal: any) => {
      if (serverFlashDeal && serverFlashDeal.items) {
        setFlashDeal((prev) => (JSON.stringify(prev) === JSON.stringify(serverFlashDeal) ? prev : serverFlashDeal));
      }
    };

    async function syncBackend() {
      try {
        const health = await api.checkHealth().catch(() => null);
        if (health && mounted) {
          setServerOnline(true);
        }

        const [serverProducts, serverOrders, serverTickets, serverFlashDeal, serverSettings] = await Promise.all([
          api.getProducts().catch(() => null),
          api.getOrders().catch(() => null),
          api.getTickets().catch(() => null),
          apiGetFlashDeal().catch(() => null),
          api.getSettings().catch(() => null),
        ]);

        if (mounted) {
          applyProducts(serverProducts);
          applyOrders(serverOrders);
          applyTickets(serverTickets);
          applyFlashDeal(serverFlashDeal);
          applySettings(serverSettings);
          setProductsLoading(false);
        }
      } catch {
        if (mounted) {
          setServerOnline(false);
          setProductsLoading(false);
        }
      }
    }

    syncBackend();

    // Live continuous sync so admin updates (products, orders, tickets, flash deal) reflect on website in real-time
    const pollTimer = setInterval(async () => {
      if (!mounted) return;
      try {
        const [serverProducts, serverOrders, serverTickets, serverFlashDeal, serverSettings] = await Promise.all([
          api.getProducts().catch(() => null),
          api.getOrders().catch(() => null),
          api.getTickets().catch(() => null),
          apiGetFlashDeal().catch(() => null),
          api.getSettings().catch(() => null),
        ]);

        if (mounted) {
          applyProducts(serverProducts);
          applyOrders(serverOrders);
          applyTickets(serverTickets);
          applyFlashDeal(serverFlashDeal);
          applySettings(serverSettings);
        }
      } catch {}
    }, 4000);

    return () => {
      mounted = false;
      clearInterval(pollTimer);
    };
  }, [setProducts, setOrders, setTickets, setFlashDeal]);

  const updateFlashDeal = useCallback(
    (patch: Partial<FlashDealConfig>) => {
      setFlashDeal((prev) => {
        const updated = { ...prev, ...patch };
        apiUpdateFlashDeal(updated).catch(() => {});
        return updated;
      });
    },
    [setFlashDeal],
  );

  const addFlashDealItem = useCallback(
    (item: Omit<FlashDealItem, 'id'>) => {
      const newItem: FlashDealItem = {
        ...item,
        id: 'fd_' + Date.now().toString(36),
      };
      setFlashDeal((prev) => {
        const updated = { ...prev, items: [newItem, ...(prev.items || [])] };
        apiAddFlashDealItem(newItem).catch(() => {});
        return updated;
      });
    },
    [setFlashDeal],
  );

  const removeFlashDealItem = useCallback(
    (id: string) => {
      setFlashDeal((prev) => {
        const updated = { ...prev, items: (prev.items || []).filter((it) => it.id !== id) };
        apiDeleteFlashDealItem(id).catch(() => {});
        return updated;
      });
    },
    [setFlashDeal],
  );

  const flashDealItemToProduct = useCallback((item: FlashDealItem): Product => {
    return {
      id: item.id,
      name: item.name,
      brand: item.brand || 'Featured Brand',
      category: item.category || 'phone',
      price: item.price,
      mrp: item.mrp || item.price,
      rating: 4.8,
      reviews: 148,
      color: item.color || '#2f7d6d',
      badge: item.badge || 'Flash Deal',
      specs: [
        'Official Festival Special Deal with authentic manufacturer warranty',
        '100% Original sealed pack with all inbox accessories',
        'Instant billing & warranty registered at Sastikaa Mobiles',
        'Free same-day doorstep express delivery across Sivakasi & Tamil Nadu',
      ],
      stock: item.stock || 10,
      reorderAt: 2,
      sku: `FD-${item.id.toUpperCase()}`,
      description:
        item.description ||
        `${item.name} is available on exclusive Flash Deal Drop at Sastikaa Mobiles. Grab festival special pricing with authentic store guarantee.`,
      image: item.image,
      images: item.image ? [item.image] : [],
      colors: item.color ? [item.color] : ['#2f7d6d'],
      storage: item.category === 'phone' ? ['128GB', '256GB'] : undefined,
    };
  }, []);

  const getProduct = useCallback(
    (id: string): Product | undefined => {
      const p = products.find((x) => x.id === id);
      if (p) return p;
      const deal = flashDeal.items?.find((x) => x.id === id);
      if (deal) return flashDealItemToProduct(deal);
      return undefined;
    },
    [products, flashDeal.items, flashDealItemToProduct],
  );

  const addProduct = useCallback(
    (p: Omit<Product, 'id'>) => {
      const permanentId = 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
      const newProduct: Product = { ...p, id: permanentId };
      pendingCreateIdsRef.current.add(permanentId);
      setProducts((prev) => [newProduct, ...prev]);

      api
        .createProduct(newProduct)
        .then((created) => {
          const item = (created as any)?.data || created;
          if (item && item.id) {
            setProducts((prev) => {
              const withoutDupes = prev.filter((it) => it.id !== permanentId && it.id !== item.id);
              return [item, ...withoutDupes];
            });
          }
        })
        .catch(() => {})
        .finally(() => {
          pendingCreateIdsRef.current.delete(permanentId);
        });
    },
    [setProducts],
  );

  const updateProduct = useCallback(
    (id: string, patch: Partial<Product>) => {
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
      api.updateProduct(id, patch).catch(() => {});
    },
    [setProducts],
  );

  const deleteProduct = useCallback(
    (id: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      api.deleteProduct(id).catch(() => {});
    },
    [setProducts],
  );

  const addTicket = useCallback(
    (t: Omit<Ticket, 'id' | 'status' | 'tech' | 'eta'> & { userId?: string }) => {
      const tempId = 'SR-' + String(5522 + tickets.length);
      const newTicket: Ticket = {
        ...t,
        id: tempId,
        status: 'Open',
        tech: 'Unassigned',
        eta: 'Within 24h',
      };
      setTickets((prev) => [newTicket, ...prev]);

      api.createTicket({
        id: tempId,
        userId: t.userId,
        customer: t.customer,
        phone: t.phone,
        device: t.device,
        issue: t.issue,
        cost: t.cost,
      }).then((created) => {
        const item = (created as any)?.data || created;
        if (item && item.id) {
          setTickets((prev) => prev.map((it) => (it.id === tempId ? { ...item, status: it.status || item.status } : it)));
        }
      }).catch(() => {});

      return tempId;
    },
    [tickets.length, setTickets],
  );

  const setTicketStatus = useCallback(
    (id: string, status: TicketStatus) => {
      setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
      api.updateTicketStatus(id, status).catch(() => {});
    },
    [setTickets],
  );

  const deleteTicket = useCallback(
    (id: string) => {
      setTickets((prev) => prev.filter((t) => t.id !== id));
      api.deleteTicket(id).catch(() => {});
    },
    [setTickets],
  );

  const updateOrderStatus = useCallback(
    (id: string, status: OrderStatus, cancelReason?: string) => {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === id
            ? { ...o, status, ...(cancelReason !== undefined ? { cancelReason } : {}) }
            : o,
        ),
      );
      api.updateOrderStatus(id, status, cancelReason).catch(() => {});
    },
    [setOrders],
  );

  const updateSettings = useCallback(
    async (patch: Record<string, any>) => {
      setSettings((prev) => {
        const next = { ...prev, ...patch };
        try {
          localStorage.setItem('sastika:settings', JSON.stringify(next));
          window.dispatchEvent(new Event('sastika:settings_changed'));
        } catch {}
        return next;
      });
      await api.updateSettings(patch).catch(() => {});
    },
    [setSettings],
  );

  const syncWithBackend = useCallback(
    (newCart: CartLine[], newWishlist: string[]) => {
      if (!user) return;
      try {
        localStorage.setItem(`sastika_cart_${user.id}`, JSON.stringify(newCart));
        localStorage.setItem(`sastika_wishlist_${user.id}`, JSON.stringify(newWishlist));
      } catch {}
      api.syncUserData({ cart: newCart, wishlist: newWishlist }, token || undefined).catch(() => {});
    },
    [user, token],
  );

  const loginUser = useCallback(
    (u: AuthUser, tok?: string) => {
      setUser(u);
      if (tok) {
        setToken(tok);
        localStorage.setItem('auth_token', tok);
      }
      const userCart = Array.isArray(u.cart) ? u.cart : [];
      const userWishlist = Array.isArray(u.wishlist) ? u.wishlist : [];
      setCart(userCart);
      setWishlist(userWishlist);
      try {
        localStorage.setItem(`sastika_cart_${u.id}`, JSON.stringify(userCart));
        localStorage.setItem(`sastika_wishlist_${u.id}`, JSON.stringify(userWishlist));
      } catch {}

      // Background fresh fetch from server
      api.getMe(tok).then((res) => {
        if (res && res.user) {
          if (Array.isArray(res.user.cart)) {
            setCart(res.user.cart);
            try { localStorage.setItem(`sastika_cart_${u.id}`, JSON.stringify(res.user.cart)); } catch {}
          }
          if (Array.isArray(res.user.wishlist)) {
            setWishlist(res.user.wishlist);
            try { localStorage.setItem(`sastika_wishlist_${u.id}`, JSON.stringify(res.user.wishlist)); } catch {}
          }
        }
      }).catch(() => {});
    },
    [setUser, setToken],
  );

  const logoutUser = useCallback(() => {
    setUser(null);
    setToken(null);
    setCart([]);
    setWishlist([]);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('customer_token');
    localStorage.removeItem('sastika:customer_token');
    localStorage.removeItem('sastika:auth_user_v3');
    localStorage.removeItem('sastika:cart');
    localStorage.removeItem('sastika:wishlist');
  }, [setUser, setToken]);

  const login = useCallback(
    async (email: string, pass: string) => {
      try {
        const res = await api.login({ email, password: pass });
        if (res && (res.success || res.token)) {
          const u: AuthUser = res.user || {
            id: 'u_' + Date.now().toString(36),
            name: email.split('@')[0] || 'Customer',
            email,
            phone: '',
            role: 'customer',
          };
          loginUser(u, res.token);
          return { success: true };
        }
        return { success: false, message: res?.message || 'Invalid credentials' };
      } catch (err: any) {
        // Graceful offline fallback
        const dummyUser: AuthUser = {
          id: 'u_' + Date.now().toString(36),
          name: email.split('@')[0] || 'Customer',
          email,
          phone: '',
          role: 'customer',
        };
        loginUser(dummyUser, 'token_' + Date.now());
        return { success: true };
      }
    },
    [loginUser],
  );

  const register = useCallback(
    async (data: { name: string; email: string; password: string; phone?: string }) => {
      try {
        const res = await api.register({ ...data, role: 'customer' });
        if (res && (res.success || res.token)) {
          const u: AuthUser = res.user || {
            id: 'u_' + Date.now().toString(36),
            name: data.name,
            email: data.email,
            phone: data.phone || '',
            role: 'customer',
          };
          loginUser(u, res.token);
          return { success: true };
        }
        return { success: false, message: res?.message || 'Registration failed' };
      } catch (err: any) {
        // Graceful offline fallback
        const newUser: AuthUser = {
          id: 'u_' + Date.now().toString(36),
          name: data.name,
          email: data.email,
          phone: data.phone || '',
          role: 'customer',
        };
        loginUser(newUser, 'token_' + Date.now());
        return { success: true };
      }
    },
    [loginUser],
  );

  const logout = logoutUser;

  // Only consider cart items whose product genuinely exists in products list or active flash deal
  const validCart = useMemo(() => {
    if (!Array.isArray(cart)) return [];
    return cart.filter((l) => {
      if (!l || !l.id || DUMMY_PRODUCT_IDS.has(l.id)) return false;
      return products.some((p) => p.id === l.id) || flashDeal.items?.some((p) => p.id === l.id);
    });
  }, [cart, products, flashDeal.items]);

  // Clean out dead/stale products from cart state and storage automatically
  useEffect(() => {
    if (products.length > 0 && cart.length > validCart.length) {
      setCart(validCart);
      if (user) {
        syncWithBackend(validCart, wishlist);
      }
    }
  }, [products, cart.length, validCart, user, wishlist, syncWithBackend]);

  const value = useMemo<StoreShape>(
    () => ({
      products,
      getProduct,
      addProduct,
      updateProduct,
      deleteProduct,

      cart: validCart,
      cartCount: validCart.reduce((n, l) => n + (Number(l.qty) || 0), 0),
      addToCart: (id, qty = 1): boolean => {
        if (!user) {
          setAuthPromptModal({
            open: true,
            title: 'Sign In Required 🔒',
            message: 'Please sign in with your email or Google account to add items to your cart. Once signed in, all your cart items will sync across all your devices!',
            redirectUrl: window.location.hash.replace(/^#/, '') || '/',
          });
          return false;
        }
        setCart((prev) => {
          const found = prev.find((l) => l.id === id);
          const updated = found
            ? prev.map((l) => (l.id === id ? { ...l, qty: l.qty + qty } : l))
            : [...prev, { id, qty }];
          syncWithBackend(updated, wishlist);
          return updated;
        });
        return true;
      },
      setQty: (id, qty) => {
        if (!user) return;
        setCart((prev) => {
          const updated = qty <= 0 ? prev.filter((l) => l.id !== id) : prev.map((l) => (l.id === id ? { ...l, qty } : l));
          syncWithBackend(updated, wishlist);
          return updated;
        });
      },
      removeFromCart: (id) => {
        if (!user) return;
        setCart((prev) => {
          const updated = prev.filter((l) => l.id !== id);
          syncWithBackend(updated, wishlist);
          return updated;
        });
      },
      wishlist,
      toggleWish: (id): boolean => {
        if (!user) {
          setAuthPromptModal({
            open: true,
            title: 'Sign In Required 🔒',
            message: 'Please sign in with your email or Google account to save items to your wishlist. Your saved wishlist will sync across all your devices!',
            redirectUrl: window.location.hash.replace(/^#/, '') || '/',
          });
          return false;
        }
        setWishlist((prev) => {
          const updated = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
          syncWithBackend(cart, updated);
          return updated;
        });
        return true;
      },
      coupon,
      setCoupon,

      authPromptModal,
      setAuthPromptModal,
      closeAuthPrompt,
      requireAuth,

      orders,
      placeOrder: (info) => {
        const items = cart
          .map((l) => {
            const p = products.find((x) => x.id === l.id) || flashDeal.items?.find((x) => x.id === l.id);
            return p ? { productId: p.id, name: p.name, qty: l.qty, price: p.price } : null;
          })
          .filter((x): x is NonNullable<typeof x> => x !== null);
        const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);
        const id = info.id || ('#SM-' + String(Math.floor(100000 + Math.random() * 899999)));
        const order: Order = {
          id,
          customer: info.name,
          phone: info.phone,
          email: info.email,
          city: info.city,
          address: info.address,
          items,
          total: Math.max(0, subtotal - info.discount),
          status: 'Placed',
          payment: info.payment,
          paymentStatus: info.paymentStatus || 'Pending',
          razorpayOrderId: info.razorpayOrderId,
          razorpayPaymentId: info.razorpayPaymentId,
          razorpaySignature: info.razorpaySignature,
          date: new Date().toISOString().slice(0, 10),
        };
        setOrders((prev) => [order, ...prev]);
        setProducts((prev) =>
          prev.map((p) => {
            const line = items.find((i) => i.productId === p.id);
            return line ? { ...p, stock: Math.max(0, p.stock - line.qty) } : p;
          }),
        );
        setCart([]);
        syncWithBackend([], wishlist);
        setCoupon('');

        // If not pre-verified via backend Razorpay endpoint, create it now
        if (!info.isPreVerified) {
          api.createOrder({
            id,
            customer: info.name,
            phone: info.phone,
            email: info.email,
            city: info.city,
            address: info.address,
            items: items.map((item) => ({
              productId: item.productId,
              name: item.name,
              qty: item.qty,
              price: item.price,
            })),
            total: Math.max(0, subtotal - info.discount),
            payment: info.payment,
          }).catch(() => {});
        }

        return id;
      },
      setOrders,
      updateOrderStatus,

      tickets,
      addTicket,
      setTicketStatus,
      deleteTicket,

      logo,
      setLogo,

      serverOnline,
      productsLoading,
      recentlyViewed,
      recordView,
      clearRecentlyViewed,
      settings,
      updateSettings,

      flashDeal,
      updateFlashDeal,
      addFlashDealItem,
      removeFlashDealItem,

      user,
      token,
      loginUser,
      logoutUser,
      login,
      register,
      logout,
    }),
    [
      products,
      getProduct,
      addProduct,
      updateProduct,
      deleteProduct,
      cart,
      wishlist,
      coupon,
      orders,
      updateOrderStatus,
      tickets,
      addTicket,
      setTicketStatus,
      deleteTicket,
      logo,
      setLogo,
      serverOnline,
      productsLoading,
      recentlyViewed,
      recordView,
      clearRecentlyViewed,
      settings,
      updateSettings,
      flashDeal,
      updateFlashDeal,
      addFlashDealItem,
      removeFlashDealItem,
      user,
      token,
      loginUser,
      logoutUser,
      login,
      register,
      logout,
      setCoupon,
      setOrders,
      setProducts,
      authPromptModal,
      closeAuthPrompt,
      requireAuth,
      syncWithBackend,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): StoreShape {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore must be used inside StoreProvider');
  return v;
}
