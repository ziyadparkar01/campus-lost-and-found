import type { ApiError, CsrfTokenDto } from '../types/api';

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') ?? '';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code?: string;
  public readonly fieldErrors?: Record<string, string>;
  public readonly apiError?: ApiError;

  constructor(
    message: string,
    status: number,
    code?: string,
    fieldErrors?: Record<string, string>,
    apiError?: ApiError,
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
    this.apiError = apiError;
  }
}

export function resolveApiUrl(path: string): string {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalized}`;
}

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const cookies = document.cookie ? document.cookie.split('; ') : [];
  for (const cookie of cookies) {
    const eqIdx = cookie.indexOf('=');
    if (eqIdx === -1) continue;
    const key = decodeURIComponent(cookie.slice(0, eqIdx));
    if (key === name) {
      return decodeURIComponent(cookie.slice(eqIdx + 1));
    }
  }
  return null;
}

let cachedCsrf: CsrfTokenDto | null = null;
let csrfPromise: Promise<CsrfTokenDto> | null = null;

export async function ensureCsrfToken(forceRefresh = false): Promise<CsrfTokenDto> {
  const cookieToken = getCookie('XSRF-TOKEN');
  if (!forceRefresh && cookieToken) {
    return {
      token: cookieToken,
      headerName: cachedCsrf?.headerName || 'X-XSRF-TOKEN',
    };
  }

  if (!forceRefresh && cachedCsrf?.token) {
    return cachedCsrf;
  }

  if (!csrfPromise || forceRefresh) {
    csrfPromise = fetch(resolveApiUrl('/api/auth/csrf'), {
      method: 'GET',
      credentials: 'include',
      headers: {
        Accept: 'application/json',
      },
    })
      .then(async (res) => {
        if (!res.ok) {
          throw new ApiClientError('Failed to obtain CSRF protection token', res.status);
        }
        const data = (await res.json()) as CsrfTokenDto;
        cachedCsrf = {
          token: getCookie('XSRF-TOKEN') || data.token,
          headerName: data.headerName || 'X-XSRF-TOKEN',
        };
        return cachedCsrf;
      })
      .finally(() => {
        csrfPromise = null;
      });
  }

  return csrfPromise;
}

export function clearCachedCsrfToken(): void {
  cachedCsrf = null;
}

async function parseErrorResponse(response: Response): Promise<ApiClientError> {
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      const payload = (await response.json()) as Partial<ApiError>;
      const message =
        payload.message ||
        payload.error ||
        `Request failed with status ${response.status}`;
      return new ApiClientError(
        message,
        payload.status ?? response.status,
        payload.code,
        payload.fieldErrors,
        payload as ApiError,
      );
    } catch {
      // Fallback below if JSON parsing fails
    }
  }

  return new ApiClientError(
    response.statusText || `Request failed with status ${response.status}`,
    response.status,
  );
}

export interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const isMutating = MUTATING_METHODS.has(method);

  const execute = async (forceCsrfRefresh: boolean): Promise<Response> => {
    const headers = new Headers(options.headers);
    if (!headers.has('Accept')) {
      headers.set('Accept', 'application/json');
    }

    let requestBody: BodyInit | undefined;
    if (options.body instanceof FormData) {
      requestBody = options.body;
    } else if (options.body !== undefined) {
      if (!headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      requestBody =
        typeof options.body === 'string'
          ? options.body
          : JSON.stringify(options.body);
    }

    if (isMutating) {
      const csrf = await ensureCsrfToken(forceCsrfRefresh);
      headers.set(csrf.headerName || 'X-XSRF-TOKEN', csrf.token);
    }

    return fetch(resolveApiUrl(path), {
      ...options,
      method,
      headers,
      body: requestBody,
      credentials: 'include',
    });
  };

  let response: Response;
  try {
    response = await execute(false);
    if (isMutating && response.status === 403) {
      clearCachedCsrfToken();
      response = await execute(true);
    }
  } catch (err) {
    if (err instanceof ApiClientError) {
      throw err;
    }
    throw new ApiClientError(
      'Unable to reach CampusConnect server. Please check your connection and try again.',
      0,
      'NETWORK_ERROR',
    );
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return (await response.json()) as T;
  }

  throw new ApiClientError(
    'Backend API is not connected or returned an unexpected response. Verify VITE_API_BASE_URL.',
    response.status || 502,
    'INVALID_API_RESPONSE',
  );
}
