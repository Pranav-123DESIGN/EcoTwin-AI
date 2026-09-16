import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi, twinApi } from '../api/api';
import { useUser, useClerk } from '@clerk/clerk-react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('ecotwin_token'));
  const [digitalTwin, setDigitalTwin] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const { isSignedIn, user: clerkUser, isLoaded: isClerkLoaded } = useUser();
  const { signOut: clerkSignOut } = useClerk();

  const refreshTwin = async () => {
    if (user?.role === 'student' || (!user && localStorage.getItem('ecotwin_user')?.includes('student'))) {
      try {
        const res = await twinApi.getTwin();
        setDigitalTwin(res.data);
      } catch (err) {
        console.error('Failed to fetch digital twin:', err);
      }
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('ecotwin_token');
      const savedUser = localStorage.getItem('ecotwin_user');
      
      if (savedToken && savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          setUser(parsed);
          setToken(savedToken);
          if (parsed.role === 'student') {
            const twinRes = await twinApi.getTwin();
            setDigitalTwin(twinRes.data);
          }
        } catch (err) {
          console.error('Session restore failed:', err);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  useEffect(() => {
    if (isClerkLoaded && isSignedIn && clerkUser && !token) {
      const handleClerkLogin = async () => {
        try {
          const res = await authApi.clerkLogin({
            email: clerkUser.primaryEmailAddress.emailAddress,
            name: clerkUser.fullName || clerkUser.firstName || 'Student'
          });
          
          const { access_token, role, user_id, name } = res.data;
          
          const userData = { id: user_id, role, name, email: clerkUser.primaryEmailAddress.emailAddress };
          localStorage.setItem('ecotwin_token', access_token);
          localStorage.setItem('ecotwin_user', JSON.stringify(userData));
          
          setUser(userData);
          setToken(access_token);

          if (role === 'student') {
            try {
              const twinRes = await twinApi.getTwin();
              setDigitalTwin(twinRes.data);
            } catch (e) {
              console.error(e);
            }
          }
        } catch (err) {
          console.error('Clerk backend login failed:', err);
          clerkSignOut();
          alert(err.response?.data?.detail || "Login failed");
        }
      };
      handleClerkLogin();
    }
  }, [isClerkLoaded, isSignedIn, clerkUser, token, clerkSignOut]);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    const { access_token, role, user_id, name } = res.data;
    
    const userData = { id: user_id, role, name, email };
    localStorage.setItem('ecotwin_token', access_token);
    localStorage.setItem('ecotwin_user', JSON.stringify(userData));
    
    setUser(userData);
    setToken(access_token);

    if (role === 'student') {
      try {
        const twinRes = await twinApi.getTwin();
        setDigitalTwin(twinRes.data);
      } catch (e) {
        console.error(e);
      }
    }
    return userData;
  };

  const register = async (name, email, password, role = 'student', interests = []) => {
    const res = await authApi.register({ name, email, password, role, interests });
    const { access_token, user_id } = res.data;
    
    const userData = { id: user_id, role, name, email };
    localStorage.setItem('ecotwin_token', access_token);
    localStorage.setItem('ecotwin_user', JSON.stringify(userData));
    
    setUser(userData);
    setToken(access_token);

    if (role === 'student') {
      try {
        const twinRes = await twinApi.getTwin();
        setDigitalTwin(twinRes.data);
      } catch (e) {
        console.error(e);
      }
    }
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('ecotwin_token');
    localStorage.removeItem('ecotwin_user');
    setUser(null);
    setToken(null);
    setDigitalTwin(null);
    clerkSignOut();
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
      isAuthenticated: !!token,
      loading: loading || !isClerkLoaded
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
