export const CURRENCY = 'ر.س';

export function formatPrice(value: number): string {
  return `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value)} ${CURRENCY}`;
}

export function discountPercent(price: number, oldPrice?: number): number {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function pluralReviews(count: number): string {
  if (count === 1) return 'تقييم واحد';
  if (count === 2) return 'تقييمان';
  if (count >= 3 && count <= 10) return `${count} تقييمات`;
  return `${count} تقييم`;
}
