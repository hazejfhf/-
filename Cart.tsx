import { useState } from 'react';
import { ArrowLeft, BadgeCheck, Minus, Plus, ShieldCheck, ShoppingBag, Tag, Trash2, Truck, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useData } from '../context/DataContext';
import { formatPrice } from '../lib/format';
import { navigate } from '../lib/router';

export function Cart() {
  const { cart, updateQty, removeItem, subtotal, shipping, discount, total, coupon, applyCoupon, removeCoupon, notify } = useStore();
  const { products, settings } = useData();
  const [code, setCode] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const lines = cart
    .map((item) => ({ item, product: products.find((p) => p.key === item.productKey) }))
    .filter((line): line is { item: typeof cart[number]; product: NonNullable<(typeof products)[number]> } => Boolean(line.product));

  const apply = () => {
    const result = applyCoupon(code);
    setCouponMsg({ ok: result.ok, text: result.message });
    if (result.ok) {
      setCode('');
      notify(result.message);
    }
  };

  if (lines.length === 0) {
    return (
      <div className="container-fluid py-16">
        <div className="card mx-auto max-w-lg px-6 py-14 text-center">
          <span className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-cream-warm text-body-muted">
            <ShoppingBag size={28} />
          </span>
          <h1 className="fs-heading font-black text-ink-main">سلتك فارغة</h1>
          <p className="mx-auto mt-2 max-w-sm text-[0.9rem] text-body-muted">
            لم تضف أي قطعة بعد. تصفّح التشكيلة واختر ما يناسبك — الشحن مجاني للطلبات فوق {formatPrice(settings.freeShippingLimit)}.
          </p>
          <a href="#/shop" className="btn btn-primary mt-6">ابدأ التسوّق</a>
        </div>
      </div>
    );
  }

  const remainingForFree = Math.max(0, settings.freeShippingLimit - subtotal);

  return (
    <div className="container-fluid py-6">
      <h1 className="fs-heading font-black text-ink-main">سلة التسوق</h1>
      <p className="mt-1 text-[0.85rem] text-body-muted">{cart.reduce((s, i) => s + i.qty, 0)} قطعة في السلة</p>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-3">
          {remainingForFree > 0 ? (
            <div className="flex items-center gap-2 rounded-xl border border-gold-main/30 bg-gold-mist px-3.5 py-2.5 text-[0.84rem] text-gold-dark">
              <Truck size={16} /> أضف بقيمة {formatPrice(remainingForFree)} للحصول على شحن مجاني
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-xl border border-green-700/25 bg-green-50 px-3.5 py-2.5 text-[0.84rem] text-green-800">
              <BadgeCheck size={16} /> مبروك! طلبك مؤهل للشحن المجاني
            </div>
          )}

          {lines.map(({ item, product }) => (
            <article key={item.key} className="card flex gap-3 p-3 sm:p-4">
              <a href={`#/product/${product.key}`} className="shrink-0">
                <img src={product.image} alt={product.name} className="h-24 w-24 rounded-lg object-cover sm:h-28 sm:w-28" />
              </a>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex items-start justify-between gap-2">
                  <a href={`#/product/${product.key}`} className="line-clamp-2 font-title text-[0.98rem] font-bold text-ink-main hover:text-clay-dark">
                    {product.name}
                  </a>
                  <button
                    type="button"
                    onClick={() => removeItem(item.key)}
                    aria-label={`حذف ${product.name}`}
                    className="shrink-0 rounded-md p-1.5 text-body-muted transition hover:bg-clay-mist hover:text-clay-dark"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <p className="text-[0.78rem] text-body-muted">
                  المقاس: {item.size} · اللون: {item.color}
                </p>
                <p className="text-[0.76rem] text-green-700">
                  {product.stock > 0 ? 'متوفر للشحن الفوري' : 'غير متوفر — سيتم التواصل معك'}
                </p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center rounded-lg border border-ink-main/15">
                    <button type="button" onClick={() => updateQty(item.key, item.qty - 1)} aria-label="تقليل الكمية" className="grid h-8 w-8 place-items-center text-body-soft hover:bg-cream-warm">
                      <Minus size={14} />
                    </button>
                    <span className="w-8 text-center text-[0.85rem] font-semibold tabular-nums">{item.qty}</span>
                    <button type="button" onClick={() => updateQty(item.key, item.qty + 1)} aria-label="زيادة الكمية" className="grid h-8 w-8 place-items-center text-body-soft hover:bg-cream-warm">
                      <Plus size={14} />
                    </button>
                  </div>
                  <span className="font-title text-[1.05rem] font-extrabold text-ink-main">
                    {formatPrice(product.price * item.qty)}
                  </span>
                </div>
              </div>
            </article>
          ))}

          <a href="#/shop" className="inline-flex items-center gap-1.5 text-[0.85rem] font-semibold text-clay-dark">
            <ArrowLeft size={15} /> متابعة التسوّق
          </a>
        </div>

        <aside className="h-fit space-y-3 lg:sticky lg:top-[9rem]">
          <div className="card p-4">
            <h2 className="font-title text-[1.05rem] font-bold text-ink-main">ملخّص الطلب</h2>
            <div className="mt-3 space-y-2 text-[0.88rem]">
              <div className="flex justify-between"><span className="text-body-muted">المجموع الفرعي</span><span className="font-semibold">{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-body-muted">الشحن</span><span className="font-semibold">{shipping === 0 ? 'مجاني' : formatPrice(shipping)}</span></div>
              {discount > 0 && (
                <div className="flex justify-between text-green-700"><span>خصم</span><span className="font-semibold">- {formatPrice(discount)}</span></div>
              )}
              <div className="flex justify-between border-t border-ink-main/10 pt-2.5 text-[1rem]">
                <span className="font-bold">الإجمالي</span>
                <span className="font-title text-[1.2rem] font-black text-ink-main">{formatPrice(total)}</span>
              </div>
            </div>

            {coupon ? (
              <div className="mt-3 flex items-center justify-between rounded-lg bg-green-50 px-3 py-2 text-[0.82rem] text-green-800">
                <span className="flex items-center gap-1.5"><Tag size={13} /> الكود {coupon} مطبّق</span>
                <button type="button" onClick={removeCoupon} aria-label="إزالة كود الخصم" className="rounded p-0.5 hover:bg-green-100">
                  <X size={14} />
                </button>
              </div>
            ) : (
              <div className="mt-3">
                <label htmlFor="coupon" className="label">كود الخصم</label>
                <div className="flex gap-2">
                  <input
                    id="coupon"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    maxLength={24}
                    placeholder="HAZEM10"
                    className="field flex-1 !py-2"
                  />
                  <button type="button" onClick={apply} className="btn btn-dark !px-3.5 !py-2 !text-[0.84rem]">تطبيق</button>
                </div>
                {couponMsg && (
                  <p className={`mt-1.5 text-[0.78rem] ${couponMsg.ok ? 'text-green-700' : 'text-red-600'}`}>{couponMsg.text}</p>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              disabled={!settings.storeOpen}
              className="btn btn-primary mt-4 w-full !py-3"
            >
              إتمام الشراء
            </button>
            {!settings.storeOpen && (
              <p className="mt-2 text-center text-[0.78rem] text-clay-dark">الطلبات متوقفة مؤقتاً، جرّب لاحقاً.</p>
            )}
            <div className="mt-3 space-y-1.5 text-[0.75rem] text-body-muted">
              <p className="flex items-center gap-1.5"><ShieldCheck size={13} className="text-green-700" /> بياناتك محمية ولا نحفظ معلومات الدفع</p>
              <p className="flex items-center gap-1.5"><Truck size={13} className="text-green-700" /> توصيل خلال 2–4 أيام عمل</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
