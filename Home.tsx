import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  ChevronLeft,
  Clock,
  Flame,
  Gift,
  Mail,
  Percent,
  Ruler,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Truck,
} from 'lucide-react';
import { CATEGORIES, REVIEWS, type CategoryId } from '../data/products';
import { discountPercent, formatNumber, formatPrice } from '../lib/format';
import { ProductCard } from '../components/ProductCard';
import { Rating } from '../components/Rating';
import { Section } from '../components/layout/Section';
import { isValidEmail, sanitizeText } from '../lib/security';
import { useData } from '../context/DataContext';
import { useStore } from '../context/StoreContext';

function useCountdown() {
  const [left, setLeft] = useState({ h: 0, m: 0, s: 0 });
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const diff = Math.max(0, end.getTime() - now.getTime());
      setLeft({
        h: Math.floor(diff / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return left;
}

function DealCountdown() {
  const { h, m, s } = useCountdown();
  const box = (value: number, label: string) => (
    <div className="text-center">
      <div className="min-w-[2.6rem] rounded-lg bg-white/12 px-2 py-1 font-title text-[1.15rem] font-extrabold text-white tabular-nums">
        {String(value).padStart(2, '0')}
      </div>
      <div className="mt-1 text-[0.62rem] text-cream-warm/70">{label}</div>
    </div>
  );
  return (
    <div className="flex items-center gap-2" dir="ltr">
      {box(h, 'ساعة')}
      <span className="pb-4 text-white/60">:</span>
      {box(m, 'دقيقة')}
      <span className="pb-4 text-white/60">:</span>
      {box(s, 'ثانية')}
    </div>
  );
}

const TABS: { id: CategoryId | 'all'; label: string }[] = [
  { id: 'all', label: 'الأكثر مبيعاً' },
  { id: 'women', label: 'نسائي' },
  { id: 'men', label: 'رجالي' },
  { id: 'shoes', label: 'أحذية' },
  { id: 'bags', label: 'حقائب' },
];

export function Home() {
  const { products, settings } = useData();
  const { notify } = useStore();
  const [tab, setTab] = useState<CategoryId | 'all'>('all');
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [emailError, setEmailError] = useState('');

  const deals = useMemo(() => products.filter((p) => p.oldPrice).slice(0, 6), [products]);
  const bestSellers = useMemo(() => {
    const list = tab === 'all' ? products : products.filter((p) => p.category === tab);
    return [...list].sort((a, b) => b.sold - a.sold).slice(0, 8);
  }, [products, tab]);

  const submitNewsletter = (event: FormEvent) => {
    event.preventDefault();
    const clean = sanitizeText(email, 80);
    if (!clean || !isValidEmail(clean)) {
      setEmailError('أدخل بريداً إلكترونياً صحيحاً');
      return;
    }
    setEmailError('');
    setSubscribed(true);
    setEmail('');
    notify('تم تسجيل بريدك في النشرة البريدية');
  };

  const heroParts = settings.heroTitle.split('،');

  return (
    <>
      <section className="relative overflow-hidden bg-[linear-gradient(135deg,#FBF7F0_0%,#F4ECE1_55%,#EADDCB_100%)]">
        <div className="pointer-events-none absolute -top-24 -start-24 h-72 w-72 rounded-full bg-clay-main/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 end-1/3 h-64 w-64 rounded-full bg-gold-main/10 blur-3xl" />
        <div className="container-fluid grid items-center gap-8 py-8 md:py-12 lg:grid-cols-[1.02fr_1fr] lg:gap-12">
          <div className="animate-fade-up">
            <span className="chip chip-gold">
              <Sparkles size={13} /> تشكيلة شتاء 2026
            </span>
            <h1 className="mt-4 fs-hero font-black text-ink-main">
              {heroParts[0]}،
              <br />
              <span className="text-clay-main">{heroParts[1]?.trim() ?? 'بلا مبالغة'}</span>
            </h1>
            <p className="mt-4 max-w-lg text-[1rem] leading-relaxed text-body-soft">{settings.heroSubtitle}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a href="#/shop" className="btn btn-primary !px-6 !py-3">
                تسوّق التشكيلة <ArrowLeft size={17} />
              </a>
              <a href="#/shop?deal=1" className="btn btn-outline !px-5 !py-3">
                <Percent size={16} /> عروض تصل 40%
              </a>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-[0.82rem] text-body-soft">
              <span className="flex items-center gap-1.5"><Truck size={15} className="text-clay-main" /> شحن مجاني فوق {formatPrice(settings.freeShippingLimit)}</span>
              <span className="flex items-center gap-1.5"><ShieldCheck size={15} className="text-clay-main" /> دفع عند الاستلام</span>
              <span className="flex items-center gap-1.5"><BadgeCheck size={15} className="text-clay-main" /> إرجاع خلال 14 يوماً</span>
            </div>
            <div className="mt-7 grid max-w-md grid-cols-3 gap-3">
              {[
                { value: '+12 ألف', label: 'عميل سعيد' },
                { value: '4.8/5', label: 'تقييم المتجر' },
                { value: '48 ساعة', label: 'توصيل سريع' },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl border border-ink-main/10 bg-white/60 px-3 py-2.5 backdrop-blur">
                  <div className="font-title text-[1.05rem] font-extrabold text-ink-main">{stat.value}</div>
                  <div className="text-[0.72rem] text-body-muted">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-[1.6rem] border border-white/70 shadow-lift">
              <img
                src="/generated/hero.jpg"
                alt="تشكيلة حازم الجديدة — معطف كتاني وبليزر كحلي"
                className="aspect-[4/3] h-full w-full object-cover"
              />
            </div>
            <div className="absolute bottom-4 start-4 rounded-xl bg-white/95 px-3.5 py-2.5 shadow-lift backdrop-blur">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-clay-mist text-clay-dark">
                  <Tag size={15} />
                </span>
                <div className="leading-tight">
                  <div className="text-[0.78rem] font-bold text-ink-main">خصم يصل إلى 40%</div>
                  <div className="text-[0.68rem] text-body-muted">على قطع مختارة</div>
                </div>
              </div>
            </div>
            <div className="absolute top-4 end-4 hidden rounded-xl bg-ink-main/90 px-3 py-2 text-cream-warm shadow-lift backdrop-blur sm:block">
              <div className="flex items-center gap-1 text-gold-light">
                {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={12} fill="#D9BC85" strokeWidth={0} />)}
              </div>
              <div className="mt-0.5 text-[0.68rem]">تقييم 4.9 من 1,200 عميل</div>
            </div>
          </div>
        </div>
      </section>

      <Section className="!py-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Flame, title: 'عروض اليوم', text: 'خصومات تتجدد كل 24 ساعة', href: '#/shop?deal=1', tone: 'bg-clay-mist text-clay-dark' },
            { icon: Sparkles, title: 'وصل حديثاً', text: 'أحدث القطع لهذا الموسم', href: '#/shop', tone: 'bg-gold-mist text-gold-dark' },
            { icon: Ruler, title: 'دليل المقاسات', text: 'اعرف مقاسك في دقيقة', href: '#/help', tone: 'bg-cream-warm text-body-soft' },
            { icon: Gift, title: 'بطاقات هدايا', text: 'هدية أنيقة لكل مناسبة', href: '#/gifts', tone: 'bg-ink-main/10 text-ink-main' },
          ].map(({ icon: Icon, title, text, href, tone }) => (
            <a key={title} href={href} className="card card-hover flex items-start gap-3 p-4">
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${tone}`}>
                <Icon size={20} />
              </span>
              <span>
                <span className="block font-title text-[1rem] font-bold text-ink-main">{title}</span>
                <span className="mt-0.5 block text-[0.78rem] text-body-muted">{text}</span>
                <span className="mt-1.5 inline-flex items-center gap-1 text-[0.76rem] font-semibold text-clay-dark">
                  اكتشف <ChevronLeft size={13} />
                </span>
              </span>
            </a>
          ))}
        </div>
      </Section>

      <Section className="bg-ink-main">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="chip chip-ink"><Flame size={13} /> لفترة محدودة</span>
            <h2 className="mt-2 fs-display font-black text-cream-warm">عروض اليوم</h2>
            <p className="mt-1 text-[0.88rem] text-cream-warm/70">أفضل الأسعار على قطع مختارة — الكمية محدودة.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:block"><DealCountdown /></div>
            <a href="#/shop?deal=1" className="btn bg-white/10 !text-cream-warm hover:bg-white/20">
              كل العروض <ChevronLeft size={15} />
            </a>
          </div>
        </div>

        <div className="hide-scrollbar -mx-1 flex gap-4 overflow-x-auto px-1 pb-2">
          {deals.map((product) => {
            const off = discountPercent(product.price, product.oldPrice);
            return (
              <a
                key={product.key}
                href={`#/product/${product.key}`}
                className="group w-[15rem] shrink-0 overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] transition hover:border-gold-main/40 hover:bg-white/[0.08]"
              >
                <div className="relative">
                  <img src={product.image} alt={product.name} loading="lazy" className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <span className="absolute top-2 start-2 rounded bg-clay-main px-1.5 py-0.5 text-[0.68rem] font-bold text-white">-{off}%</span>
                </div>
                <div className="p-3">
                  <p className="line-clamp-2 min-h-[2.6rem] text-[0.86rem] font-semibold leading-snug text-cream-warm">{product.name}</p>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="font-title text-[1.05rem] font-extrabold text-gold-light">{formatPrice(product.price)}</span>
                    {product.oldPrice && <span className="text-[0.74rem] text-cream-warm/50 line-through">{formatPrice(product.oldPrice)}</span>}
                  </div>
                  <div className="mt-1.5 flex items-center gap-1 text-[0.7rem] text-cream-warm/60">
                    <Clock size={11} /> يتبقى {product.stock} قطع فقط
                  </div>
                </div>
              </a>
            );
          })}
        </div>
        <div className="mt-4 sm:hidden"><DealCountdown /></div>
      </Section>

      <Section>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="chip chip-clay"><Tag size={13} /> تسوّق حسب القسم</span>
            <h2 className="mt-2 fs-display font-black text-ink-main">كل ما تحتاجه في مكان واحد</h2>
          </div>
          <a href="#/shop" className="text-[0.85rem] font-semibold text-clay-dark link-underline">عرض كل الأقسام</a>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((cat, index) => {
            const count = products.filter((p) => p.category === cat.id).length;
            return (
              <a key={cat.id} href={`#/shop?cat=${cat.id}`} className={`group relative overflow-hidden rounded-2xl ${index === 0 ? 'sm:col-span-2 lg:col-span-1 lg:row-span-2' : ''}`}>
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className={`w-full object-cover transition-transform duration-700 group-hover:scale-105 ${index === 0 ? 'aspect-[4/3] lg:h-full lg:min-h-[22rem] lg:aspect-auto' : 'aspect-[16/10]'}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-deep/85 via-ink-deep/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <h3 className="font-title text-[1.25rem] font-bold text-white">{cat.name}</h3>
                  <p className="mt-0.5 text-[0.8rem] text-cream-warm/80">{cat.blurb}</p>
                  <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[0.75rem] text-white backdrop-blur transition group-hover:bg-clay-main">
                    {formatNumber(count)} قطع <ChevronLeft size={13} />
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </Section>

      <Section className="bg-cream-warm/60">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="chip chip-gold"><Star size={13} /> اختيارات العملاء</span>
            <h2 className="mt-2 fs-display font-black text-ink-main">الأكثر مبيعاً هذا الأسبوع</h2>
          </div>
          <a href="#/shop" className="text-[0.85rem] font-semibold text-clay-dark link-underline">تصفّح الكل</a>
        </div>

        <div className="mb-5 flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-full px-4 py-1.5 text-[0.83rem] font-semibold transition ${tab === t.id ? 'bg-ink-main text-cream-warm shadow-sm' : 'bg-white text-body-soft hover:bg-ink-main/5'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {bestSellers.map((product) => <ProductCard key={product.key} product={product} />)}
        </div>
      </Section>

      <section className="bg-ink-soft py-4">
        <div className="container-fluid flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-[0.78rem] text-cream-warm/70">
          <span className="font-title text-[0.95rem] font-bold text-gold-light">علاماتنا الخاصة</span>
          {['حازم أتيليه', 'حازم مان', 'حازم كيدز', 'حازم شوز', 'حازم أكسسوار'].map((brand) => (
            <span key={brand} className="tracking-wide">{brand}</span>
          ))}
        </div>
      </section>

      <Section>
        <div className="mb-6 text-center">
          <span className="chip chip-clay"><Star size={13} /> آراء العملاء</span>
          <h2 className="mt-2 fs-display font-black text-ink-main">4.8 من 5 — من أكثر من 12,000 عميل</h2>
          <p className="mx-auto mt-2 max-w-xl text-[0.9rem] text-body-muted">نقرأ كل تقييم ونستخدمه لتحسين المقاسات والخامات وتجربة التوصيل.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {REVIEWS.map((review) => (
            <article key={review.name} className="card flex flex-col gap-2 p-4">
              <Rating value={review.rating} showValue={false} />
              <h3 className="font-title text-[0.98rem] font-bold text-ink-main">{review.title}</h3>
              <p className="flex-1 text-[0.84rem] leading-relaxed text-body-soft">{review.body}</p>
              <div className="flex items-center justify-between border-t border-ink-main/10 pt-2.5 text-[0.75rem] text-body-muted">
                <span className="font-semibold text-body-main">{review.name} — {review.city}</span>
                {review.verified && <span className="flex items-center gap-1 text-green-700"><BadgeCheck size={12} /> شراء موثّق</span>}
              </div>
            </article>
          ))}
        </div>
      </Section>

      <Section className="!pb-14">
        <div className="overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#16283C_0%,#0B131E_100%)] px-5 py-8 sm:px-8">
          <div className="grid items-center gap-6 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <span className="chip chip-ink"><Mail size={13} /> النشرة البريدية</span>
              <h2 className="mt-3 fs-heading font-black text-cream-warm">كن أول من يعرف عن العروض الجديدة</h2>
              <p className="mt-2 max-w-lg text-[0.88rem] text-cream-warm/70">
                رسالة واحدة أسبوعياً: وصلات جديدة، عروض محدودة، ونصائح للمقاسات. لا رسائل مزعجة، ويمكنك الإلغاء في أي وقت.
              </p>
            </div>
            <div>
              {subscribed ? (
                <div className="rounded-xl border border-gold-main/40 bg-white/10 px-4 py-4 text-[0.9rem] text-cream-warm">
                  <BadgeCheck size={18} className="mb-1 text-gold-light" />
                  تم تسجيل بريدك بنجاح، شكراً لك. ستصلك أول رسالة قريباً.
                </div>
              ) : (
                <form onSubmit={submitNewsletter} noValidate>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      maxLength={80}
                      placeholder="بريدك الإلكتروني"
                      aria-label="بريدك الإلكتروني"
                      aria-invalid={Boolean(emailError)}
                      className={`field !border-white/15 !bg-white/95 ${emailError ? 'field-error' : ''}`}
                    />
                    <button type="submit" className="btn btn-primary shrink-0">اشترك الآن</button>
                  </div>
                  {emailError && <p className="mt-1.5 text-[0.78rem] text-red-300">{emailError}</p>}
                  <p className="mt-2 text-[0.72rem] text-cream-warm/50">باشتراكك أنت توافق على سياسة الخصوصية. لا نشارك بريدك مع أي جهة.</p>
                </form>
              )}
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
