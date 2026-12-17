import { Star } from 'lucide-react';
import { pluralReviews } from '../lib/format';

interface RatingProps {
  value: number;
  reviews?: number;
  size?: number;
  showValue?: boolean;
}

export function Rating({ value, reviews, size = 14, showValue = true }: RatingProps) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <div className="flex items-center gap-1.5" dir="ltr">
      <div className="flex items-center gap-0.5" aria-label={`التقييم ${value} من 5`}>
        {[1, 2, 3, 4, 5].map((i) => {
          const filled = rounded >= i;
          const half = !filled && rounded >= i - 0.5;
          return (
            <Star
              key={i}
              size={size}
              className={filled || half ? 'text-gold-main' : 'text-cream-sand'}
              fill={filled ? '#B8894A' : half ? 'url(#half)' : 'none'}
              strokeWidth={1.8}
            />
          );
        })}
      </div>
      {showValue && <span className="text-[0.78rem] font-semibold text-body-soft">{value.toFixed(1)}</span>}
      {typeof reviews === 'number' && (
        <span className="text-[0.72rem] text-body-muted hidden sm:inline">({pluralReviews(reviews)})</span>
      )}
    </div>
  );
}
