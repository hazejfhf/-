import { useState } from 'react';
import { ChevronDown, Mail, MessageCircle, Phone, RefreshCcw, Ruler, ShieldCheck, Truck } from 'lucide-react';
import { useData } from '../context/DataContext';

const FAQ = [
  {
    q: 'كم تستغرق مدة التوصيل؟',
    a: 'من يومين إلى أربعة أيام عمل داخل المدن الرئيسية، وقد تزيد يوماً واحداً للمناطق البعيدة. تجد التاريخ المتوقع في صفحة كل منتج بعد تحديد العنوان.',
  },
  {
    q: 'هل الشحن مجاني؟',
    a: 'الشحن مجاني للطلبات التي تتجاوز الحد المعلن في أعلى الموقع، وما دون ذلك تُطبَّق رسوم شحن ثابتة تظهر بوضوح في السلة قبل تأكيد الطلب.',
  },
  {
    q: 'كيف أرجع أو أستبدل منتجاً؟',
    a: 'لديك 14 يوماً من تاريخ الاستلام. تواصل مع الدعم برقم الطلب، وسنرتب استلام القطعة من عنوانك. يجب أن تكون القطعة بحالتها الأصلية مع البطاقات.',
  },
  {
    q: 'هل يمكنني الدفع بالبطاقة؟',
    a: 'حالياً الدفع عند الاستلام فقط — تفحص القطعة ثم تدفع للمندوب نقداً أو بالبطاقة. لا نطلب أي بيانات بطاقة على الموقع.',
  },
  {
    q: 'كيف أختار المقاس الصحيح؟',
    a: 'استخدم جدول المقاسات أدناه. إن كنت بين مقاسين اختر الأكبر للقطع الضيقة، وإذا احترت راسلنا بمقاسك المعتاد وسنساعدك.',
  },
  {
    q: 'هل بياناتي محفوظة؟',
    a: 'نحفظ فقط بيانات الطلب اللازمة للتوصيل (الاسم، الجوال، العنوان). لا نحفظ أي معلومات دفع، ولا نشارك بياناتك مع أي جهة خارجية.',
  },
];

const SIZE_TABLE = [
  { size: 'S', chest: '88–94', waist: '72–78', height: '160–168' },
  { size: 'M', chest: '94–100', waist: '78–84', height: '168–174' },
  { size: 'L', chest: '100–106', waist: '84–90', height: '174–180' },
  { size: 'XL', chest: '106–112', waist: '90–98', height: '178–184' },
  { size: 'XXL', chest: '112–120', waist: '98–106', height: '180–188' },
];

export function Help() {
  const { settings } = useData();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="container-fluid py-6">
      <h1 className="fs-heading font-black text-ink-main">المساعدة والدعم</h1>
      <p className="mt-1 text-[0.88rem] text-body-muted">كل ما تحتاجه عن الشحن، الاستبدال، المقاسات والخصوصية.</p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Truck, title: 'الشحن', text: '2–4 أيام عمل' },
          { icon: RefreshCcw, title: 'الإرجاع', text: 'خلال 14 يوماً' },
          { icon: ShieldCheck, title: 'الخصوصية', text: 'لا نشارك بياناتك' },
          { icon: Phone, title: 'الدعم', text: settings.supportPhone },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="card flex items-center gap-3 p-4">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-cream-warm text-clay-dark"><Icon size={18} /></span>
            <div>
              <p className="font-semibold text-ink-main">{title}</p>
              <p className="text-[0.8rem] text-body-muted">{text}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_1fr] [&>*]:min-w-0">
        <section>
          <h2 className="fs-subheading mb-3 font-black text-ink-main">الأسئلة الشائعة</h2>
          <div className="space-y-2">
            {FAQ.map((item, index) => (
              <div key={item.q} className="card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpen(open === index ? null : index)}
                  aria-expanded={open === index}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-start"
                >
                  <span className="font-semibold text-[0.92rem] text-ink-main">{item.q}</span>
                  <ChevronDown size={18} className={`shrink-0 text-body-muted transition-transform ${open === index ? 'rotate-180' : ''}`} />
                </button>
                {open === index && (
                  <p className="border-t border-ink-main/10 px-4 py-3 text-[0.87rem] leading-relaxed text-body-soft">{item.a}</p>
                )}
              </div>
            ))}
          </div>

          <h2 className="fs-subheading mt-8 mb-3 flex items-center gap-2 font-black text-ink-main">
            <Ruler size={18} /> جدول المقاسات
          </h2>
          <div className="w-full overflow-x-auto rounded-xl border border-ink-main/10">
            <table className="w-full min-w-[26rem] text-center text-[0.85rem]">
              <thead className="bg-ink-main text-cream-warm">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">المقاس</th>
                  <th className="px-3 py-2.5 font-semibold">الصدر (سم)</th>
                  <th className="px-3 py-2.5 font-semibold">الخصر (سم)</th>
                  <th className="px-3 py-2.5 font-semibold">الطول (سم)</th>
                </tr>
              </thead>
              <tbody>
                {SIZE_TABLE.map((row, index) => (
                  <tr key={row.size} className={index % 2 === 0 ? 'bg-cream-warm/40' : 'bg-white'}>
                    <td className="px-3 py-2 font-bold text-ink-main">{row.size}</td>
                    <td className="px-3 py-2 text-body-soft">{row.chest}</td>
                    <td className="px-3 py-2 text-body-soft">{row.waist}</td>
                    <td className="px-3 py-2 text-body-soft">{row.height}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[0.76rem] text-body-muted">القياسات تقريبية وقد تختلف سنتيمتراً أو اثنين حسب القصّة.</p>
        </section>

        <aside className="space-y-3">
          <div className="card p-4">
            <h2 className="font-title text-[1.05rem] font-bold text-ink-main">تواصل معنا</h2>
            <p className="mt-1 text-[0.84rem] text-body-muted">فريق الدعم متاح من 9 صباحاً حتى 9 مساءً، طوال أيام الأسبوع.</p>
            <div className="mt-3 space-y-2 text-[0.86rem]">
              <a href={`tel:${settings.supportPhone}`} className="flex items-center gap-2 rounded-lg bg-cream-warm/60 px-3 py-2 hover:bg-cream-warm">
                <Phone size={15} className="text-clay-main" /> {settings.supportPhone}
              </a>
              <a href="mailto:care@hazem.store" className="flex items-center gap-2 rounded-lg bg-cream-warm/60 px-3 py-2 hover:bg-cream-warm">
                <Mail size={15} className="text-clay-main" /> care@hazem.store
              </a>
              <a href="#/orders" className="flex items-center gap-2 rounded-lg bg-cream-warm/60 px-3 py-2 hover:bg-cream-warm">
                <MessageCircle size={15} className="text-clay-main" /> استعلام عن طلب
              </a>
            </div>
          </div>

          <div className="card p-4">
            <h2 className="font-title text-[1.05rem] font-bold text-ink-main">سياسة الخصوصية (ملخّص)</h2>
            <ul className="mt-2 space-y-2 text-[0.83rem] leading-relaxed text-body-soft">
              <li>• نجمع الحد الأدنى من البيانات اللازمة لتنفيذ الطلب فقط.</li>
              <li>• لا نخزّن أرقام البطاقات أو بيانات الدفع إطلاقاً.</li>
              <li>• بيانات الطلب محفوظة على خادم محمي، والوصول إليها مقيّد بفريق الطلبات.</li>
              <li>• يمكنك طلب حذف بياناتك في أي وقت عبر الدعم.</li>
            </ul>
          </div>

          <div className="card bg-ink-main p-4 text-cream-warm">
            <h2 className="font-title text-[1.05rem] font-bold">سياسة الاسترجاع</h2>
            <p className="mt-1 text-[0.84rem] leading-relaxed text-cream-warm/80">
              إرجاع مجاني خلال 14 يوماً بشرط أن تكون القطعة بحالتها الأصلية مع البطاقات، وأن يكون الطلب قد وصل من متجر حازم.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
