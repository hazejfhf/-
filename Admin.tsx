import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  BarChart3,
  Box,
  Check,
  ChevronLeft,
  Eye,
  EyeOff,
  Gift,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Package,
  Pencil,
  Plus,
  RefreshCcw,
  Save,
  Settings as SettingsIcon,
  ShoppingCart,
  Tag,
  Trash2,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { api, apiForm, getToken, setToken } from '../lib/api';
import { useData, type Coupon, type StoreSettings } from '../context/DataContext';
import { CATEGORIES, PRODUCTS as BUNDLED } from '../data/products';
import { formatPrice } from '../lib/format';

type Rec = Record<string, any>;

const TABS = [
  { id: 'overview', label: 'نظرة عامة', icon: LayoutDashboard },
  { id: 'products', label: 'المنتجات', icon: Package },
  { id: 'orders', label: 'الطلبات', icon: ShoppingCart },
  { id: 'users', label: 'المستخدمون', icon: Users },
  { id: 'coupons', label: 'الأكواد والهدايا', icon: Gift },
  { id: 'settings', label: 'إعدادات المتجر', icon: SettingsIcon },
] as const;

type TabId = (typeof TABS)[number]['id'];

const ORDER_STATUS: { value: string; label: string; tone: string }[] = [
  { value: 'new', label: 'جديد', tone: 'bg-gold-mist text-gold-dark' },
  { value: 'processing', label: 'قيد التجهيز', tone: 'bg-blue-50 text-blue-700' },
  { value: 'shipped', label: 'تم الشحن', tone: 'bg-indigo-50 text-indigo-700' },
  { value: 'delivered', label: 'تم التسليم', tone: 'bg-green-50 text-green-700' },
  { value: 'cancelled', label: 'ملغي', tone: 'bg-red-50 text-red-700' },
];

function emptyProduct() {
  return {
    id: '',
    name: '',
    brand: 'حازم',
    category: 'women',
    price: '',
    old_price: '',
    stock: '10',
    rating: '4.7',
    reviews: '0',
    sold: '0',
    badge: '',
    image_url: '/generated/product-shirt.jpg',
    sizes: 'S, M, L, XL',
    colors: 'كحلي:#22314A, أسود:#141414',
    description: '',
    features: '',
    fast_delivery: true,
    active: true,
  };
}

export function Admin() {
  const { login, logout, refresh, settings, coupons, adminEmail } = useData();
  const [authed, setAuthed] = useState(Boolean(getToken()));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [busy, setBusy] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [tab, setTab] = useState<TabId>('overview');

  const [records, setRecords] = useState<Rec[]>([]);
  const [orderRecords, setOrderRecords] = useState<Rec[]>([]);
  const [userRecords, setUserRecords] = useState<Rec[]>([]);
  const [couponRecords, setCouponRecords] = useState<Rec[]>([]);
  const [settingsRecord, setSettingsRecord] = useState<Rec | null>(null);
  const [message, setMessage] = useState('');
  const [loadingData, setLoadingData] = useState(false);

  const [form, setForm] = useState(emptyProduct());
  const [formOpen, setFormOpen] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{ type: string; id: string; label: string } | null>(null);

  const [couponForm, setCouponForm] = useState({ code: '', percent: '10' });
  const [settingsForm, setSettingsForm] = useState<StoreSettings>(settings);

  const notify = (text: string) => {
    setMessage(text);
    window.setTimeout(() => setMessage(''), 3000);
  };

  const handleError = useCallback(
    (error: unknown) => {
      const status = (error as { status?: number }).status;
      if (status === 401 || status === 403) {
        setToken(null);
        setAuthed(false);
        setLoginError('انتهت الجلسة، سجّل الدخول من جديد');
        return;
      }
      notify((error as { message?: string }).message ?? 'حدث خطأ، حاول مرة أخرى');
    },
    []
  );

  const loadAll = useCallback(async () => {
    if (!getToken()) return;
    setLoadingData(true);
    try {
      const [p, o, u, c, s] = await Promise.all([
        api<{ items: Rec[] }>('/collections/products/records?perPage=100&sort=-created'),
        api<{ items: Rec[] }>('/collections/orders/records?perPage=50&sort=-created'),
        api<{ items: Rec[] }>('/collections/users/records?perPage=50&sort=-created').catch(() => ({ items: [] })),
        api<{ items: Rec[] }>('/collections/coupons/records?perPage=50&sort=-created').catch(() => ({ items: [] })),
        api<{ items: Rec[] }>('/collections/settings/records?perPage=1').catch(() => ({ items: [] })),
      ]);
      setRecords(p.items);
      setOrderRecords(o.items);
      setUserRecords(u.items);
      setCouponRecords(c.items);
      setSettingsRecord(s.items[0] ?? null);
      if (s.items[0]) {
        setSettingsForm({
          storeName: String(s.items[0].store_name ?? settings.storeName),
          tagline: String(s.items[0].tagline ?? settings.tagline),
          announcement: String(s.items[0].announcement ?? settings.announcement),
          heroTitle: String(s.items[0].hero_title ?? settings.heroTitle),
          heroSubtitle: String(s.items[0].hero_subtitle ?? settings.heroSubtitle),
          shippingFee: Number(s.items[0].shipping_fee ?? settings.shippingFee),
          freeShippingLimit: Number(s.items[0].free_shipping_limit ?? settings.freeShippingLimit),
          supportPhone: String(s.items[0].support_phone ?? settings.supportPhone),
          storeOpen: s.items[0].store_open === undefined ? true : Boolean(s.items[0].store_open),
          giftNote: String(s.items[0].gift_note ?? settings.giftNote),
        });
      }
    } catch (error) {
      handleError(error);
    } finally {
      setLoadingData(false);
    }
  }, [handleError, settings]);

  useEffect(() => {
    if (authed) void loadAll();
  }, [authed, loadAll]);

  const submitLogin = async (event: FormEvent) => {
    event.preventDefault();
    if (Date.now() < lockedUntil) {
      setLoginError('محاولات كثيرة — انتظر دقيقة ثم حاول مجدداً');
      return;
    }
    setBusy(true);
    setLoginError('');
    try {
      await login(email.trim(), password);
      setAuthed(true);
      setPassword('');
      setAttempts(0);
    } catch (error) {
      const next = attempts + 1;
      setAttempts(next);
      if (next >= 5) {
        setLockedUntil(Date.now() + 60000);
        setAttempts(0);
        setLoginError('محاولات كثيرة — تم القفل 60 ثانية');
      } else {
        const msg = (error as { message?: string }).message;
        setLoginError(msg && msg !== 'Failed to authenticate.' ? msg : 'بيانات الدخول غير صحيحة');
      }
    } finally {
      setBusy(false);
    }
  };

  const doLogout = () => {
    logout();
    setAuthed(false);
    setRecords([]);
    setOrderRecords([]);
  };

  /* ---------- Products ---------- */

  const openNew = () => {
    setForm(emptyProduct());
    setImageFile(null);
    setFormOpen(true);
  };

  const openEdit = (record: Rec) => {
    setForm({
      id: record.id,
      name: String(record.name ?? ''),
      brand: String(record.brand ?? ''),
      category: String(record.category ?? 'women'),
      price: String(record.price ?? ''),
      old_price: String(record.old_price ?? ''),
      stock: String(record.stock ?? ''),
      rating: String(record.rating ?? '4.7'),
      reviews: String(record.reviews ?? '0'),
      sold: String(record.sold ?? '0'),
      badge: String(record.badge ?? ''),
      image_url: String(record.image_url ?? ''),
      sizes: (Array.isArray(record.sizes) ? record.sizes : []).join(', '),
      colors: (Array.isArray(record.colors) ? record.colors : [])
        .map((c: Rec) => `${c.name}:${c.hex}`)
        .join(', '),
      description: String(record.description ?? ''),
      features: (Array.isArray(record.features) ? record.features : []).join('\n'),
      fast_delivery: Boolean(record.fast_delivery),
      active: record.active === undefined ? true : Boolean(record.active),
    });
    setImageFile(null);
    setFormOpen(true);
  };

  const saveProduct = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.name.trim() || !form.price) {
      notify('الاسم والسعر مطلوبان');
      return;
    }
    setSaving(true);
    try {
      const colors = form.colors
        .split(',')
        .map((chunk) => chunk.trim())
        .filter(Boolean)
        .map((chunk) => {
          const [name, hex] = chunk.split(':');
          return { name: (name || 'لون').trim(), hex: (hex || '#1B2430').trim() };
        });
      const payload = {
        name: form.name.trim(),
        slug: form.name.trim().replace(/\s+/g, '-').slice(0, 60),
        brand: form.brand.trim() || 'حازم',
        category: form.category,
        price: Number(form.price) || 0,
        old_price: Number(form.old_price) || 0,
        stock: Number(form.stock) || 0,
        rating: Number(form.rating) || 4.5,
        reviews: Number(form.reviews) || 0,
        sold: Number(form.sold) || 0,
        badge: form.badge.trim(),
        image_url: form.image_url.trim(),
        sizes: form.sizes.split(',').map((s) => s.trim()).filter(Boolean),
        colors,
        description: form.description.trim(),
        features: form.features.split('\n').map((s) => s.trim()).filter(Boolean),
        fast_delivery: form.fast_delivery,
        active: form.active,
      };

      let recordId = form.id;
      if (form.id) {
        await api(`/collections/products/records/${form.id}`, { method: 'PATCH', body: payload });
      } else {
        const created = await api<Rec>('/collections/products/records', { method: 'POST', body: payload });
        recordId = created.id;
      }

      if (imageFile && recordId) {
        const fd = new FormData();
        fd.append('image', imageFile);
        await apiForm(`/collections/products/records/${recordId}`, 'PATCH', fd);
      }

      notify(form.id ? 'تم تحديث المنتج' : 'تمت إضافة المنتج');
      setFormOpen(false);
      setImageFile(null);
      await loadAll();
      await refresh();
    } catch (error) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  };

  const importDefaults = async () => {
    if (!window.confirm('سيتم إضافة منتجات المتجر الافتراضية إلى قاعدة البيانات. متابعة؟')) return;
    setSaving(true);
    try {
      for (const product of BUNDLED) {
        await api('/collections/products/records', {
          method: 'POST',
          body: {
            name: product.name,
            slug: product.slug,
            brand: product.brand,
            category: product.category,
            price: product.price,
            old_price: product.oldPrice ?? 0,
            rating: product.rating,
            reviews: product.reviews,
            image_url: product.image,
            badge: product.badge ?? '',
            colors: product.colors,
            sizes: product.sizes,
            description: product.description,
            features: product.features,
            stock: product.stock,
            sold: product.sold,
            fast_delivery: product.fastDelivery,
            active: true,
          },
        });
      }
      notify('تم استيراد المنتجات الافتراضية');
      await loadAll();
      await refresh();
    } catch (error) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  };

  const changeOrderStatus = async (id: string, status: string) => {
    try {
      await api(`/collections/orders/records/${id}`, { method: 'PATCH', body: { status } });
      setOrderRecords((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
      notify('تم تحديث حالة الطلب');
    } catch (error) {
      handleError(error);
    }
  };

  const removeRecord = async () => {
    if (!confirmDelete) return;
    const { type, id } = confirmDelete;
    try {
      if (type === 'product') {
        await api(`/collections/products/records/${id}`, { method: 'DELETE' });
        await refresh();
        await loadAll();
      } else if (type === 'order') {
        await api(`/collections/orders/records/${id}`, { method: 'DELETE' });
        setOrderRecords((prev) => prev.filter((o) => o.id !== id));
      } else if (type === 'user') {
        await api(`/collections/users/records/${id}`, { method: 'DELETE' });
        setUserRecords((prev) => prev.filter((u) => u.id !== id));
      } else if (type === 'coupon') {
        await api(`/collections/coupons/records/${id}`, { method: 'DELETE' });
        await loadAll();
        await refresh();
      }
      notify('تم الحذف');
    } catch (error) {
      handleError(error);
    } finally {
      setConfirmDelete(null);
    }
  };

  const addCoupon = async (event: FormEvent) => {
    event.preventDefault();
    const code = couponForm.code.trim().toUpperCase();
    const percent = Number(couponForm.percent);
    if (code.length < 3 || !percent || percent <= 0 || percent > 90) {
      notify('أدخل كوداً صحيحاً ونسبة بين 1 و 90');
      return;
    }
    try {
      await api('/collections/coupons/records', {
        method: 'POST',
        body: { code, percent, active: true },
      });
      setCouponForm({ code: '', percent: '10' });
      await loadAll();
      await refresh();
      notify('تمت إضافة الكود');
    } catch (error) {
      handleError(error);
    }
  };

  const toggleCoupon = async (record: Rec) => {
    try {
      await api(`/collections/coupons/records/${record.id}`, {
        method: 'PATCH',
        body: { active: !record.active },
      });
      await loadAll();
      await refresh();
    } catch (error) {
      handleError(error);
    }
  };

  const saveSettings = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        store_name: settingsForm.storeName,
        tagline: settingsForm.tagline,
        announcement: settingsForm.announcement,
        hero_title: settingsForm.heroTitle,
        hero_subtitle: settingsForm.heroSubtitle,
        shipping_fee: Number(settingsForm.shippingFee) || 0,
        free_shipping_limit: Number(settingsForm.freeShippingLimit) || 0,
        support_phone: settingsForm.supportPhone,
        store_open: settingsForm.storeOpen,
        gift_note: settingsForm.giftNote,
      };
      if (settingsRecord) {
        await api(`/collections/settings/records/${settingsRecord.id}`, { method: 'PATCH', body: payload });
      } else {
        const created = await api<Rec>('/collections/settings/records', { method: 'POST', body: payload });
        setSettingsRecord(created);
      }
      await refresh();
      notify('تم حفظ الإعدادات');
    } catch (error) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  };

  const stats = useMemo(() => {
    const revenue = orderRecords
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + Number(o.total ?? 0), 0);
    const today = new Date().toDateString();
    const todayOrders = orderRecords.filter((o) => new Date(o.created).toDateString() === today).length;
    return { revenue, todayOrders, orders: orderRecords.length, products: records.length, users: userRecords.length };
  }, [orderRecords, records, userRecords]);

  /* ---------- Login screen ---------- */

  if (!authed) {
    return (
      <div className="min-h-[75vh] bg-[linear-gradient(160deg,#101B29_0%,#0B131E_100%)] px-4 py-14">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-5 flex items-center gap-2.5">
            <span className="grid h-11 w-11 place-items-center rounded-xl border border-gold-main/50 bg-ink-deep font-title text-[1.35rem] font-black text-gold-light">ح</span>
            <div>
              <p className="font-title text-[1.2rem] font-black text-cream-warm">لوحة تحكم حازم</p>
              <p className="text-[0.72rem] tracking-[0.16em] text-gold-light/70">ADMIN PANEL</p>
            </div>
          </div>

          <form onSubmit={submitLogin} className="rounded-2xl bg-white p-5 shadow-lift">
            <h1 className="font-title text-[1.15rem] font-bold text-ink-main">تسجيل دخول المدير</h1>
            <p className="mt-1 text-[0.82rem] text-body-muted">هذه الصفحة مخصّصة لإدارة المتجر فقط، ولا تظهر في أي قائمة.</p>

            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="admin-email" className="label">البريد الإلكتروني</label>
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  dir="ltr"
                  className="field text-start"
                  required
                />
              </div>
              <div>
                <label htmlFor="admin-pass" className="label">كلمة المرور</label>
                <div className="relative">
                  <input
                    id="admin-pass"
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    dir="ltr"
                    className="field pe-10 text-start"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                    className="absolute top-1/2 end-2 -translate-y-1/2 rounded p-1 text-body-muted hover:bg-cream-warm"
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            {loginError && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-[0.82rem] text-red-700">{loginError}</p>}

            <button type="submit" disabled={busy} className="btn btn-primary mt-4 w-full !py-3">
              <Lock size={16} /> {busy ? 'جارٍ الدخول…' : 'دخول'}
            </button>

            <div className="mt-4 rounded-lg bg-cream-warm/70 p-3 text-[0.75rem] leading-relaxed text-body-soft">
              <p className="flex items-center gap-1.5 font-semibold text-body-main"><KeyRound size={13} /> أول مرة فقط</p>
              <p className="mt-1">
                أنشئ حساب المدير من لوحة الخادم بالإيميل وكلمة مرور قوية، ثم سجّل الدخول هنا.
              </p>
              <a href="/_/" className="mt-1 inline-block font-semibold text-clay-dark underline">فتح إعداد المدير الأول</a>
            </div>
          </form>

          <a href="#/" className="mt-4 flex items-center justify-center gap-1 text-[0.8rem] text-cream-warm/70 hover:text-cream-warm">
            <ChevronLeft size={14} /> العودة إلى المتجر
          </a>
        </div>
      </div>
    );
  }

  /* ---------- Panel ---------- */

  return (
    <div className="min-h-screen bg-cream-base">
      <div className="border-b border-ink-main/10 bg-ink-main">
        <div className="container-fluid flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-lg border border-gold-main/50 bg-ink-deep font-title text-[1.1rem] font-black text-gold-light">ح</span>
            <div>
              <p className="font-title text-[1rem] font-bold text-cream-warm">لوحة تحكم حازم</p>
              <p className="text-[0.68rem] text-cream-warm/60">{adminEmail ?? 'مدير المتجر'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => void loadAll()} className="btn !py-1.5 !px-3 !text-[0.78rem] bg-white/10 !text-cream-warm hover:bg-white/20">
              <RefreshCcw size={13} /> تحديث
            </button>
            <a href="#/" className="btn !py-1.5 !px-3 !text-[0.78rem] bg-white/10 !text-cream-warm hover:bg-white/20">
              <Eye size={13} /> عرض المتجر
            </a>
            <button type="button" onClick={doLogout} className="btn !py-1.5 !px-3 !text-[0.78rem] bg-clay-main !text-white hover:bg-clay-dark">
              <LogOut size={13} /> خروج
            </button>
          </div>
        </div>
      </div>

      <div className="container-fluid py-5">
        {message && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-green-700/20 bg-green-50 px-3.5 py-2.5 text-[0.85rem] text-green-800">
            <Check size={15} /> {message}
          </div>
        )}

        <div className="hide-scrollbar mb-5 flex gap-2 overflow-x-auto">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-[0.84rem] font-semibold transition ${tab === id ? 'bg-ink-main text-cream-warm' : 'bg-white text-body-soft hover:bg-cream-warm'}`}
            >
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>

        {loadingData && <p className="mb-3 text-[0.8rem] text-body-muted">جارٍ تحميل البيانات…</p>}

        {tab === 'overview' && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { icon: ShoppingCart, label: 'إجمالي الطلبات', value: String(stats.orders), sub: `${stats.todayOrders} اليوم` },
                { icon: BarChart3, label: 'قيمة الطلبات', value: formatPrice(stats.revenue), sub: 'بدون الملغاة' },
                { icon: Box, label: 'المنتجات', value: String(stats.products), sub: 'في الكتالوج' },
                { icon: Users, label: 'المستخدمون', value: String(stats.users), sub: 'حسابات مسجّلة' },
              ].map(({ icon: Icon, label, value, sub }) => (
                <div key={label} className="card p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[0.8rem] text-body-muted">{label}</span>
                    <Icon size={17} className="text-clay-main" />
                  </div>
                  <p className="mt-1 font-title text-[1.45rem] font-black text-ink-main">{value}</p>
                  <p className="text-[0.72rem] text-body-muted">{sub}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="card p-4">
                <h2 className="font-title text-[1rem] font-bold text-ink-main">أحدث الطلبات</h2>
                <div className="mt-3 space-y-2">
                  {orderRecords.slice(0, 5).map((order) => (
                    <div key={order.id} className="flex items-center justify-between gap-2 rounded-lg bg-cream-warm/50 px-3 py-2 text-[0.82rem]">
                      <span className="font-semibold">{String(order.order_no ?? order.id)}</span>
                      <span className="text-body-muted">{String(order.customer_name ?? '')}</span>
                      <span className="font-semibold">{formatPrice(Number(order.total ?? 0))}</span>
                    </div>
                  ))}
                  {orderRecords.length === 0 && <p className="text-[0.84rem] text-body-muted">لا توجد طلبات بعد.</p>}
                </div>
              </div>

              <div className="card p-4">
                <h2 className="font-title text-[1rem] font-bold text-ink-main">إجراءات سريعة</h2>
                <div className="mt-3 grid gap-2">
                  <button type="button" onClick={() => { setTab('products'); openNew(); }} className="btn btn-outline justify-start !text-[0.85rem]">
                    <Plus size={15} /> إضافة منتج جديد
                  </button>
                  <button type="button" onClick={importDefaults} disabled={saving} className="btn btn-outline justify-start !text-[0.85rem]">
                    <Package size={15} /> استيراد المنتجات الافتراضية
                  </button>
                  <button type="button" onClick={() => setTab('settings')} className="btn btn-outline justify-start !text-[0.85rem]">
                    <SettingsIcon size={15} /> تعديل إعدادات المتجر
                  </button>
                </div>
                <p className="mt-3 text-[0.74rem] text-body-muted">
                  المتجر الآن: <span className={settings.storeOpen ? 'font-semibold text-green-700' : 'font-semibold text-clay-dark'}>{settings.storeOpen ? 'مفتوح لاستقبال الطلبات' : 'متوقف مؤقتاً'}</span>
                </p>
              </div>
            </div>
          </div>
        )}

        {tab === 'products' && (
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-title text-[1.15rem] font-bold text-ink-main">المنتجات ({records.length})</h2>
              <div className="flex gap-2">
                <button type="button" onClick={importDefaults} disabled={saving} className="btn btn-outline !py-2 !text-[0.82rem]">
                  <Package size={14} /> استيراد الافتراضي
                </button>
                <button type="button" onClick={openNew} className="btn btn-primary !py-2 !text-[0.82rem]">
                  <Plus size={14} /> منتج جديد
                </button>
              </div>
            </div>

            {records.length === 0 ? (
              <div className="card px-4 py-10 text-center">
                <p className="text-[0.9rem] text-body-muted">لا توجد منتجات في قاعدة البيانات — المتجر يعرض المنتجات الافتراضية حالياً.</p>
                <button type="button" onClick={importDefaults} className="btn btn-primary mt-4">استيراد المنتجات الافتراضية</button>
              </div>
            ) : (
              <div className="card overflow-x-auto">
                <table className="w-full min-w-[46rem] text-start text-[0.84rem]">
                  <thead className="bg-cream-warm/70 text-body-muted">
                    <tr>
                      <th className="px-3 py-2.5 text-start font-semibold">المنتج</th>
                      <th className="px-3 py-2.5 text-start font-semibold">القسم</th>
                      <th className="px-3 py-2.5 text-start font-semibold">السعر</th>
                      <th className="px-3 py-2.5 text-start font-semibold">المخزون</th>
                      <th className="px-3 py-2.5 text-start font-semibold">الحالة</th>
                      <th className="px-3 py-2.5 text-start font-semibold">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((record) => (
                      <tr key={record.id} className="border-t border-ink-main/10">
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-2">
                            <img
                              src={
                                record.image
                                  ? `/api/files/products/${record.id}/${encodeURIComponent(String(record.image))}`
                                  : String(record.image_url ?? '')
                              }
                              alt=""
                              className="h-9 w-9 rounded object-cover"
                            />
                            <span className="line-clamp-1 font-semibold text-body-main">{String(record.name ?? '')}</span>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-body-soft">
                          {CATEGORIES.find((c) => c.id === record.category)?.short ?? String(record.category)}
                        </td>
                        <td className="px-3 py-2.5 font-semibold">{formatPrice(Number(record.price ?? 0))}</td>
                        <td className="px-3 py-2.5 text-body-soft">{Number(record.stock ?? 0)}</td>
                        <td className="px-3 py-2.5">
                          <span className={`chip ${record.active ? 'chip-gold' : 'chip-clay'}`}>{record.active ? 'معروض' : 'مخفي'}</span>
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex gap-1.5">
                            <button type="button" onClick={() => openEdit(record)} aria-label="تعديل" className="rounded-md p-1.5 text-body-soft hover:bg-cream-warm">
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDelete({ type: 'product', id: record.id, label: String(record.name ?? '') })}
                              aria-label="حذف"
                              className="rounded-md p-1.5 text-clay-dark hover:bg-clay-mist"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'orders' && (
          <div className="space-y-3">
            <h2 className="font-title text-[1.15rem] font-bold text-ink-main">الطلبات ({orderRecords.length})</h2>
            {orderRecords.length === 0 && <div className="card px-4 py-10 text-center text-[0.9rem] text-body-muted">لا توجد طلبات بعد.</div>}
            {orderRecords.map((order) => {
              const status = String(order.status ?? 'new');
              const meta = ORDER_STATUS.find((s) => s.value === status) ?? ORDER_STATUS[0];
              const items = Array.isArray(order.items) ? (order.items as Rec[]) : [];
              return (
                <article key={order.id} className="card p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-main/10 pb-2.5">
                    <div>
                      <p className="font-title text-[0.95rem] font-black text-ink-main">{String(order.order_no ?? order.id)}</p>
                      <p className="text-[0.75rem] text-body-muted">
                        {new Date(String(order.created)).toLocaleString('ar-SA')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`chip ${meta.tone}`}>{meta.label}</span>
                      <select
                        value={status}
                        onChange={(e) => void changeOrderStatus(order.id, e.target.value)}
                        aria-label="حالة الطلب"
                        className="field !w-auto !py-1.5 !text-[0.78rem]"
                      >
                        {ORDER_STATUS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete({ type: 'order', id: order.id, label: String(order.order_no ?? order.id) })}
                        aria-label="حذف الطلب"
                        className="rounded-md p-1.5 text-clay-dark hover:bg-clay-mist"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-2 grid gap-2 text-[0.82rem] sm:grid-cols-2">
                    <p className="flex items-center gap-1.5 text-body-soft"><Users size={13} /> {String(order.customer_name ?? '')} — {String(order.phone ?? '')}</p>
                    <p className="flex items-center gap-1.5 text-body-soft"><Truck size={13} /> {String(order.city ?? '')} — {String(order.address ?? '')}</p>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-2 text-[0.78rem] text-body-muted">
                    {items.map((item, index) => (
                      <span key={index} className="rounded-md bg-cream-warm/60 px-2 py-1">
                        {String(item.name ?? '')} × {String(item.qty ?? 1)} ({String(item.size ?? '')})
                      </span>
                    ))}
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[0.84rem]">
                    <span className="text-body-muted">
                      شحن: {formatPrice(Number(order.shipping ?? 0))} · خصم: {formatPrice(Number(order.discount ?? 0))}
                      {order.coupon ? ` · كود: ${String(order.coupon)}` : ''}
                    </span>
                    <span className="font-title text-[1.05rem] font-extrabold text-ink-main">{formatPrice(Number(order.total ?? 0))}</span>
                  </div>
                  {order.notes ? <p className="mt-1 text-[0.78rem] text-body-muted">ملاحظات: {String(order.notes)}</p> : null}
                </article>
              );
            })}
          </div>
        )}

        {tab === 'users' && (
          <div>
            <h2 className="mb-3 font-title text-[1.15rem] font-bold text-ink-main">المستخدمون ({userRecords.length})</h2>
            <div className="card overflow-x-auto">
              <table className="w-full min-w-[34rem] text-start text-[0.84rem]">
                <thead className="bg-cream-warm/70 text-body-muted">
                  <tr>
                    <th className="px-3 py-2.5 text-start font-semibold">البريد</th>
                    <th className="px-3 py-2.5 text-start font-semibold">الاسم</th>
                    <th className="px-3 py-2.5 text-start font-semibold">تاريخ الانضمام</th>
                    <th className="px-3 py-2.5 text-start font-semibold">إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {userRecords.map((user) => (
                    <tr key={user.id} className="border-t border-ink-main/10">
                      <td className="px-3 py-2.5 font-semibold text-body-main" dir="ltr">{String(user.email ?? '')}</td>
                      <td className="px-3 py-2.5 text-body-soft">{String(user.name ?? '—')}</td>
                      <td className="px-3 py-2.5 text-body-muted">{new Date(String(user.created)).toLocaleDateString('ar-SA')}</td>
                      <td className="px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDelete({ type: 'user', id: user.id, label: String(user.email ?? '') })}
                          className="rounded-md p-1.5 text-clay-dark hover:bg-clay-mist"
                          aria-label="حذف المستخدم"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {userRecords.length === 0 && (
                    <tr><td colSpan={4} className="px-3 py-8 text-center text-body-muted">لا يوجد مستخدمون مسجّلون بعد.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-[0.76rem] text-body-muted">
              المستخدمون يُنشئون حساباتهم من صفحة التسجيل. حذف مستخدم لا يحذف طلباته.
            </p>
          </div>
        )}

        {tab === 'coupons' && (
          <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
            <div className="card h-fit p-4">
              <h2 className="font-title text-[1.05rem] font-bold text-ink-main">كود خصم جديد</h2>
              <form onSubmit={addCoupon} className="mt-3 space-y-3">
                <div>
                  <label htmlFor="c-code" className="label">الكود</label>
                  <input
                    id="c-code"
                    value={couponForm.code}
                    onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                    maxLength={24}
                    dir="ltr"
                    placeholder="WINTER20"
                    className="field text-start"
                  />
                </div>
                <div>
                  <label htmlFor="c-percent" className="label">نسبة الخصم %</label>
                  <input
                    id="c-percent"
                    type="number"
                    min={1}
                    max={90}
                    value={couponForm.percent}
                    onChange={(e) => setCouponForm({ ...couponForm, percent: e.target.value })}
                    className="field"
                  />
                </div>
                <button type="submit" className="btn btn-primary w-full">
                  <Tag size={15} /> إضافة الكود
                </button>
              </form>

              <div className="mt-4 border-t border-ink-main/10 pt-3 text-[0.78rem] leading-relaxed text-body-muted">
                <p className="font-semibold text-body-main">بطاقات الهدايا</p>
                <p className="mt-1">نص قسم الهدايا قابل للتعديل من تبويب «إعدادات المتجر» — يظهر مباشرة في صفحة الهدايا.</p>
              </div>
            </div>

            <div>
              <h2 className="mb-3 font-title text-[1.15rem] font-bold text-ink-main">الأكواد الحالية</h2>
              <div className="space-y-2">
                {(couponRecords.length ? couponRecords : coupons.map((c: Coupon) => ({ id: c.dbId ?? c.code, code: c.code, percent: c.percent, active: true }))).map((record) => (
                  <div key={String(record.id)} className="card flex items-center justify-between gap-2 p-3">
                    <div>
                      <p className="font-title text-[0.95rem] font-black tracking-wide text-ink-main" dir="ltr">{String(record.code)}</p>
                      <p className="text-[0.76rem] text-body-muted">خصم {Number(record.percent)}%</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => void toggleCoupon(record)} className={`chip ${record.active ? 'chip-gold' : 'chip-clay'}`}>
                        {record.active ? 'مفعّل' : 'موقوف'}
                      </button>
                      {record.id && String(record.id).length > 10 && (
                        <button
                          type="button"
                          onClick={() => setConfirmDelete({ type: 'coupon', id: String(record.id), label: String(record.code) })}
                          aria-label="حذف الكود"
                          className="rounded-md p-1.5 text-clay-dark hover:bg-clay-mist"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {couponRecords.length === 0 && <p className="text-[0.84rem] text-body-muted">لا توجد أكواد في قاعدة البيانات — الكود الافتراضي HAZEM10 يعمل.</p>}
              </div>
            </div>
          </div>
        )}

        {tab === 'settings' && (
          <form onSubmit={saveSettings} className="grid gap-4 lg:grid-cols-2">
            <div className="card p-4">
              <h2 className="mb-3 font-title text-[1.05rem] font-bold text-ink-main">هوية المتجر</h2>
              <div className="space-y-3">
                <div>
                  <label className="label" htmlFor="s-name">اسم المتجر</label>
                  <input id="s-name" value={settingsForm.storeName} onChange={(e) => setSettingsForm({ ...settingsForm, storeName: e.target.value })} maxLength={40} className="field" />
                </div>
                <div>
                  <label className="label" htmlFor="s-tag">السطر التعريفي</label>
                  <input id="s-tag" value={settingsForm.tagline} onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })} maxLength={40} className="field" dir="ltr" />
                </div>
                <div>
                  <label className="label" htmlFor="s-ann">شريط الإعلان العلوي</label>
                  <input id="s-ann" value={settingsForm.announcement} onChange={(e) => setSettingsForm({ ...settingsForm, announcement: e.target.value })} maxLength={120} className="field" />
                </div>
                <div>
                  <label className="label" htmlFor="s-title">عنوان الواجهة</label>
                  <input id="s-title" value={settingsForm.heroTitle} onChange={(e) => setSettingsForm({ ...settingsForm, heroTitle: e.target.value })} maxLength={80} className="field" />
                </div>
                <div>
                  <label className="label" htmlFor="s-sub">وصف الواجهة</label>
                  <textarea id="s-sub" value={settingsForm.heroSubtitle} onChange={(e) => setSettingsForm({ ...settingsForm, heroSubtitle: e.target.value })} maxLength={220} rows={3} className="field resize-none" />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="card p-4">
                <h2 className="mb-3 font-title text-[1.05rem] font-bold text-ink-main">الشحن والطلبات</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="s-fee">رسوم الشحن</label>
                    <input id="s-fee" type="number" min={0} value={settingsForm.shippingFee} onChange={(e) => setSettingsForm({ ...settingsForm, shippingFee: Number(e.target.value) })} className="field" />
                  </div>
                  <div>
                    <label className="label" htmlFor="s-free">حد الشحن المجاني</label>
                    <input id="s-free" type="number" min={0} value={settingsForm.freeShippingLimit} onChange={(e) => setSettingsForm({ ...settingsForm, freeShippingLimit: Number(e.target.value) })} className="field" />
                  </div>
                  <div>
                    <label className="label" htmlFor="s-phone">هاتف الدعم</label>
                    <input id="s-phone" value={settingsForm.supportPhone} onChange={(e) => setSettingsForm({ ...settingsForm, supportPhone: e.target.value })} maxLength={20} dir="ltr" className="field text-start" />
                  </div>
                  <div>
                    <span className="label">استقبال الطلبات</span>
                    <button
                      type="button"
                      onClick={() => setSettingsForm({ ...settingsForm, storeOpen: !settingsForm.storeOpen })}
                      className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-[0.85rem] font-semibold ${settingsForm.storeOpen ? 'border-green-700/30 bg-green-50 text-green-800' : 'border-clay-main/30 bg-clay-mist text-clay-dark'}`}
                    >
                      {settingsForm.storeOpen ? 'مفتوح' : 'متوقف مؤقتاً'}
                      <span className={`h-5 w-9 rounded-full p-0.5 transition ${settingsForm.storeOpen ? 'bg-green-600' : 'bg-clay-main'}`}>
                        <span className={`block h-4 w-4 rounded-full bg-white transition ${settingsForm.storeOpen ? 'translate-x-0' : '-translate-x-4'}`} />
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="card p-4">
                <h2 className="mb-2 font-title text-[1.05rem] font-bold text-ink-main">صفحة الهدايا</h2>
                <textarea
                  value={settingsForm.giftNote}
                  onChange={(e) => setSettingsForm({ ...settingsForm, giftNote: e.target.value })}
                  maxLength={220}
                  rows={3}
                  className="field resize-none text-[0.86rem]"
                />
              </div>

              <button type="submit" disabled={saving} className="btn btn-primary w-full !py-3">
                <Save size={16} /> {saving ? 'جارٍ الحفظ…' : 'حفظ الإعدادات'}
              </button>
            </div>
          </form>
        )}
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-ink-deep/55 p-3 backdrop-blur-sm sm:p-6">
          <form onSubmit={saveProduct} className="w-full max-w-2xl rounded-2xl bg-white p-4 shadow-lift sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-title text-[1.1rem] font-bold text-ink-main">{form.id ? 'تعديل منتج' : 'منتج جديد'}</h2>
              <button type="button" onClick={() => setFormOpen(false)} aria-label="إغلاق" className="rounded-lg p-1.5 hover:bg-cream-warm">
                <X size={20} />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="p-name">اسم المنتج *</label>
                <input id="p-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={80} className="field" required />
              </div>
              <div>
                <label className="label" htmlFor="p-brand">العلامة</label>
                <input id="p-brand" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} maxLength={40} className="field" />
              </div>
              <div>
                <label className="label" htmlFor="p-cat">القسم</label>
                <select id="p-cat" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="field">
                  {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="p-price">السعر *</label>
                <input id="p-price" type="number" min={0} step="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="field" required />
              </div>
              <div>
                <label className="label" htmlFor="p-old">السعر قبل الخصم</label>
                <input id="p-old" type="number" min={0} value={form.old_price} onChange={(e) => setForm({ ...form, old_price: e.target.value })} className="field" />
              </div>
              <div>
                <label className="label" htmlFor="p-stock">المخزون</label>
                <input id="p-stock" type="number" min={0} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="field" />
              </div>
              <div>
                <label className="label" htmlFor="p-badge">شارة (اختياري)</label>
                <input id="p-badge" value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} maxLength={24} className="field" />
              </div>
              <div>
                <label className="label" htmlFor="p-sizes">المقاسات (بفاصلة)</label>
                <input id="p-sizes" value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} className="field" />
              </div>
              <div>
                <label className="label" htmlFor="p-colors">الألوان (اسم:كود)</label>
                <input id="p-colors" value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} className="field" dir="ltr" />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="p-img">رابط الصورة (أو ارفع صورة)</label>
                <input id="p-img" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="field" dir="ltr" />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="p-file">رفع صورة من الجهاز</label>
                <input
                  id="p-file"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                  className="field file:me-3 file:rounded-lg file:border-0 file:bg-cream-warm file:px-3 file:py-1.5 file:text-[0.8rem]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="p-desc">الوصف</label>
                <textarea id="p-desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={1200} rows={3} className="field resize-none" />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="p-feat">المواصفات (كل ميزة في سطر)</label>
                <textarea id="p-feat" value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} rows={3} className="field resize-none" />
              </div>
              <div className="flex items-center gap-4 text-[0.86rem]">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={form.fast_delivery} onChange={(e) => setForm({ ...form, fast_delivery: e.target.checked })} className="accent-[#C25E3A]" />
                  توصيل سريع
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="accent-[#C25E3A]" />
                  معروض في المتجر
                </label>
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <button type="submit" disabled={saving} className="btn btn-primary flex-1">
                <Save size={16} /> {saving ? 'جارٍ الحفظ…' : 'حفظ المنتج'}
              </button>
              <button type="button" onClick={() => setFormOpen(false)} className="btn btn-outline">إلغاء</button>
            </div>
          </form>
        </div>
      )}

      {confirmDelete && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-ink-deep/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 text-center">
            <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-clay-mist text-clay-dark">
              <Trash2 size={22} />
            </span>
            <h2 className="font-title text-[1.05rem] font-bold text-ink-main">تأكيد الحذف</h2>
            <p className="mt-1 text-[0.86rem] text-body-muted">هل تريد حذف «{confirmDelete.label}»؟ لا يمكن التراجع.</p>
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => void removeRecord()} className="btn btn-primary flex-1">نعم، احذف</button>
              <button type="button" onClick={() => setConfirmDelete(null)} className="btn btn-outline flex-1">إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
