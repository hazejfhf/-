import { useMemo, useState } from 'react';
import {
  BadgeCheck,
  ChevronLeft,
  Check,
  Heart,
  Minus,
  Package,
  Plus,
  RefreshCcw,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useStore } from '../context/StoreContext';
import { navigate, useRoute } from '../lib/router';
import { discountPercent, formatNumber, formatPrice, pluralReviews } from '../lib/format';
import { Rating } from '../components/Rating';
import { ProductCard } from '../components/ProductCard';
import { REVIEWS } from '../data/products';

export function ProductDetail() {
  const route = useRoute();
  const key = route.segments[1] ?? '';
  const { products, settings } = useData();
  const { addToCart, wishlist, toggleWishlist } = useStore();

  const product = products.find((p) => p.key === key || String(p.id) === key);

  const [size, setSize] = useState<string>(product?.sizes[0] ?? '');
  const [color, setColor] = useState<string>(product?.colors[0]?.name ?? '');
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<'desc' | 'specs' | 'reviews'>('desc');
  const [activeImage, setActiveImage] = useState(0);

  const related = useMemo(
    () => products.filter((p) => p.category === product?.category && p.key !== product?.key).slice(0, 4),
    [products, product]
  );

  if (!product) {
    return (
      <div className="container-fluid py-20 text-center">
        <h1 className="fs-heading font-black text-ink-main">المنتج غير موجود</h1>
        <p className="mt-2 text-body-muted">ربما تم حذفه أو تغيّر رابطه.</p>
        <a href="#/shop" className="btn btn-primary mt-5">العودة إلى المتجر</a>
      </div>
    );
  }

  const off = discountPercent(product.price, product.oldPrice);
  const liked = wishlist.includes(product.key);
  const gallery = [product.image, ...related.slice(0, 3).map((p) => p.image)].slice(0, 4);
  const deliveryDate = new Date(Date.now() + (product.fastDelivery ? 2 : 4) * 86400000);
  const deliveryText = deliveryDate.toLocaleDateString('ar-SA', { weekday: 'long', day: 'numeric', month: 'long' });

  const add = () => {
    addToCart(product, size, color, qty);
  };

  const buyNow = () => {
    addToCart(product, size, color, qty);
    navigate('/cart');
  };

  return (
    <>
      <div className="container-fluid py-5">
        <nav aria-label="مسار التنقل" className="mb-4 text-[0.78rem] text-body-muted">
          <a href="#/" className="hover:text-clay-dark">الرئيسية</a>
          <span className="mx-1.5">/</span>
          <a href={`#/shop?cat=${product.category}`} className="hover:text-clay-dark">{product.brand}</a>
          <span className="mx-1.5">/</span>
          <span className="font-semibold text-body-main">{product.name}</span>
        </nav>

        <div className="grid gap-6 lg:grid-cols-[1fr_1.05fr] lg:gap-10">
          <div>
            <div className="overflow-hidden rounded-2xl border border-ink-main/10 bg-cream-warm">
              <img
                src={gallery[activeImage] ?? product.image}
                alt={product.name}
                className="aspect-square w-full object-cover"
              />
            </div>
            <div className="mt-3 flex gap-2">
              {gallery.map((src, index) => (
                <button
                  key={`${src}-${index}`}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`صورة ${index + 1}`}
                  className={`overflow-hidden rounded-lg border-2 transition ${activeImage === index ? 'border-clay-main' : 'border-transparent opacity-75 hover:opacity-100'}`}
                >
                  <img src={src} alt="" className="h-16 w-16 object-cover sm:h-20 sm:w-20" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip chip-gold">{product.brand}</span>
              {product.badge && <span className="chip chip-clay">{product.badge}</span>}
              {off > 0 && <span className="chip chip-clay">وفّر {off}%</span>}
            </div>

            <h1 className="mt-3 fs-heading font-black text-ink-main">{product.name}</h1>

            <div className="mt-2 flex flex-wrap items-center gap-3">
              <Rating value={product.rating} size={16} />
              <span className="text-[0.82rem] text-body-muted">
                {pluralReviews(product.reviews)} · تم بيع {formatNumber(product.sold)} قطعة
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-end gap-3 border-y border-ink-main/10 py-4">
              <span className="font-title text-[2rem] font-black text-ink-main">{formatPrice(product.price)}</span>
              {product.oldPrice && (
                <>
                  <span className="text-[0.95rem] text-body-muted line-through">{formatPrice(product.oldPrice)}</span>
                  <span className="rounded-md bg-clay-mist px-2 py-0.5 text-[0.78rem] font-bold text-clay-dark">
                    توفير {formatPrice(product.oldPrice - product.price)}
                  </span>
                </>
              )}
              <span className="ms-auto text-[0.8rem] text-body-muted">السعر شامل ضريبة القيمة المضافة</span>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[0.88rem] font-semibold text-body-main">اللون: <span className="font-normal text-body-muted">{color}</span></span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setColor(c.name)}
                      aria-pressed={color === c.name}
                      className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[0.82rem] transition ${color === c.name ? 'border-ink-main bg-ink-main/5 font-semibold' : 'border-ink-main/15 hover:border-ink-main/40'}`}
                    >
                      <span className="h-4 w-4 rounded-full border border-ink-main/20" style={{ background: c.hex }} />
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[0.88rem] font-semibold text-body-main">المقاس: <span className="font-normal text-body-muted">{size}</span></span>
                  <a href="#/help" className="flex items-center gap-1 text-[0.78rem] text-clay-dark">
                    <Ruler size={13} /> دليل المقاسات
                  </a>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      aria-pressed={size === s}
                      className={`min-w-[3rem] rounded-lg border px-3 py-2 text-[0.85rem] transition ${size === s ? 'border-ink-main bg-ink-main text-cream-warm' : 'border-ink-main/15 text-body-soft hover:border-ink-main/40'}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center rounded-lg border border-ink-main/15">
                  <button type="button" onClick={() => setQty((v) => Math.max(1, v - 1))} aria-label="تقليل الكمية" className="grid h-10 w-10 place-items-center text-body-soft hover:bg-cream-warm">
                    <Minus size={15} />
                  </button>
                  <span className="w-10 text-center font-semibold tabular-nums">{qty}</span>
                  <button type="button" onClick={() => setQty((v) => Math.min(10, v + 1))} aria-label="زيادة الكمية" className="grid h-10 w-10 place-items-center text-body-soft hover:bg-cream-warm">
                    <Plus size={15} />
                  </button>
                </div>
                <span className={`text-[0.8rem] ${product.stock > 10 ? 'text-green-700' : 'text-clay-dark'}`}>
                  {product.stock > 0 ? `متوفر — ${product.stock} قطعة في المخزون` : 'غير متوفر حالياً'}
                </span>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <button type="button" onClick={add} disabled={product.stock === 0} className="btn btn-primary flex-1 !py-3">
                  <ShoppingBag size={17} /> أضف إلى السلة
                </button>
                <button type="button" onClick={buyNow} disabled={product.stock === 0} className="btn btn-dark flex-1 !py-3">
                  اشترِ الآن
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.key)}
                  aria-label="إضافة إلى المفضلة"
                  className="btn btn-outline !px-3.5"
                >
                  <Heart size={18} className={liked ? 'text-clay-main' : ''} fill={liked ? '#C25E3A' : 'none'} />
                </button>
              </div>

              {!settings.storeOpen && (
                <p className="rounded-lg bg-clay-mist px-3 py-2 text-[0.82rem] text-clay-dark">
                  المتجر في وضع إيقاف الطلبات مؤقتاً. يمكنك التصفح، وسنعيد استقبال الطلبات قريباً.
                </p>
              )}

              <div className="grid gap-2 rounded-xl border border-ink-main/10 bg-cream-warm/50 p-3 text-[0.82rem] text-body-soft sm:grid-cols-2">
                <span className="flex items-center gap-2"><Truck size={15} className="text-clay-main" /> يصل بحلول {deliveryText}</span>
                <span className="flex items-center gap-2"><RefreshCcw size={15} className="text-clay-main" /> إرجاع مجاني خلال 14 يوم</span>
                <span className="flex items-center gap-2"><ShieldCheck size={15} className="text-clay-main" /> دفع آمن عند الاستلام</span>
                <span className="flex items-center gap-2"><Package size={15} className="text-clay-main" /> تغليف هدية متاح</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10">
          <div className="flex gap-2 border-b border-ink-main/10">
            {[
              { id: 'desc' as const, label: 'الوصف' },
              { id: 'specs' as const, label: 'المواصفات' },
              { id: 'reviews' as const, label: `التقييمات (${product.reviews})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`-mb-px border-b-2 px-4 py-2.5 text-[0.88rem] font-semibold transition ${tab === t.id ? 'border-clay-main text-clay-dark' : 'border-transparent text-body-muted hover:text-body-main'}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="py-5 text-[0.92rem] leading-relaxed text-body-soft">
            {tab === 'desc' && (
              <div className="max-w-3xl space-y-3">
                <p>{product.description}</p>
                <ul className="space-y-1.5">
                  {product.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check size={15} className="mt-1 shrink-0 text-clay-main" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {tab === 'specs' && (
              <div className="max-w-2xl overflow-hidden rounded-xl border border-ink-main/10">
                {[
                  ['العلامة التجارية', product.brand],
                  ['القسم', product.category],
                  ['المقاسات المتاحة', product.sizes.join(' · ')],
                  ['الألوان', product.colors.map((c) => c.name).join(' · ')],
                  ['المخزون', `${product.stock} قطعة`],
                  ['التوصيل', product.fastDelivery ? 'سريع — خلال 48 ساعة' : 'عادي — خلال 3 أيام عمل'],
                ].map(([label, value], index) => (
                  <div key={label} className={`grid grid-cols-[9rem_1fr] gap-3 px-4 py-2.5 text-[0.86rem] ${index % 2 === 0 ? 'bg-cream-warm/40' : 'bg-white'}`}>
                    <span className="font-semibold text-body-main">{label}</span>
                    <span className="text-body-soft">{value}</span>
                  </div>
                ))}
              </div>
            )}

            {tab === 'reviews' && (
              <div className="grid gap-5 lg:grid-cols-[16rem_1fr]">
                <div className="card h-fit p-4">
                  <div className="font-title text-[2.4rem] font-black leading-none text-ink-main">{product.rating.toFixed(1)}</div>
                  <div className="mt-1"><Rating value={product.rating} showValue={false} /></div>
                  <p className="mt-1 text-[0.8rem] text-body-muted">{pluralReviews(product.reviews)}</p>
                  <div className="mt-3 space-y-1.5">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const pct = star === 5 ? 68 : star === 4 ? 22 : star === 3 ? 7 : star === 2 ? 2 : 1;
                      return (
                        <div key={star} className="flex items-center gap-2 text-[0.75rem] text-body-muted">
                          <span className="w-8">{star} <Star size={10} className="inline text-gold-main" fill="#B8894A" /></span>
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-cream-sand">
                            <div className="h-full rounded-full bg-gold-main" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="w-7 text-end">{pct}%</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="space-y-3">
                  {REVIEWS.map((review) => (
                    <article key={review.name} className="card p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-body-main">{review.name} — {review.city}</span>
                        <Rating value={review.rating} showValue={false} size={13} />
                      </div>
                      <h4 className="mt-1 font-title text-[0.95rem] font-bold text-ink-main">{review.title}</h4>
                      <p className="mt-1 text-[0.86rem] text-body-soft">{review.body}</p>
                      {review.verified && (
                        <span className="mt-2 inline-flex items-center gap-1 text-[0.74rem] text-green-700">
                          <BadgeCheck size={12} /> شراء موثّق
                        </span>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="fs-subheading font-black text-ink-main">قد يعجبك أيضاً</h2>
              <a href={`#/shop?cat=${product.category}`} className="flex items-center gap-1 text-[0.84rem] font-semibold text-clay-dark">
                المزيد <ChevronLeft size={14} />
              </a>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {related.map((p) => <ProductCard key={p.key} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
