const TOKEN_KEY = 'hazem.admin.session';

export interface ApiError {
  status: number;
  message: string;
  data?: unknown;
}

export function getToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null): void {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    /* تجاهل */
  }
}

export async function api<T>(
  path: string,
  options: { method?: string; body?: unknown; token?: string | null; timeout?: number } = {}
): Promise<T> {
  const { method = 'GET', body, token = getToken(), timeout = 15000 } = options;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeout);

  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = token;

  try {
    const response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });

    if (response.status === 204) return {} as T;

    const text = await response.text();
    let payload: unknown = null;
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = null;
      }
    }

    if (!response.ok) {
      const message =
        (payload as { message?: string } | null)?.message ?? `فشل الطلب (${response.status})`;
      throw { status: response.status, message, data: payload } satisfies ApiError;
    }

    return payload as T;
  } finally {
    window.clearTimeout(timer);
  }
}

export function fileUrl(collection: string, recordId: string, filename: string): string {
  return `/api/files/${collection}/${recordId}/${encodeURIComponent(filename)}`;
}

export const ADMIN_ROUTE = '/admin-hazem';

export async function apiForm<T>(
  path: string,
  method: 'POST' | 'PATCH',
  form: FormData,
  token: string | null = getToken()
): Promise<T> {
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = token;

  const response = await fetch(`/api${path}`, { method, headers, body: form });
  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }
  if (!response.ok) {
    throw {
      status: response.status,
      message: (payload as { message?: string } | null)?.message ?? `فشل الرفع (${response.status})`,
      data: payload,
    } satisfies ApiError;
  }
  return payload as T;
}
