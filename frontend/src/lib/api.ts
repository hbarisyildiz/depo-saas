import { clearSession, getToken } from './auth';

export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

export async function apiFetch<T>(
  path: string,
  options: { method?: string; body?: unknown; signal?: AbortSignal } = {},
): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = 'Bearer ' + token;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  const response = await fetch(API_BASE_URL + path, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  });

  const payload: unknown = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) {
      // Suresi dolmus/gecersiz oturum: temizle ki ekranlar fallback'e dussun.
      clearSession();
    }
    const record = payload as { message?: string | string[] };
    const message = Array.isArray(record.message)
      ? record.message.join(' ')
      : record.message;
    throw new ApiError(message || `Istek basarisiz (${response.status}).`, response.status);
  }

  return payload as T;
}
