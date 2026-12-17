import { useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function Toast() {
  const { toast } = useStore();

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => undefined, 2500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-0 bottom-4 z-[90] flex justify-center px-4"
    >
      <div className="flex max-w-md items-center gap-2 rounded-xl bg-ink-main px-4 py-2.5 text-[0.86rem] text-cream-warm shadow-lift animate-slide-in">
        <CheckCircle2 size={16} className="shrink-0 text-gold-light" />
        <span className="line-clamp-2">{toast}</span>
      </div>
    </div>
  );
}
