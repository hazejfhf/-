import { Wallet, Globe, Lock, Mail, MapPin, MessageCircle, Phone, RefreshCcw, ShieldCheck, Truck } from 'lucide-react';

const COLUMNS = [
  {
    title: 'تسوّق معنا',
    links: [
      { label: 'أزياء نسائية', href: '#/shop?cat=women' },
      { label: 'أزياء رجالية', href: '#/shop?cat=men' },
      { label: 'أزياء أطفال', href: '#/shop?cat=kids' },
      { label: 'أحذية', href: '#/shop?cat=shoes' },
      { label: 'حقائب وإكسسوارات', href: '#/shop?cat=bags' },
      { label: 'عروض اليوم', href: '#/shop?deal=1' },
    ],
  },
  {
    title: 'خدمة العملاء',
    links: [
      { label: 'تتبّع طلبك', href: '#/orders' },
      { label: 'سياسة الاسترجاع', href: '#/help' },
      { label: 'جدول المقاسات', href: '#/help' },
      { label: 'الشحن والتوصيل', href: '#/help' },
      { label: 'الأسئلة الشائعة', href: '#/help' },
      { label: 'تواصل معنا', href: '#/help' },
    ],
  },
  {
    title: 'عن حازم',
    links: [
      { label: 'قصتنا', href: '#/help' },
      { label: 'فروعنا', href: '#/help' },
      { label: 'فرص العمل', href: '#/help' },
      { label: 'سياسة الخصوصية', href: '#/help' },
      { label: 'الشروط والأحكام', href: '#/help' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-ink-main text-cream-warm/80">
      <div className="border-b border-white/10 bg-ink-soft">
        <div className="container-fluid grid gap-3 py-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Truck, title: 'توصيل سريع', text: 'شحن مجاني فوق 300 ر.س' },
            { icon: RefreshCcw, title: 'إرجاع مجاني', text: 'استبدال خلال 14 يوماً' },
            { icon: ShieldCheck, title: 'تسوّق آمن', text: 'بياناتك محمية ولا نشاركها' },
            { icon: Wallet, title: 'دفع عند الاستلام', text: 'افحص طلبك قبل الدفع' },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/8 text-gold-light">
                <Icon size={19} />
              </span>
              <span className="leading-tight">
                <span className="block text-[0.92rem] font-bold text-cream-warm">{title}</span>
                <span className="block text-[0.78rem] text-cream-warm/65">{text}</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="container-fluid grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl border border-gold-main/50 bg-ink-deep font-title text-[1.35rem] font-black text-gold-light">
              ح
            </span>
            <span className="font-title text-[1.4rem] font-black text-cream-warm">حازم</span>
          </div>
          <p className="mt-3 max-w-sm text-[0.85rem] leading-relaxed text-cream-warm/70">
            متجر أزياء عربي يختار لك قطعاً بسيطة وأنيقة بخامات مدروسة، من الملابس اليومية إلى إطلالات المناسبات.
          </p>
          <div className="mt-4 space-y-2 text-[0.82rem] text-cream-warm/70">
            <p className="flex items-center gap-2"><Phone size={14} className="text-gold-light" /> 920001234</p>
            <p className="flex items-center gap-2"><Mail size={14} className="text-gold-light" /> care@hazem.store</p>
            <p className="flex items-center gap-2"><MapPin size={14} className="text-gold-light" /> الرياض، طريق الملك فهد</p>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <a href="#/help" aria-label="انستغرام" className="grid h-9 w-9 place-items-center rounded-lg bg-white/8 transition hover:bg-clay-main hover:text-white">
              <Globe size={17} />
            </a>
            <a href="#/help" aria-label="فيسبوك" className="grid h-9 w-9 place-items-center rounded-lg bg-white/8 transition hover:bg-clay-main hover:text-white">
              <MessageCircle size={17} />
            </a>
            <a href="#/help" aria-label="البريد" className="grid h-9 w-9 place-items-center rounded-lg bg-white/8 transition hover:bg-clay-main hover:text-white">
              <Mail size={17} />
            </a>
          </div>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h3 className="mb-3 font-title text-[1rem] font-bold text-cream-warm">{col.title}</h3>
            <ul className="space-y-2 text-[0.84rem]">
              {col.links.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-cream-warm/70 transition-colors hover:text-gold-light">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="container-fluid flex flex-col items-center justify-between gap-3 py-5 text-[0.78rem] text-cream-warm/60 sm:flex-row">
          <p>© 2026 حازم للأزياء. جميع الحقوق محفوظة.</p>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5"><Lock size={13} /> اتصال مشفّر</span>
            <span className="opacity-40">|</span>
            <span className="rounded bg-white/10 px-2 py-1 text-[0.72rem]">مدى</span>
            <span className="rounded bg-white/10 px-2 py-1 text-[0.72rem]">Visa</span>
            <span className="rounded bg-white/10 px-2 py-1 text-[0.72rem]">Mastercard</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
