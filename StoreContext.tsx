import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { Product } from '../data/products';
import { makeOrderId, sanitizeText, safeStorage } from '../lib/security';
import { api } from '../lib/api';
import { useData } from './DataContext';

export interface CartItem {
  key: string;
  productKey: string;
  qty: number;
  size: string;
  color: string;
}

export interface OrderItem {
  productKey: string;
  name: string;
  price: number;
  qty: number;
  size: string;
  color: string;
  image: string;
}

export interface Order {
  id: string;
  createdAt: number;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  customer: { name: string; phone: string; city: string; address: string; notes: string };
  payment: 'cod';
}

interface StoreValue {
  cart: CartItem[];
  cartCount: number;
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  coupon: string | null;
  couponPercent: number;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  addToCart: (product: Product, size: string, color: string, qty?: number) => void;
  updateQty: (key: string, qty: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (key: string) => void;
  orders: Order[];
  placeOrder: (customer: Order['customer']) => Promise<Order>;
  toast: string | null;
  notify: (message: string) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

const CART_KEY = 'hazem.cart.v2';
const WISH_KEY = 'hazem.wishlist.v2';
const ORDERS_KEY = 'hazem.orders.v2';
const COUPON_KEY = 'hazem.coupon.v2';

const MAX_QTY = 20;

function sanitizeCart(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is CartItem => {
      if (!item || typeof item !== 'object') return false;
      const c = item as CartItem;
      return (
        typeof c.productKey === 'string' &&
        c.productKey.length > 0 &&
        c.productKey.length <= 64 &&
        typeof c.qty === 'number' &&
        c.qty > 0 &&
        c.qty <= MAX_QTY &&
        typeof c.size === 'string' &&
        typeof c.color === 'string'
      );
    })
    .slice(0, 40)
    .map((item) => ({
      key: `${item.productKey}-${sanitizeText(item.size, 20)}-${sanitizeText(item.color, 20)}`,
      productKey: item.productKey,
      qty: Math.min(MAX_QTY, Math.max(1, Math.round(item.qty))),
      size: sanitizeText(item.size, 20),
      color: sanitizeText(item.color, 20),
    }));
}

function sanitizeWishlist(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((k): k is string => typeof k === 'string' && k.length <= 64).slice(0, 100);
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const { products, settings, coupons } = useData();
  const [cart, setCart] = useState<CartItem[]>(() => sanitizeCart(safeStorage.get(CART_KEY, [])));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    sanitizeWishlist(safeStorage.get(WISH_KEY, []))
  );
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = safeStorage.get<Order[]>(ORDERS_KEY, []);
    return Array.isArray(saved) ? saved.slice(0, 20) : [];
  });
  const [coupon, setCoupon] = useState<string | null>(() => {
    const saved = safeStorage.get<string | null>(COUPON_KEY, null);
    return typeof saved === 'string' ? saved : null;
  });
  const [toast, setToast] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => safeStorage.set(CART_KEY, cart), [cart]);
  useEffect(() => safeStorage.set(WISH_KEY, wishlist), [wishlist]);
  useEffect(() => safeStorage.set(ORDERS_KEY, orders), [orders]);
  useEffect(() => {
    if (coupon) safeStorage.set(COUPON_KEY, coupon);
    else safeStorage.remove(COUPON_KEY);
  }, [coupon]);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    []
  );

  const findProduct = useCallback(
    (key: string) => products.find((p) => p.key === key),
    [products]
  );

  const addToCart = useCallback(
    (product: Product, size: string, color: string, qty = 1) => {
      const safeSize = sanitizeText(size, 20);
      const safeColor = sanitizeText(color, 20);
      const safeQty = Math.min(10, Math.max(1, Math.round(qty)));
      const lineKey = `${product.key}-${safeSize}-${safeColor}`;
      setCart((prev) => {
        const existing = prev.find((item) => item.key === lineKey);
        if (existing) {
          return prev.map((item) =>
            item.key === lineKey ? { ...item, qty: Math.min(MAX_QTY, item.qty + safeQty) } : item
          );
        }
        return [
          ...prev,
          { key: lineKey, productKey: product.key, qty: safeQty, size: safeSize, color: safeColor },
        ];
      });
      notify(`تمت إضافة «${product.name}» إلى السلة`);
    },
    [notify]
  );

  const updateQty = useCallback((key: string, qty: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, qty: Math.min(MAX_QTY, Math.max(0, Math.round(qty))) } : item
        )
        .filter((item) => item.qty > 0)
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (key: string) => {
      setWishlist((prev) => {
        if (prev.includes(key)) {
          notify('تمت الإزالة من المفضلة');
          return prev.filter((x) => x !== key);
        }
        notify('تمت الإضافة إلى المفضلة');
        return [...prev, key];
      });
    },
    [notify]
  );

  const subtotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const product = findProduct(item.productKey);
        return product ? sum + product.price * item.qty : sum;
      }, 0),
    [cart, findProduct]
  );

  const shipping = useMemo(() => {
    if (cart.length === 0) return 0;
    return subtotal >= settings.freeShippingLimit ? 0 : settings.shippingFee;
  }, [cart.length, subtotal, settings.freeShippingLimit, settings.shippingFee]);

  const couponPercent = useMemo(() => {
    if (!coupon) return 0;
    return coupons.find((c) => c.code === coupon)?.percent ?? 0;
  }, [coupon, coupons]);

  const discount = useMemo(() => Math.round(subtotal * (couponPercent / 100)), [subtotal, couponPercent]);

  const total = Math.max(0, subtotal + shipping - discount);

  const applyCoupon = useCallback(
    (code: string) => {
      const cleaned = sanitizeText(code, 24).toUpperCase();
      if (!cleaned) return { ok: false, message: 'أدخل كود الخصم أولاً' };
      const found = coupons.find((c) => c.code === cleaned);
      if (!found) return { ok: false, message: 'كود الخصم غير صحيح أو منتهي' };
      setCoupon(found.code);
      return { ok: true, message: `تم تطبيق خصم ${found.percent}%` };
    },
    [coupons]
  );

  const removeCoupon = useCallback(() => setCoupon(null), []);

  const placeOrder = useCallback(
    async (customer: Order['customer']) => {
      const items: OrderItem[] = cart
        .map((item) => {
          const product = findProduct(item.productKey);
          if (!product) return null;
          return {
            productKey: product.key,
            name: product.name,
            price: product.price,
            qty: item.qty,
            size: item.size,
            color: item.color,
            image: product.image,
          };
        })
        .filter((item): item is OrderItem => item !== null);

      const order: Order = {
        id: makeOrderId(),
        createdAt: Date.now(),
        items,
        subtotal,
        shipping,
        discount,
        total,
        customer: {
          name: sanitizeText(customer.name, 60),
          phone: sanitizeText(customer.phone, 20),
          city: sanitizeText(customer.city, 40),
          address: sanitizeText(customer.address, 200),
          notes: sanitizeText(customer.notes, 300),
        },
        payment: 'cod',
      };

      try {
        await api('/collections/orders/records', {
          method: 'POST',
          token: null,
          body: {
            order_no: order.id,
            customer_name: order.customer.name,
            phone: order.customer.phone,
            city: order.customer.city,
            address: order.customer.address,
            notes: order.customer.notes,
            items: order.items,
            subtotal: order.subtotal,
            shipping: order.shipping,
            discount: order.discount,
            total: order.total,
            coupon: coupon ?? '',
            status: 'new',
          },
        });
      } catch {
        /* نحفظ الطلب محلياً حتى لو تعذّر الاتصال */
      }

      setOrders((prev) => [order, ...prev].slice(0, 20));
      setCart([]);
      setCoupon(null);
      return order;
    },
    [cart, findProduct, subtotal, shipping, discount, total, coupon]
  );

  const value: StoreValue = {
    cart,
    cartCount: cart.reduce((sum, item) => sum + item.qty, 0),
    subtotal,
    shipping,
    discount,
    total,
    coupon,
    couponPercent,
    applyCoupon,
    removeCoupon,
    addToCart,
    updateQty,
    removeItem,
    clearCart,
    wishlist,
    toggleWishlist,
    orders,
    placeOrder,
    toast,
    notify,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
