import { Package, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../lib/format';

export function Orders() {
  const { orders } = useStore();

  return (
    <div className="container-fluid py-6">
      <h1 className="fs-heading font-black text-ink-main">طلباتي</h1>
      <p className="mt-1 text-[0.85rem] text-body-muted">الطلبات المسجّلة على هذا الجهاز — لاستعلام عن أي طلب سابق تواصل مع الدعم.</p>

      {orders.length === 0 ? (
        <div className="card mt-6 px-6 py-14 text-center">
          <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-cream-warm text-body-muted">
            <Package size={24} />
          </span>
          <h2 className="font-title text-[1.1rem] font-bold text-ink-main">لا توجد طلبات بعد</h2>
          <p className="mt-2 text-[0.88rem] text-body-muted">عند إتمام أول طلب سيظهر هنا مع رقمه وحالته.</p>
          <a href="#/shop" className="btn btn-primary mt-5">ابدأ التسوّق</a>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {orders.map((order) => (
            <article key={order.id} className="card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-main/10 pb-3">
                <div>
                  <p className="text-[0.76rem] text-body-muted">رقم الطلب</p>
                  <p className="font-title text-[1rem] font-black text-ink-main">{order.id}</p>
                </div>
                <div className="text-end">
                  <p className="text-[0.76rem] text-body-muted">التاريخ</p>
                  <p className="text-[0.86rem] font-semibold">
                    {new Date(order.createdAt).toLocaleDateString('ar-SA', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                </div>
                <span className="chip chip-gold">قيد التأكيد</span>
              </div>

              <div className="mt-3 space-y-2">
                {order.items.map((item) => (
                  <div key={`${item.productKey}-${item.size}-${item.color}`} className="flex items-center gap-2.5">
                    <img src={item.image} alt={item.name} className="h-12 w-12 rounded-md object-cover" />
                    <div className="min-w-0 flex-1 text-[0.85rem]">
                      <p className="line-clamp-1 font-semibold text-body-main">{item.name}</p>
                      <p className="text-[0.76rem] text-body-muted">{item.size} · {item.color} · ×{item.qty}</p>
                    </div>
                    <span className="shrink-0 text-[0.85rem] font-semibold">{formatPrice(item.price * item.qty)}</span>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-ink-main/10 pt-3 text-[0.85rem]">
                <span className="flex items-center gap-1.5 text-body-muted">
                  <Truck size={14} /> {order.customer.city} — {order.customer.address.slice(0, 40)}
                </span>
                <span className="font-title text-[1.05rem] font-extrabold text-ink-main">{formatPrice(order.total)}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
