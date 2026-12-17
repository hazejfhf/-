import { Heart } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

export function Wishlist() {
  const { products } = useData();
  const { wishlist } = useStore();
  const items = products.filter((p) => wishlist.includes(p.key));

  return (
    <div className="container-fluid py-6">
      <div className="flex items-center gap-2">
        <Heart size={22} className="text-clay-main" fill="#C25E3A" />
        <h1 className="fs-heading font-black text-ink-main">المفضلة</h1>
      </div>
      <p className="mt-1 text-[0.85rem] text-body-muted">{items.length} قطعة محفوظة</p>

      {items.length === 0 ? (
        <div className="card mt-6 px-6 py-14 text-center">
          <h2 className="font-title text-[1.1rem] font-bold text-ink-main">قائمة المفضلة فارغة</h2>
          <p className="mt-2 text-[0.88rem] text-body-muted">اضغط على القلب في أي منتج لتحفظه هنا وترجع له لاحقاً.</p>
          <a href="#/shop" className="btn btn-primary mt-5">تصفّح المنتجات</a>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {items.map((product) => <ProductCard key={product.key} product={product} />)}
        </div>
      )}
    </div>
  );
}
