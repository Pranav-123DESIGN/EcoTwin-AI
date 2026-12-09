import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:8000/api/v1`;

export const TAB_PORTAL_KEY = 'ecotwin_tab_portal';

export const PORTAL_STORAGE = {
  student: {
    tokenKey: 'ecotwin_student_token',
    userKey: 'ecotwin_student_user',
  },
  teacher: {
    tokenKey: 'ecotwin_teacher_token',
    userKey: 'ecotwin_teacher_user',
  },
};

export const getPortalFromPath = (pathname = window.location.pathname) =>
  pathname.startsWith('/teacher') ? 'teacher' : 'student';

export const isAuthRoutePath = (pathname = window.location.pathname) =>
  pathname === '/login' ||
  pathname.startsWith('/teacher/login') ||
  pathname.startsWith('/teacher/register');

export const getTabPortal = () => {
  const val = sessionStorage.getItem(TAB_PORTAL_KEY);
  return val === 'student' || val === 'teacher' ? val : null;
};

export const setTabPortal = (portal) => {
  if (portal === 'student' || portal === 'teacher') {
    sessionStorage.setItem(TAB_PORTAL_KEY, portal);
  }
};

export const clearTabPortal = () => {
  sessionStorage.removeItem(TAB_PORTAL_KEY);
};

export const getStoredAuth = (portal) => {
  const keys = PORTAL_STORAGE[portal];
  if (!keys) return null;
  const token = localStorage.getItem(keys.tokenKey);
  const rawUser = localStorage.getItem(keys.userKey);
  if (!token || !rawUser) return null;
  try {
    const user = JSON.parse(rawUser);
    if (!user || user.role !== portal) return null;
    return { token, user };
  } catch {
    return null;
  }
};

export const setStoredAuth = (portal, token, user) => {
  const keys = PORTAL_STORAGE[portal];
  if (!keys) return;
  localStorage.setItem(keys.tokenKey, token);
  localStorage.setItem(keys.userKey, JSON.stringify(user));
  setTabPortal(portal);
};

export const clearStoredAuth = (portal) => {
  const keys = PORTAL_STORAGE[portal];
  if (keys) {
    localStorage.removeItem(keys.tokenKey);
    localStorage.removeItem(keys.userKey);
  }
  if (getTabPortal() === portal) {
    clearTabPortal();
  }
};

export const clearLegacyAuth = () => {
  localStorage.removeItem('ecotwin_token');
  localStorage.removeItem('ecotwin_user');
};

/**
 * Resolve which portal session applies to the current browser tab and URL.
 * - Tab-scoped portal (sessionStorage) takes priority for authenticated tabs.
 * - Login/register routes never inherit the opposite role's session.
 * - Protected routes bind to the route's portal if authenticated, or fall back
 *   to an active opposite-role session so ProtectedRoute can show Access Denied.
 */
export const resolveActivePortal = (pathname = window.location.pathname) => {
  const tabPortal = getTabPortal();

  if (pathname === '/login') {
    if (tabPortal === 'student' && getStoredAuth('student')) return 'student';
    return 'student';
  }

  if (pathname.startsWith('/teacher/login') || pathname.startsWith('/teacher/register')) {
    if (tabPortal === 'teacher' && getStoredAuth('teacher')) return 'teacher';
    return 'teacher';
  }

  if (tabPortal && getStoredAuth(tabPortal)) {
    return tabPortal;
  }

  if (pathname.startsWith('/teacher')) {
    if (getStoredAuth('teacher')) return 'teacher';
    if (getStoredAuth('student')) return 'student';
    return 'teacher';
  }

  if (pathname === '/') {
    if (getStoredAuth('student') && !getStoredAuth('teacher')) return 'student';
    return 'student';
  }

  if (getStoredAuth('student')) return 'student';
  if (getStoredAuth('teacher')) return 'teacher';
  return 'student';
};

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auto-inject portal-scoped JWT token into headers
client.interceptors.request.use((config) => {
  const url = config.url || '';
  const isPublicAuthRequest =
    url.startsWith('/auth/login') ||
    url.startsWith('/auth/register') ||
    url.startsWith('/auth/clerk-login');

  if (!isPublicAuthRequest && !config.headers.Authorization) {
    const portal = resolveActivePortal(window.location.pathname);
    const stored = getStoredAuth(portal);
    if (stored?.token) {
      config.headers.Authorization = `Bearer ${stored.token}`;
    }
  }
  return config;
}, (error) => Promise.reject(error));

// Global response error handler
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const currentPath = window.location.pathname;
      const reqUrl = error.config?.url || '';
      const isLoginAttempt =
        reqUrl.startsWith('/auth/login') ||
        reqUrl.startsWith('/auth/register') ||
        reqUrl.startsWith('/auth/clerk-login');

      if (!isLoginAttempt && !isAuthRoutePath(currentPath)) {
        const portal = getTabPortal() || getPortalFromPath(currentPath);
        clearStoredAuth(portal);
        if (portal === 'teacher') {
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
