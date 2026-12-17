import { useState, type FormEvent } from 'react';
import { Heart, MapPin, Menu, Search, ShoppingBag, Truck, User, X } from 'lucide-react';
import { CATEGORIES } from '../../data/products';
import { useStore } from '../../context/StoreContext';
import { navigate, useRoute } from '../../lib/router';
import { sanitizeText } from '../../lib/security';
import { useData } from '../../context/DataContext';

const NAV_LINKS = [
  { label: 'كل الأقسام', href: '/shop' },
  { label: 'عروض اليوم', href: '/shop?deal=1' },
  { label: 'نسائي', href: '/shop?cat=women' },
  { label: 'رجالي', href: '/shop?cat=men' },
  { label: 'أطفال', href: '/shop?cat=kids' },
  { label: 'أحذية', href: '/shop?cat=shoes' },
  { label: 'حقائب', href: '/shop?cat=bags' },
  { label: 'إكسسوارات', href: '/shop?cat=accessories' },
];

export function Header() {
  const { cartCount, wishlist } = useStore();
  const { settings } = useData();
  const route = useRoute();
  const [query, setQuery] = useState(route.params.get('q') ?? '');
  const [category, setCategory] = useState(route.params.get('cat') ?? '');
  const [mobileOpen, setMobileOpen] = useState(false);

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    const q = sanitizeText(query, 60);
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category) params.set('cat', category);
    navigate(`/shop${params.toString() ? `?${params.toString()}` : ''}`);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50">
      <div className="bg-ink-deep text-cream-warm">
        <div className="container-fluid flex items-center justify-between gap-3 py-1.5 text-[0.72rem] sm:text-[0.76rem]">
          <span className="flex items-center gap-1.5 opacity-95">
            <Truck size={13} /> {settings.announcement}
          </span>
          <div className="hidden items-center gap-4 sm:flex">
            <a href="#/orders" className="hover:text-gold-light transition-colors">تتبّع طلبك</a>
            <a href="#/help" className="hover:text-gold-light transition-colors">المساعدة</a>
            <span className="opacity-60">|</span>
            <span className="font-semibold text-gold-light">العربية</span>
          </div>
        </div>
      </div>

      <div className="bg-ink-main shadow-lg">
        <div className="container-fluid flex flex-wrap items-center gap-x-4 gap-y-2 py-2.5">
          <a href="#/" className="flex items-center gap-2.5" aria-label="حازم — الصفحة الرئيسية">
            <span className="grid h-10 w-10 place-items-center rounded-xl border border-gold-main/50 bg-ink-deep font-title text-[1.35rem] font-black text-gold-light">
              ح
            </span>
            <span className="leading-none">
              <span className="block font-title text-[1.5rem] font-black tracking-tight text-cream-warm">{settings.storeName}</span>
              <span className="block text-[0.66rem] tracking-[0.18em] text-gold-light/80">{settings.tagline}</span>
            </span>
          </a>

          <a
            href="#/shop"
            className="hidden items-center gap-1.5 text-[0.8rem] text-cream-warm/80 hover:text-cream-warm lg:flex"
          >
            <MapPin size={15} className="text-gold-light" />
            <span className="leading-tight">
              التوصيل إلى <br />
              <span className="font-semibold text-cream-warm">الرياض 12345</span>
            </span>
          </a>

          <form onSubmit={submitSearch} className="order-3 w-full flex-1 md:order-none md:w-auto" role="search">
            <div className="flex overflow-hidden rounded-lg bg-white ring-1 ring-transparent focus-within:ring-2 focus-within:ring-gold-main">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="اختر القسم"
                className="hidden max-w-[8.5rem] shrink-0 border-e border-cream-sand bg-cream-warm px-3 text-[0.8rem] font-medium text-body-soft outline-none sm:block"
              >
                <option value="">كل الأقسام</option>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.short}</option>
                ))}
              </select>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                type="search"
                maxLength={60}
                placeholder="ابحث عن معطف، فستان، سنيكرز…"
                aria-label="البحث في المتجر"
                className="min-w-0 flex-1 bg-white px-3.5 py-2.5 text-[0.9rem] text-body-main outline-none placeholder:text-body-muted"
              />
              <button type="submit" aria-label="بحث" className="grid w-12 shrink-0 place-items-center bg-clay-main text-white transition hover:bg-clay-dark">
                <Search size={19} />
              </button>
            </div>
          </form>

          <div className="flex items-center gap-1 sm:gap-2">
            <a href="#/orders" className="hidden items-center gap-2 rounded-lg px-2 py-1.5 text-cream-warm/90 transition hover:bg-white/5 sm:flex">
              <User size={20} className="text-gold-light" />
              <span className="text-[0.78rem] leading-tight">
                مرحباً، ادخل <br />
                <span className="font-bold">حسابي وطلباتي</span>
              </span>
            </a>

            <a href="#/wishlist" className="relative rounded-lg p-2 text-cream-warm transition hover:bg-white/5" aria-label="المفضلة">
              <Heart size={21} />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 end-0 grid h-4 min-w-4 place-items-center rounded-full bg-clay-main px-1 text-[0.62rem] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </a>

            <a href="#/cart" className="relative flex items-center gap-1.5 rounded-lg p-2 text-cream-warm transition hover:bg-white/5" aria-label="سلة التسوق">
              <span className="relative">
                <ShoppingBag size={22} />
                <span className="absolute -top-1.5 -end-2 grid h-[1.15rem] min-w-[1.15rem] place-items-center rounded-full bg-clay-main px-1 text-[0.66rem] font-bold text-white">
                  {cartCount}
                </span>
              </span>
              <span className="hidden text-[0.82rem] font-semibold sm:inline">السلة</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="القائمة"
              aria-expanded={mobileOpen}
              className="rounded-lg p-2 text-cream-warm transition hover:bg-white/5 md:hidden"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        <nav aria-label="أقسام المتجر" className="border-t border-white/10 bg-ink-soft">
          <div className="container-fluid hide-scrollbar flex items-center gap-1 overflow-x-auto py-1.5">
            {NAV_LINKS.map((link) => {
              const active = route.path === '/shop' && (
                (link.href === '/shop' && !route.params.get('cat') && !route.params.get('deal')) ||
                (link.href.includes('cat=') && route.params.get('cat') === link.href.split('cat=')[1]) ||
                (link.href.includes('deal') && route.params.get('deal'))
              );
              return (
                <a
                  key={link.href}
                  href={`#${link.href}`}
                  className={`shrink-0 rounded-md px-3 py-1.5 text-[0.83rem] font-medium transition-colors ${
                    active ? 'bg-clay-main text-white' : 'text-cream-warm/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <span className="ms-auto hidden shrink-0 items-center gap-1.5 pe-1 text-[0.75rem] text-gold-light md:flex">
              <Truck size={13} /> إرجاع مجاني خلال 14 يوماً
            </span>
          </div>
        </nav>

        {mobileOpen && (
          <div className="animate-slide-in border-t border-white/10 bg-ink-main px-4 py-3 md:hidden">
            <div className="grid grid-cols-2 gap-2">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={`#${link.href}`}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-white/5 px-3 py-2 text-[0.85rem] text-cream-warm"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
