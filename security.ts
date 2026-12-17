/**
 * أدوات حماية المدخلات والتخزين الآمن.
 * لا يتم حفظ أي بيانات دفع، ولا إرسال أي بيانات لخادم خارجي.
 */

const CONTROL_CHARS = /[\u0000-\u001F\u007F]/g;
const ANGLE_BRACKETS = /[<>]/g;

export function sanitizeText(value: unknown, maxLength = 200): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(CONTROL_CHARS, ' ')
    .replace(ANGLE_BRACKETS, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeMultiline(value: unknown, maxLength = 600): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(CONTROL_CHARS, ' ')
    .replace(ANGLE_BRACKETS, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, maxLength);
}

export function isValidName(value: string): boolean {
  const v = value.trim();
  return v.length >= 3 && v.length <= 60 && /^[\u0600-\u06FFa-zA-Z\s'.-]+$/.test(v);
}

export function isValidPhone(value: string): boolean {
  const digits = value.replace(/[\s()-]/g, '');
  return /^\+?\d{8,15}$/.test(digits);
}

export function isValidEmail(value: string): boolean {
  if (!value) return true;
  return /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(value) && value.length <= 80;
}

export function isValidAddress(value: string): boolean {
  const v = value.trim();
  return v.length >= 8 && v.length <= 200;
}

export function normalizePhone(value: string): string {
  return value.replace(/[^\d+]/g, '').slice(0, 16);
}

export function makeOrderId(): string {
  const bytes = new Uint8Array(4);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  const code = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 6)
    .toUpperCase();
  return `HZ-${code}`;
}

/** تخزين محلي آمن: يفشل بصمت ولا يكسر الصفحة (وضع التصفح الخاص / حصة ممتلئة). */
export const safeStorage = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown): void {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* تجاهل: التخزين غير متاح */
    }
  },
  remove(key: string): void {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* تجاهل */
    }
  },
};
