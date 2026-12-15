import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'cf_token';

export function resolveApiBaseUrl() {
  const raw = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

  if (!raw) {
    if (import.meta.env.PROD) {
      console.error(
        '[CreativeFlow] VITE_API_URL is missing in production. Set VITE_API_URL=https://<your-backend>.onrender.com/api and trigger a clean rebuild.'
      );
      return '';
    }
    return '/api';
  }

  return raw.endsWith('/api') ? raw : `${raw}/api`;
}

const apiClient = axios.create({
  baseURL: resolveApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';

    if (status === 401 && !requestUrl.includes('/auth/login')) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.dispatchEvent(new Event('cf:unauthorized'));
    }

    return Promise.reject(error);
  }
);

export default apiClient;
