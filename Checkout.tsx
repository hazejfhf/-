import { useState, type FormEvent } from 'react';
import { BadgeCheck, Check, Wallet, Lock, MapPin, Package, Phone, ShieldCheck, Truck, User } from 'lucide-react';
import { useStore, type Order } from '../context/StoreContext';
import { useData } from '../context/DataContext';
import { formatPrice } from '../lib/format';
import { isValidAddress, isValidName, isValidPhone, normalizePhone, sanitizeMultiline, sanitizeText } from '../lib/security';

interface FormState {
  name: string;
  phone: string;
  city: string;
  address: string;
  notes: string;
}

const CITIES = ['الرياض', 'جدة', 'الدمام', 'مكة المكرمة', 'المدينة المنورة', 'الخبر', 'أبها', 'تبوك', 'بريدة', 'الكويت', 'المنامة', 'الدوحة'];

export function Checkout() {
  const { cart, subtotal, shipping, discount, total, coupon, placeOrder } = useStore();
  const { settings, products } = useData();
  const [form, setForm] = useState<FormState>({ name: '', phone: '', city: 'الرياض', address: '', notes: '' });
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<Order | null>(null);

  const update = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!isValidName(form.name)) next.name = 'أدخل الاسم الكامل (3 أحرف على الأقل)';
    if (!isValidPhone(form.phone)) next.phone = 'أدخل رقم جوال صحيح (8 إلى 15 رقماً)';
    if (!form.city) next.city = 'اختر المدينة';
    if (!isValidAddress(form.address)) next.address = 'أدخل العنوان بالتفصيل (الحي، الشارع، رقم المبنى)';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    if (!validate()) return;
    setSubmitting(true);
    try {
      const order = await placeOrder({
        name: sanitizeText(form.name, 60),
        phone: normalizePhone(form.phone),
        city: sanitizeText(form.city, 40),
        address: sanitizeMultiline(form.address, 200),
        notes: sanitizeMultiline(form.notes, 300),
      });
      setDone(order);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="container-fluid py-10">
        <div className="card mx-auto max-w-2xl p-6 text-center sm:p-9">
          <span className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-green-100 text-green-700">
            <Check size={30} />
          </span>
          <h1 className="fs-heading font-black text-ink-main">تم استلام طلبك بنجاح</h1>
          <p className="mt-2 text-[0.92rem] text-body-soft">
            شكراً لك! سنتواصل معك على {done.customer.phone} لتأكيد موعد التوصيل.
          </p>
          <div className="mt-5 rounded-xl border border-ink-main/10 bg-cream-warm/50 p-4 text-start">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-main/10 pb-3">
              <span className="text-[0.85rem] text-body-muted">رقم الطلب</span>
              <span className="font-title text-[1.05rem] font-black text-ink-main">{done.id}</span>
            </div>
            <div className="mt-3 space-y-2 text-[0.86rem]">
              {done.items.map((item) => (
                <div key={`${item.productKey}-${item.size}-${item.color}`} className="flex justify-between gap-3">
                  <span className="text-body-soft">{item.name} × {item.qty} <span className="text-body-muted">({item.size})</span></span>
                  <span className="shrink-0 font-semibold">{formatPrice(item.price * item.qty)}</span>
                </div>
              ))}
              <div className="flex justify-between border-t border-ink-main/10 pt-2.5 font-bold">
                <span>الإجمالي (دفع عند الاستلام)</span>
                <span>{formatPrice(done.total)}</span>
              </div>
            </div>
          </div>
          <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
            <a href="#/orders" className="btn btn-primary">تتبّع طلباتي</a>
            <a href="#/shop" className="btn btn-outline">متابعة التسوّق</a>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="container-fluid py-16 text-center">
        <h1 className="fs-heading font-black text-ink-main">لا يوجد شيء لإتمام شرائه</h1>
        <p className="mt-2 text-body-muted">أضف قطعة إلى السلة أولاً.</p>
        <a href="#/shop" className="btn btn-primary mt-5">تصفّح المنتجات</a>
      </div>
    );
  }

  const fieldClass = (field: keyof FormState) => `field ${errors[field] ? 'field-error' : ''}`;

  return (
    <div className="container-fluid py-6">
      <h1 className="fs-heading font-black text-ink-main">إتمام الشراء</h1>
      <p className="mt-1 text-[0.85rem] text-body-muted">خطوة واحدة فقط — ندفع عند الاستلام، بدون بطاقات ولا بيانات بنكية.</p>

      <form onSubmit={submit} noValidate className="mt-5 grid gap-5 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-4">
          <section className="card p-4 sm:p-5">
            <h2 className="mb-3 flex items-center gap-2 font-title text-[1.05rem] font-bold text-ink-main">
              <User size={17} className="text-clay-main" /> بيانات المستلم
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="label">الاسم الكامل *</label>
                <input
                  id="name"
                  value={form.name}
                  onChange={(e) => update('name', e.target.value)}
                  maxLength={60}
                  autoComplete="name"
                  className={fieldClass('name')}
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && <p className="mt-1 text-[0.75rem] text-red-600">{errors.name}</p>}
              </div>
              <div>
                <label htmlFor="phone" className="label">رقم الجوال *</label>
                <div className="relative">
                  <Phone size={15} className="absolute top-1/2 start-3 -translate-y-1/2 text-body-muted" />
                  <input
                    id="phone"
                    value={form.phone}
                    onChange={(e) => update('phone', normalizePhone(e.target.value))}
                    maxLength={16}
                    inputMode="tel"
                    dir="ltr"
                    autoComplete="tel"
                    placeholder="05xxxxxxxx"
                    className={`${fieldClass('phone')} ps-9 text-start`}
                    aria-invalid={Boolean(errors.phone)}
                  />
                </div>
                {errors.phone && <p className="mt-1 text-[0.75rem] text-red-600">{errors.phone}</p>}
              </div>
            </div>
          </section>

          <section className="card p-4 sm:p-5">
            <h2 className="mb-3 flex items-center gap-2 font-title text-[1.05rem] font-bold text-ink-main">
              <MapPin size={17} className="text-clay-main" /> عنوان التوصيل
            </h2>
            <div className="grid gap-3">
              <div>
                <label htmlFor="city" className="label">المدينة *</label>
                <select id="city" value={form.city} onChange={(e) => update('city', e.target.value)} className={fieldClass('city')}>
                  {CITIES.map((city) => <option key={city} value={city}>{city}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="address" className="label">العنوان بالتفصيل *</label>
                <textarea
                  id="address"
                  value={form.address}
                  onChange={(e) => update('address', e.target.value)}
                  maxLength={200}
                  rows={3}
                  placeholder="الحي، الشارع، رقم المبنى، أقرب معلم"
                  className={`${fieldClass('address')} resize-none`}
                  aria-invalid={Boolean(errors.address)}
                />
                {errors.address && <p className="mt-1 text-[0.75rem] text-red-600">{errors.address}</p>}
              </div>
              <div>
                <label htmlFor="notes" className="label">ملاحظات (اختياري)</label>
                <textarea
                  id="notes"
                  value={form.notes}
                  onChange={(e) => update('notes', e.target.value)}
                  maxLength={300}
                  rows={2}
                  placeholder="وقت التوصيل المناسب، تعليمات التغليف…"
                  className="field resize-none"
                />
              </div>
            </div>
          </section>

          <section className="card p-4 sm:p-5">
            <h2 className="mb-3 flex items-center gap-2 font-title text-[1.05rem] font-bold text-ink-main">
              <Wallet size={17} className="text-clay-main" /> طريقة الدفع
            </h2>
            <div className="flex items-start gap-3 rounded-xl border-2 border-clay-main bg-clay-mist/40 p-3">
              <span className="mt-0.5 grid h-5 w-5 place-items-center rounded-full border-2 border-clay-main">
                <span className="h-2.5 w-2.5 rounded-full bg-clay-main" />
              </span>
              <div>
                <p className="font-semibold text-ink-main">الدفع عند الاستلام</p>
                <p className="mt-0.5 text-[0.8rem] text-body-soft">افحص طلبك ثم ادفع نقداً أو بالبطاقة لمندوب التوصيل.</p>
              </div>
            </div>
            <p className="mt-3 flex items-start gap-2 text-[0.76rem] text-body-muted">
              <Lock size={13} className="mt-0.5 shrink-0" />
              لا نطلب أي بيانات بطاقة على الموقع، ولا نحفظ أي معلومات دفع. الطلب يُسجَّل برقم عشوائي غير قابل للتخمين.
            </p>
          </section>
        </div>

        <aside className="h-fit space-y-3 lg:sticky lg:top-[9rem]">
          <div className="card p-4">
            <h2 className="font-title text-[1.05rem] font-bold text-ink-main">طلبك</h2>
            <div className="mt-3 max-h-56 space-y-2.5 overflow-y-auto pe-1">
              {cart.map((item) => {
                const product = products.find((p) => p.key === item.productKey);
                if (!product) return null;
                return (
                  <div key={item.key} className="flex gap-2.5">
                    <img src={product.image} alt={product.name} className="h-12 w-12 rounded-md object-cover" />
                    <div className="min-w-0 flex-1 text-[0.8rem]">
                      <p className="line-clamp-1 font-semibold text-body-main">{product.name}</p>
                      <p className="text-body-muted">{item.size} · ×{item.qty}</p>
                    </div>
                    <span className="shrink-0 text-[0.8rem] font-semibold">{formatPrice(product.price * item.qty)}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 space-y-1.5 border-t border-ink-main/10 pt-3 text-[0.85rem]">
              <div className="flex justify-between"><span className="text-body-muted">المجموع الفرعي</span><span>{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-body-muted">الشحن</span><span>{shipping === 0 ? 'مجاني' : formatPrice(shipping)}</span></div>
              {discount > 0 && <div className="flex justify-between text-green-700"><span>خصم {coupon}</span><span>- {formatPrice(discount)}</span></div>}
              <div className="flex justify-between border-t border-ink-main/10 pt-2 text-[1rem] font-bold">
                <span>الإجمالي</span><span>{formatPrice(total)}</span>
              </div>
            </div>
            <button type="submit" disabled={submitting || !settings.storeOpen} className="btn btn-primary mt-4 w-full !py-3">
              {submitting ? 'جارٍ تأكيد الطلب…' : 'تأكيد الطلب'}
            </button>
            <div className="mt-3 space-y-1.5 text-[0.74rem] text-body-muted">
              <p className="flex items-center gap-1.5"><ShieldCheck size={13} className="text-green-700" /> اتصال مشفّر وحماية للمدخلات</p>
              <p className="flex items-center gap-1.5"><Truck size={13} className="text-green-700" /> توصيل خلال 2–4 أيام عمل</p>
              <p className="flex items-center gap-1.5"><Package size={13} className="text-green-700" /> إرجاع مجاني خلال 14 يوماً</p>
            </div>
          </div>
          <p className="flex items-center justify-center gap-1.5 text-[0.74rem] text-body-muted">
            <BadgeCheck size={13} /> أكثر من 12,000 عميل يثقون بحازم
          </p>
        </aside>
      </form>
    </div>
  );
}
