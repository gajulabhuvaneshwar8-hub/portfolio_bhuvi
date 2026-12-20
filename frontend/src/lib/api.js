const RAW_API_BASE = import.meta.env.VITE_API_URL || '';
export const API_BASE = RAW_API_BASE.replace(/\/+$/, '');

function isLocalHostname(hostname) {
  return hostname === 'localhost' || hostname === '127.0.0.1';
}

function assertProductionApiConfig() {
  if (typeof window === 'undefined' || !import.meta.env.PROD) return;
  if (isLocalHostname(window.location.hostname)) return;

  if (!API_BASE) {
    throw new ApiError(
      'Backend API URL (VITE_API_URL) is not configured for this production deployment.',
      503
    );
  }
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(API_BASE)) {
    throw new ApiError(
      'Invalid production configuration: VITE_API_URL must point to your public HTTPS backend.',
      503
    );
  }
}

export function resolveMediaUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) {
    return path;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE}${normalized}`;
}

export class ApiError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest(endpoint, options = {}) {
  assertProductionApiConfig();

  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${API_BASE}${path}`;

  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  };

  const response = await fetch(url, {
    credentials: 'include',
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  if (path.startsWith('/api/') && contentType.includes('text/html')) {
    throw new ApiError(
      'Received HTML instead of JSON from the API endpoint. Verify VITE_API_URL.',
      502
    );
  }

  const payload = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : await response.text().catch(() => null);

  if (!response.ok) {
    let message = 'Request failed. Please try again.';
    if (payload && typeof payload === 'object') {
      if (typeof payload.detail === 'string') {
        message = payload.detail;
      } else if (Array.isArray(payload.detail) && payload.detail.length > 0) {
        message = payload.detail
          .map((item) => item?.msg || JSON.stringify(item))
          .join('; ');
      } else if (typeof payload.message === 'string') {
        message = payload.message;
      }
    } else if (typeof payload === 'string' && payload.trim()) {
      message = payload;
    }
    throw new ApiError(message, response.status, payload);
  }

  return payload;
}
