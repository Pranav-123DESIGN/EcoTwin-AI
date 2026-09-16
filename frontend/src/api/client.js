import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:8000/api/v1`;

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auto-inject JWT token into headers if present
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('ecotwin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

// Global response error handler
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const currentPath = window.location.pathname;
      if (!currentPath.includes('/login') && !currentPath.includes('/register')) {
        localStorage.removeItem('ecotwin_token');
        localStorage.removeItem('ecotwin_user');
        if (currentPath.startsWith('/teacher')) {
          window.location.href = '/teacher/login';
        } else {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);

  }
);

export default client;
