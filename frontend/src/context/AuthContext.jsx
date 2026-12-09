import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi, twinApi } from '../api/api';
import {
  clearLegacyAuth,
  clearStoredAuth,
  clearTabPortal,
  getPortalFromPath,
  getStoredAuth,
  getTabPortal,
  isAuthRoutePath,
  resolveActivePortal,
  setStoredAuth,
  setTabPortal,
} from '../api/client';
import { useUser, useClerk } from '@clerk/clerk-react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [digitalTwin, setDigitalTwin] = useState(null);
  const [loading, setLoading] = useState(true);

  const { isSignedIn, user: clerkUser, isLoaded: isClerkLoaded } = useUser();
  const { signOut: clerkSignOut } = useClerk();

  const refreshTwin = useCallback(async () => {
    const activePortal = getTabPortal() || getPortalFromPath(window.location.pathname);
    const studentAuth = getStoredAuth('student');
    if (activePortal === 'student' && studentAuth?.token) {
      try {
        const res = await twinApi.getTwin();
        setDigitalTwin(res.data);
        return res.data;
      } catch (err) {
        console.error('Failed to fetch digital twin:', err);
      }
    }
    return null;
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      clearLegacyAuth();

      const pathname = window.location.pathname;
      const portal = resolveActivePortal(pathname);
      const stored = getStoredAuth(portal);

      if (stored) {
        try {
          const meRes = await authApi.getMe();
          const verifiedUser = {
            id: meRes.data.id,
            role: meRes.data.role,
            name: meRes.data.name,
            email: meRes.data.email,
          };

          if (verifiedUser.role !== portal) {
            clearStoredAuth(portal);
          } else {
            setStoredAuth(portal, stored.token, verifiedUser);
            // Only lock tab portal to route portal when roles match or tab already has a portal
            if (!isAuthRoutePath(pathname) && !getTabPortal()) {
              setTabPortal(verifiedUser.role);
            }
            setUser(verifiedUser);
            setToken(stored.token);

            if (verifiedUser.role === 'student') {
              try {
                const twinRes = await twinApi.getTwin();
                setDigitalTwin(twinRes.data);
              } catch (e) {
                console.error('Failed to restore digital twin:', e);
              }
            } else {
              setDigitalTwin(null);
            }
          }
        } catch (err) {
          console.error('Session restore failed:', err);
          if (err.response?.status === 401 || err.response?.status === 403) {
            clearStoredAuth(portal);
          }
          setUser(null);
          setToken(null);
          setDigitalTwin(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  useEffect(() => {
    const pathname = window.location.pathname;
    const isTeacherPath = pathname.startsWith('/teacher');
    const existingStudent = getStoredAuth('student');

    if (isClerkLoaded && isSignedIn && clerkUser && !isTeacherPath && !existingStudent && !token) {
      const handleClerkLogin = async () => {
        try {
          const res = await authApi.clerkLogin({
            email: clerkUser.primaryEmailAddress.emailAddress,
            name: clerkUser.fullName || clerkUser.firstName || 'Student',
          });

          const { access_token, role, user_id, name } = res.data;
          if (role !== 'student') {
            clerkSignOut();
            return;
          }

          const userData = {
            id: user_id,
            role,
            name,
            email: clerkUser.primaryEmailAddress.emailAddress,
          };
          setStoredAuth('student', access_token, userData);
          setUser(userData);
          setToken(access_token);

          try {
            const twinRes = await twinApi.getTwin();
            setDigitalTwin(twinRes.data);
          } catch (e) {
            console.error(e);
          }
        } catch (err) {
          console.error('Clerk backend login failed:', err);
          clerkSignOut();
          alert(err.response?.data?.detail || 'Login failed');
        }
      };
      handleClerkLogin();
    }
  }, [isClerkLoaded, isSignedIn, clerkUser, token, clerkSignOut]);

  const login = async (email, password, expectedRole = null) => {
    const res = await authApi.login({ email, password });
    const { access_token, role, user_id, name } = res.data;

    if (expectedRole && role !== expectedRole) {
      if (expectedRole === 'student') {
        throw new Error('This is an instructor account. Please sign in via the Faculty / Teacher Portal.');
      }
      throw new Error('This is a student account. Please sign in via the Student Login portal.');
    }

    const userData = { id: user_id, role, name, email };
    setStoredAuth(role, access_token, userData);

    setUser(userData);
    setToken(access_token);

    if (role === 'student') {
      try {
        const twinRes = await twinApi.getTwin();
        setDigitalTwin(twinRes.data);
      } catch (e) {
        console.error(e);
      }
    } else {
      setDigitalTwin(null);
    }
    return userData;
  };

  const register = async (name, email, password, role = 'student', interests = []) => {
    const res = await authApi.register({ name, email, password, role, interests });
    const { access_token, user_id, role: registeredRole } = res.data;

    const userData = { id: user_id, role: registeredRole, name, email };
    setStoredAuth(registeredRole, access_token, userData);

    setUser(userData);
    setToken(access_token);

    if (registeredRole === 'student') {
      try {
        const twinRes = await twinApi.getTwin();
        setDigitalTwin(twinRes.data);
      } catch (e) {
        console.error(e);
      }
    } else {
      setDigitalTwin(null);
    }
    return userData;
  };

  const logout = (targetRole = null) => {
    const portalToClear = targetRole || user?.role || getTabPortal() || getPortalFromPath(window.location.pathname);
    clearStoredAuth(portalToClear);
    clearTabPortal();
    setUser(null);
    setToken(null);
    setDigitalTwin(null);
    if (isSignedIn) {
      clerkSignOut();
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      digitalTwin,
      refreshTwin,
      login,
      register,
      logout,
      isAuthenticated: !!token && !!user,
      loading: loading || !isClerkLoaded,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
