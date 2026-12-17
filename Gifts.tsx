import { useState, type FormEvent } from 'react';
import { BadgeCheck, Gift, Mail, Sparkles } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../lib/format';
import { isValidEmail, makeOrderId, sanitizeText } from '../lib/security';

const AMOUNTS = [100, 200, 500];

export function Gifts() {
  const { settings } = useData();
  const { notify } = useStore();
  const [amount, setAmount] = useState(200);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [code, setCode] = useState<string | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const cleanName = sanitizeText(name, 50);
    const cleanEmail = sanitizeText(email, 80);
    if (cleanName.length < 3) {
      setError('أدخل اسم المستلم');
      return;
    }
    if (!isValidEmail(cleanEmail) || !cleanEmail) {
      setError('أدخل بريداً إلكترونياً صحيحاً');
      return;
    }
    setError('');
    setCode(`GIFT-${makeOrderId().replace('HZ-', '')}`);
    notify('تم إنشاء بطاقة الهدية');
  };

  return (
    <div className="container-fluid py-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-start">
        <div>
          <span className="chip chip-gold"><Gift size={13} /> هدايا حازم</span>
          <h1 className="mt-3 fs-display font-black text-ink-main">بطاقة هدية تصل بالبريد فوراً</h1>
          <p className="mt-3 max-w-lg text-[0.95rem] leading-relaxed text-body-soft">
            {settings.giftNote} اختر القيمة، اكتب رسالتك، وسنرسل بطاقة أنيقة إلى بريد المستلم برمز خاص
            يمكنه استخدامه في أي طلب.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {AMOUNTS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setAmount(value)}
                className={`rounded-2xl border-2 p-4 text-start transition ${amount === value ? 'border-clay-main bg-clay-mist/40 shadow-card' : 'border-ink-main/10 bg-white hover:border-clay-main/40'}`}
              >
                <Gift size={20} className={amount === value ? 'text-clay-dark' : 'text-body-muted'} />
                <div className="mt-3 font-title text-[1.2rem] font-black text-ink-main">{formatPrice(value)}</div>
                <div className="text-[0.75rem] text-body-muted">بطاقة إلكترونية</div>
              </button>
            ))}
          </div>

          <ul className="mt-5 space-y-2 text-[0.86rem] text-body-soft">
            {['صالح لمدة 12 شهراً من تاريخ الإصدار', 'قابل للاستخدام أكثر من مرة حتى نفاد الرصيد', 'يمكن إرساله لأي بريد إلكتروني', 'يأتي مع رسالة شخصية من اختيارك'].map((line) => (
              <li key={line} className="flex items-center gap-2"><BadgeCheck size={15} className="text-green-700" /> {line}</li>
            ))}
          </ul>
        </div>

        <div className="card p-4 sm:p-6">
          {code ? (
            <div className="text-center">
              <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-green-100 text-green-700">
                <Sparkles size={24} />
              </span>
              <h2 className="font-title text-[1.15rem] font-bold text-ink-main">تم إنشاء بطاقة الهدية</h2>
              <p className="mt-1 text-[0.86rem] text-body-muted">سنرسل البطاقة إلى {sanitizeText(email, 80)} بعد تأكيد الدفع.</p>
              <div className="mt-4 rounded-xl border-2 border-dashed border-gold-main/50 bg-gold-mist px-4 py-4">
                <p className="text-[0.75rem] text-gold-dark">رمز البطاقة</p>
                <p className="font-title text-[1.5rem] font-black tracking-wider text-ink-main">{code}</p>
                <p className="mt-1 text-[0.8rem] font-semibold text-body-soft">القيمة: {formatPrice(amount)}</p>
              </div>
              <button type="button" onClick={() => setCode(null)} className="btn btn-outline mt-4 w-full">إصدار بطاقة أخرى</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <h2 className="font-title text-[1.1rem] font-bold text-ink-main">بيانات البطاقة</h2>
              <p className="mt-1 text-[0.82rem] text-body-muted">القيمة المختارة: <span className="font-semibold text-clay-dark">{formatPrice(amount)}</span></p>

              <div className="mt-4 space-y-3">
                <div>
                  <label htmlFor="gift-name" className="label">اسم المستلم</label>
                  <input id="gift-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={50} className="field" />
                </div>
                <div>
                  <label htmlFor="gift-email" className="label">بريد المستلم</label>
                  <div className="relative">
                    <Mail size={15} className="absolute top-1/2 start-3 -translate-y-1/2 text-body-muted" />
                    <input
                      id="gift-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      maxLength={80}
                      dir="ltr"
                      className="field ps-9 text-start"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="gift-message" className="label">رسالتك (اختياري)</label>
                  <textarea
                    id="gift-message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    maxLength={200}
                    rows={3}
                    className="field resize-none"
                    placeholder="كل عام وأنت أجمل…"
                  />
                </div>
              </div>

              {error && <p className="mt-2 text-[0.8rem] text-red-600">{error}</p>}

              <button type="submit" className="btn btn-primary mt-4 w-full !py-3">إنشاء البطاقة</button>
              <p className="mt-2 text-center text-[0.72rem] text-body-muted">
                يتم تأكيد الدفع مع فريق الدعم قبل إرسال البطاقة. لا نطلب أي بيانات بطاقة على الموقع.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
