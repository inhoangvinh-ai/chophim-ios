import { API_BASE } from './config';

/**
 * Thin fetch wrapper around the Chophim backend.
 * The bearer token is set once by the auth store and reused for every authed call.
 */
let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

export function getAuthToken() {
  return authToken;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export type Query = Record<string, string | number | boolean | undefined | null>;
type Json = Record<string, unknown> | undefined;

async function request<T>(path: string, init: RequestInit, query?: Query): Promise<T> {
  const url = new URL(path.startsWith('http') ? path : `${API_BASE}${path}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(init.headers as Record<string, string> | undefined),
  };
  if (init.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  const response = await fetch(url.toString(), { ...init, headers });
  if (!response.ok) {
    throw new ApiError(`Request failed (${response.status}) for ${url.pathname}`, response.status);
  }
  if (response.status === 204) return undefined as T;
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export function apiGet<T>(path: string, query?: Query): Promise<T> {
  return request<T>(path, { method: 'GET' }, query);
}

export function apiPost<T>(path: string, body?: Json, query?: Query): Promise<T> {
  return request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined }, query);
}

export function apiDelete<T>(path: string, query?: Query): Promise<T> {
  return request<T>(path, { method: 'DELETE' }, query);
}
