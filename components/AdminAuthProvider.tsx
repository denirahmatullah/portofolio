'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

interface AdminAuthContextValue {
  token: string | null;
  username: string | null;
  setSession: (token: string, username: string) => void;
  clearSession: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // Keep Bearer session token strictly in JS/React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);

  const setSession = useCallback((nextToken: string, nextUser: string) => {
    setToken(nextToken);
    setUsername(nextUser);
  }, []);

  const clearSession = useCallback(() => {
    setToken(null);
    setUsername(null);
  }, []);

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      token,
      username,
      setSession,
      clearSession,
    }),
    [token, username, setSession, clearSession],
  );

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  }
  return ctx;
}
