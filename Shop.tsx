import { useMemo, useState } from 'react';
import { SlidersHorizontal, X, SearchX, ChevronDown } from 'lucide-react';
import { CATEGORIES, type CategoryId } from '../data/products';
import { useData } from '../context/DataContext';
import { ProductCard } from '../components/ProductCard';
import { useRoute } from '../lib/router';
import { formatPrice } from '../lib/format';

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest';

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'featured', label: 'الأكثر رواجاً' },
  { key: 'price-asc', label: 'السعر: من الأقل للأعلى' },
  { key: 'price-desc', label: 'السعر: من الأعلى للأقل' },
  { key: 'rating', label: 'الأعلى تقييماً' },
  { key: 'newest', label: 'الأحدث' },
];

export function Shop() {
  const route = useRoute();
  const { products, loading } = useData();
  const q = (route.params.get('q') ?? '').trim();
  const catParam = route.params.get('cat') as CategoryId | null;
  const deal = route.params.get('deal') === '1';

  const [sort, setSort] = useState<SortKey>('featured');
  const [maxPrice, setMaxPrice] = useState(1000);
  const [minRating, setMinRating] = useState(0);
  const [onlyDeals, setOnlyDeals] = useState(deal);
  const [inStock, setInStock] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    let list = [...products];
    if (catParam) list = list.filter((p) => p.category === catParam);
    if (q) {
      const needle = q.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(needle) ||
          p.brand.toLowerCase().includes(needle) ||
          p.description.toLowerCase().includes(needle)
      );
    }
    if (onlyDeals) list = list.filter((p) => Boolean(p.oldPrice));
    list = list.filter((p) => p.price <= maxPrice);
    if (minRating > 0) list = list.filter((p) => p.rating >= minRating);
    if (inStock) list = list.filter((p) => p.stock > 0);

    switch (sort) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        list.sort((a, b) => b.id - a.id);
        break;
      default:
        list.sort((a, b) => b.sold - a.sold);
    }
    return list;
  }, [products, catParam, q, onlyDeals, maxPrice, minRating, inStock, sort]);

  const activeCategory = CATEGORIES.find((c) => c.id === catParam);
  const title = q
    ? `نتائج البحث عن «${q}»`
    : activeCategory
      ? activeCategory.name
      : onlyDeals
        ? 'عروض اليوم'
        : 'كل المنتجات';

  const reset = () => {
    setMaxPrice(1000);
    setMinRating(0);
    setOnlyDeals(false);
    setInStock(false);
    setSort('featured');
  };

  const FilterPanel = (
    <div className="space-y-5">
      <div>
        <h3 className="mb-2 font-title text-[0.95rem] font-bold text-ink-main">القسم</h3>
        <ul className="space-y-1.5 text-[0.86rem]">
          <li>
            <a href="#/shop" className={`block rounded-md px-2 py-1 transition hover:bg-cream-warm ${!catParam ? 'bg-cream-warm font-semibold text-clay-dark' : 'text-body-soft'}`}>
              كل الأقسام
            </a>
          </li>
          {CATEGORIES.map((c) => (
            <li key={c.id}>
              <a
                href={`#/shop?cat=${c.id}${q ? `&q=${encodeURIComponent(q)}` : ''}`}
                className={`block rounded-md px-2 py-1 transition hover:bg-cream-warm ${catParam === c.id ? 'bg-cream-warm font-semibold text-clay-dark' : 'text-body-soft'}`}
              >
                {c.name}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="mb-2 font-title text-[0.95rem] font-bold text-ink-main">السعر الأقصى</h3>
        <input
          type="range"
          min={50}
          max={1000}
          step={50}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#C25E3A]"
          aria-label="السعر الأقصى"
        />
        <div className="mt-1 flex justify-between text-[0.78rem] text-body-muted">
          <span>50 ر.س</span>
          <span className="font-semibold text-body-main">حتى {formatPrice(maxPrice)}</span>
        </div>
      </div>

      <div>
        <h3 className="mb-2 font-title text-[0.95rem] font-bold text-ink-main">التقييم</h3>
        <div className="flex flex-wrap gap-1.5">
          {[0, 4, 4.5, 4.8].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setMinRating(r)}
              className={`rounded-full border px-2.5 py-1 text-[0.78rem] transition ${minRating === r ? 'border-clay-main bg-clay-mist text-clay-dark' : 'border-ink-main/10 text-body-soft hover:border-clay-main/40'}`}
            >
              {r === 0 ? 'الكل' : `${r}★ وأعلى`}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2 border-t border-ink-main/10 pt-4 text-[0.86rem] text-body-soft">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={onlyDeals} onChange={(e) => setOnlyDeals(e.target.checked)} className="accent-[#C25E3A]" />
          العروض فقط
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="accent-[#C25E3A]" />
          المتوفر فقط
        </label>
      </div>

      <button type="button" onClick={reset} className="btn btn-outline w-full !py-2 !text-[0.84rem]">
        إعادة تعيين الفلاتر
      </button>
    </div>
  );

  return (
    <div className="container-fluid py-6">
      <nav aria-label="مسار التنقل" className="mb-3 text-[0.78rem] text-body-muted">
        <a href="#/" className="hover:text-clay-dark">الرئيسية</a>
        <span className="mx-1.5">/</span>
        <a href="#/shop" className="hover:text-clay-dark">المتجر</a>
        {activeCategory && (
          <>
            <span className="mx-1.5">/</span>
            <span className="font-semibold text-body-main">{activeCategory.name}</span>
          </>
        )}
      </nav>

      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="fs-heading font-black text-ink-main">{title}</h1>
          <p className="mt-1 text-[0.85rem] text-body-muted">
            {loading ? 'جارٍ تحميل المنتجات…' : `${filtered.length} منتج متاح`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="btn btn-outline !py-2 !text-[0.84rem] lg:hidden"
          >
            <SlidersHorizontal size={15} /> الفلاتر
          </button>
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              aria-label="ترتيب المنتجات"
              className="field !w-auto !py-2 !text-[0.84rem] appearance-none pe-8"
            >
              {SORTS.map((s) => (
                <option key={s.key} value={s.key}>{s.label}</option>
              ))}
            </select>
            <ChevronDown size={15} className="pointer-events-none absolute top-1/2 end-2.5 -translate-y-1/2 text-body-muted" />
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[15rem_1fr]">
        <aside className="hidden lg:block">
          <div className="card sticky top-[8.5rem] p-4">{FilterPanel}</div>
        </aside>

        <div>
          {filtered.length === 0 ? (
            <div className="card flex flex-col items-center gap-3 px-4 py-16 text-center">
              <SearchX size={38} className="text-body-muted" />
              <h2 className="font-title text-[1.1rem] font-bold text-ink-main">لا توجد نتائج مطابقة</h2>
              <p className="max-w-sm text-[0.86rem] text-body-muted">
                جرّب تعديل الفلاتر أو البحث بكلمة أعم، مثل «معطف» أو «حقيبة».
              </p>
              <a href="#/shop" className="btn btn-primary !py-2">تصفّح كل المنتجات</a>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((product) => (
                <ProductCard key={product.key} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-[60] flex lg:hidden" role="dialog" aria-modal="true" aria-label="الفلاتر">
          <button type="button" aria-label="إغلاق" onClick={() => setFiltersOpen(false)} className="flex-1 bg-ink-deep/50 backdrop-blur-sm" />
          <div className="w-[85%] max-w-sm overflow-y-auto bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-title text-[1.1rem] font-bold">الفلاتر</h2>
              <button type="button" onClick={() => setFiltersOpen(false)} aria-label="إغلاق الفلاتر" className="rounded-lg p-1.5 hover:bg-cream-warm">
                <X size={20} />
              </button>
            </div>
            {FilterPanel}
            <button type="button" onClick={() => setFiltersOpen(false)} className="btn btn-primary mt-4 w-full">
              عرض {filtered.length} منتج
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
