import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL,
  timeout: 65000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('easyracha_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    if (status === 401 && !url.includes('/auth/login') && !url.includes('/auth/register')) {
      localStorage.removeItem('easyracha_token');
      window.dispatchEvent(new Event('easyracha:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export default api;
