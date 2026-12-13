import { useCallback, useMemo, useRef, useState } from 'react';
import { getCachedCurrentUser, getCurrentUser } from '../api/user.api.js';
import { AuthContext } from './contexts.js';

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(() => getCachedCurrentUser());
  const [status, setStatus] = useState('idle'); // 'idle' | 'checking' | 'authenticated' | 'unauthenticated'
  const inFlightRef = useRef(null);

  const setUser = useCallback((nextUser) => {
    setUserState(nextUser || null);
    setStatus(nextUser ? 'authenticated' : 'unauthenticated');
  }, []);

  const clearAuth = useCallback(() => {
    setUserState(null);
    setStatus('unauthenticated');
  }, []);

  const refreshUser = useCallback(async ({ force = false } = {}) => {
    if (!force && inFlightRef.current) {
      return inFlightRef.current;
    }

    setStatus((prev) => (prev === 'authenticated' ? prev : 'checking'));

    const promise = getCurrentUser()
      .then((res) => {
        const fetchedUser = res?.user || null;
        setUserState(fetchedUser);
        setStatus(fetchedUser ? 'authenticated' : 'unauthenticated');
        return fetchedUser;
      })
      .catch(() => {
        setUserState(null);
        setStatus('unauthenticated');
        return null;
      })
      .finally(() => {
        inFlightRef.current = null;
      });

    inFlightRef.current = promise;
    return promise;
  }, []);

  const value = useMemo(
    () => ({
      user,
      status,
      loading: status === 'checking',
      refreshUser,
      setUser,
      clearAuth,
    }),
    [user, status, refreshUser, setUser, clearAuth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
