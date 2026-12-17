import { Heart, ShoppingBag, Truck, Zap } from 'lucide-react';
import type { Product } from '../data/products';
import { categoryName } from '../data/products';
import { discountPercent, formatPrice } from '../lib/format';
import { useStore } from '../context/StoreContext';
import { Rating } from './Rating';

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const off = discountPercent(product.price, product.oldPrice);
  const liked = wishlist.includes(product.key);
  const defaultSize = product.sizes[Math.min(1, product.sizes.length - 1)];

  const quickAdd = () => {
    addToCart(product, defaultSize, product.colors[0]?.name ?? 'افتراضي', 1);
  };

  return (
    <article className="card card-hover group flex flex-col overflow-hidden">
      <div className="relative overflow-hidden bg-cream-warm">
        <a href={`#/product/${product.key}`} aria-label={product.name} className="block">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full aspect-square object-cover transition-transform duration-700 group-hover:scale-[1.06]"
          />
        </a>

        <div className="absolute top-2.5 start-2.5 flex flex-col items-start gap-1.5">
          {off > 0 && (
            <span className="rounded-md bg-clay-main px-2 py-0.5 text-[0.7rem] font-bold text-white shadow-sm">
              خصم {off}%
            </span>
          )}
          {product.badge && (
            <span className="rounded-md bg-ink-main/90 px-2 py-0.5 text-[0.7rem] font-semibold text-cream-warm backdrop-blur">
              {product.badge}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(product.key)}
          aria-label={liked ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
          aria-pressed={liked}
          className="absolute top-2.5 end-2.5 grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow-sm backdrop-blur transition hover:scale-105"
        >
          <Heart
            size={17}
            className={liked ? 'text-clay-main' : 'text-body-soft'}
            fill={liked ? '#C25E3A' : 'none'}
            strokeWidth={2}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[0.72rem] font-semibold uppercase tracking-wide text-gold-dark">
            {product.brand}
          </span>
          <span className="text-[0.7rem] text-body-muted">{categoryName(product.category)}</span>
        </div>

        <a href={`#/product/${product.key}`} className="line-clamp-2 font-title text-[1rem] font-bold leading-snug text-body-main hover:text-clay-dark">
          {product.name}
        </a>

        <Rating value={product.rating} reviews={product.reviews} />

        <div className="mt-auto flex flex-wrap items-baseline gap-2">
          <span className="font-title text-[1.15rem] font-extrabold text-ink-main">{formatPrice(product.price)}</span>
          {product.oldPrice && (
            <span className="text-[0.8rem] text-body-muted line-through">{formatPrice(product.oldPrice)}</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {product.fastDelivery ? (
            <span className="chip chip-gold">
              <Zap size={12} /> توصيل سريع
            </span>
          ) : (
            <span className="chip">
              <Truck size={12} /> توصيل خلال 3 أيام
            </span>
          )}
          {product.stock <= 10 && <span className="chip chip-clay">آخر {product.stock} قطع</span>}
        </div>

        <div className="mt-1 flex gap-2">
          <button type="button" onClick={quickAdd} className="btn btn-primary flex-1 !py-2 !text-[0.88rem]">
            <ShoppingBag size={15} /> أضف إلى السلة
          </button>
          <a
            href={`#/product/${product.key}`}
            className="btn btn-outline !px-3 !py-2 !text-[0.85rem]"
            aria-label={`تفاصيل ${product.name}`}
          >
            تفاصيل
          </a>
        </div>
      </div>
    </article>
  );
}
