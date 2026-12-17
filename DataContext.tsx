import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { api, setToken } from '../lib/api';
import { PRODUCTS as BUNDLED_PRODUCTS, type CategoryId, type Product } from '../data/products';

export interface StoreSettings {
  storeName: string;
  tagline: string;
  announcement: string;
  heroTitle: string;
  heroSubtitle: string;
  shippingFee: number;
  freeShippingLimit: number;
  supportPhone: string;
  storeOpen: boolean;
  giftNote: string;
}

export interface Coupon {
  code: string;
  percent: number;
  dbId?: string;
}

interface PBRecord {
  id: string;
  [key: string]: unknown;
}

interface PBList<T> {
  items: T[];
  totalItems: number;
}

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'حازم',
  tagline: 'HAZEM STORE',
  announcement: 'توصيل مجاني للطلبات فوق 300 ر.س — إرجاع مجاني خلال 14 يوماً',
  heroTitle: 'أناقة تُشبهك، بلا مبالغة',
  heroSubtitle:
    'قطع مختارة بعناية من الملابس الرجالية والنسائية والأطفال، بخامات مريحة وقصّات عملية. اطلب اليوم واستلم خلال 48 ساعة في معظم المدن.',
  shippingFee: 25,
  freeShippingLimit: 300,
  supportPhone: '920001234',
  storeOpen: true,
  giftNote: 'بطاقات هدايا إلكترونية بقيمة 100 / 200 / 500 ر.س — تصلك بالبريد فوراً.',
};

const FALLBACK_COUPONS: Coupon[] = [{ code: 'HAZEM10', percent: 10 }];

interface DataValue {
  products: Product[];
  settings: StoreSettings;
  coupons: Coupon[];
  loading: boolean;
  offline: boolean;
  adminEmail: string | null;
  refresh: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const DataContext = createContext<DataValue | null>(null);

function toArray(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function mapProduct(record: PBRecord, index: number): Product {
  const category = String(record.category ?? 'women') as CategoryId;
  const file = typeof record.image === 'string' && record.image ? record.image : '';
  const numericPrice = Number(record.price ?? 0);
  return {
    key: record.id,
    dbId: record.id,
    id: index + 1,
    slug: String(record.slug ?? record.id),
    name: String(record.name ?? 'منتج'),
    brand: String(record.brand ?? 'حازم'),
    category,
    price: Number.isFinite(numericPrice) ? numericPrice : 0,
    oldPrice: Number(record.old_price ?? 0) > 0 ? Number(record.old_price) : undefined,
    rating: Number(record.rating ?? 4.6),
    reviews: Number(record.reviews ?? 0),
    image: file
      ? `/api/files/products/${record.id}/${encodeURIComponent(file)}`
      : String(record.image_url ?? '/generated/product-shirt.jpg'),
    badge: record.badge ? String(record.badge) : undefined,
    colors: toArray(record.colors).length
      ? (toArray(record.colors) as Product['colors'])
      : [{ name: 'افتراضي', hex: '#1B2430' }],
    sizes: toArray(record.sizes).length ? (toArray(record.sizes) as string[]) : ['مقاس واحد'],
    description: String(record.description ?? ''),
    features: toArray(record.features) as string[],
    stock: Number(record.stock ?? 0),
    sold: Number(record.sold ?? 0),
    fastDelivery: Boolean(record.fast_delivery),
  };
}

function mapSettings(record: PBRecord): StoreSettings {
  return {
    storeName: String(record.store_name ?? DEFAULT_SETTINGS.storeName),
    tagline: String(record.tagline ?? DEFAULT_SETTINGS.tagline),
    announcement: String(record.announcement ?? DEFAULT_SETTINGS.announcement),
    heroTitle: String(record.hero_title ?? DEFAULT_SETTINGS.heroTitle),
    heroSubtitle: String(record.hero_subtitle ?? DEFAULT_SETTINGS.heroSubtitle),
    shippingFee: Number(record.shipping_fee ?? DEFAULT_SETTINGS.shippingFee),
    freeShippingLimit: Number(record.free_shipping_limit ?? DEFAULT_SETTINGS.freeShippingLimit),
    supportPhone: String(record.support_phone ?? DEFAULT_SETTINGS.supportPhone),
    storeOpen: record.store_open === undefined ? true : Boolean(record.store_open),
    giftNote: String(record.gift_note ?? DEFAULT_SETTINGS.giftNote),
  };
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(BUNDLED_PRODUCTS);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [coupons, setCoupons] = useState<Coupon[]>(FALLBACK_COUPONS);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [productList, settingsList, couponList] = await Promise.all([
        api<PBList<PBRecord>>('/collections/products/records?perPage=100&sort=-created&filter=' + encodeURIComponent('active = true')),
        api<PBList<PBRecord>>('/collections/settings/records?perPage=1'),
        api<PBList<PBRecord>>('/collections/coupons/records?perPage=50&filter=' + encodeURIComponent('active = true')),
      ]);

      if (productList.items.length > 0) {
        setProducts(productList.items.map(mapProduct));
      } else {
        setProducts(BUNDLED_PRODUCTS);
      }
      if (settingsList.items[0]) setSettings(mapSettings(settingsList.items[0]));
      if (couponList.items.length > 0) {
        setCoupons(
          couponList.items.map((c) => ({
            code: String(c.code ?? '').toUpperCase(),
            percent: Number(c.percent ?? 0),
            dbId: c.id,
          }))
        );
      }
      setOffline(false);
    } catch {
      setOffline(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = useCallback(async (email: string, password: string) => {
    const tryEndpoints = ['/collections/_superusers/auth-with-password', '/admins/auth-with-password'];
    let lastError: unknown = null;

    for (const endpoint of tryEndpoints) {
      try {
        const result = await api<{ token: string; record: { email?: string } }>(endpoint, {
          method: 'POST',
          body: { identity: email, password },
          token: null,
        });
        setToken(result.token);
        setAdminEmail(result.record?.email ?? email);
        return;
      } catch (error) {
        lastError = error;
        const status = (error as { status?: number }).status;
        if (status !== 404) break;
      }
    }

    throw lastError ?? { status: 401, message: 'بيانات الدخول غير صحيحة' };
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setAdminEmail(null);
  }, []);

  const value = useMemo<DataValue>(
    () => ({ products, settings, coupons, loading, offline, adminEmail, refresh, login, logout }),
    [products, settings, coupons, loading, offline, adminEmail, refresh, login, logout]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}
