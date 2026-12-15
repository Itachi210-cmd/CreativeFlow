import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'cf_token';

const rawApiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '');

if (import.meta.env.PROD && !rawApiUrl) {
  throw new Error('VITE_API_URL environment variable is required in production.');
}

const apiClient = axios.create({
  baseURL: import.meta.env.PROD ? rawApiUrl : rawApiUrl || '/api',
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
