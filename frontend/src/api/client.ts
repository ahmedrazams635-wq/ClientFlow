import axios, { type AxiosError } from 'axios';
import type { ApiErrorResponse } from './types';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080';
const VERSION_PATH = import.meta.env.VITE_API_VERSION_PATH ?? '/api/v1';

export const TOKEN_STORAGE_KEY = 'clientflow.accessToken';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // localStorage can throw in private-browsing / storage-disabled contexts;
    // the session simply won't persist across reloads in that case.
  }
}

/** A normalized, UI-friendly shape every caller can rely on, regardless of what the
 * backend actually sent back (network failure, non-JSON error page, etc). */
export class ApiError extends Error {
  readonly status: number | null;
  readonly fieldErrors: { field: string; message: string }[];
  readonly raw: ApiErrorResponse | null;

  constructor(message: string, status: number | null, fieldErrors: { field: string; message: string }[] = [], raw: ApiErrorResponse | null = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.raw = raw;
  }
}

/** Invoked whenever a 401 is received on an authenticated request, so AuthContext can
 * clear session state and redirect to /login without this module importing React. */
type UnauthorizedHandler = () => void;
let unauthorizedHandler: UnauthorizedHandler | null = null;
export function registerUnauthorizedHandler(handler: UnauthorizedHandler): void {
  unauthorizedHandler = handler;
}

export const apiClient = axios.create({
  baseURL: `${BASE_URL}${VERSION_PATH}`,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    const status = error.response?.status ?? null;
    const body = error.response?.data ?? null;

    if (status === 401) {
      setStoredToken(null);
      unauthorizedHandler?.();
    }

    const message =
      body?.message ??
      (status === null
        ? 'Could not reach the server. Check your connection and that the backend is running.'
        : `Request failed (${status}).`);

    return Promise.reject(new ApiError(message, status, body?.fieldErrors ?? [], body));
  },
);
