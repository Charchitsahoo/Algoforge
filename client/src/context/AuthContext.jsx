import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore the session from the httpOnly cookie on first load
  useEffect(() => {
    api('/auth/me')
      .then((d) => setUser(d.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const register = useCallback(async (form) => {
    const d = await api('/auth/register', { method: 'POST', body: form });
    setUser(d.user);
    return d.user;
  }, []);

  const login = useCallback(async (form) => {
    const d = await api('/auth/login', { method: 'POST', body: form });
    setUser(d.user);
    return d.user;
  }, []);

  const loginWithGoogle = useCallback(async (credential) => {
    const d = await api('/auth/google', { method: 'POST', body: { credential } });
    setUser(d.user);
    return d.user;
  }, []);

  const logout = useCallback(async () => {
    await api('/auth/logout', { method: 'POST' }).catch(() => {});
    window.google?.accounts?.id?.disableAutoSelect();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, register, login, loginWithGoogle, logout }),
    [user, loading, register, login, loginWithGoogle, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
