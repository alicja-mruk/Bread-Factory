import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { queryClient } from '@/api/query';
import { supabase } from '@/lib/supabase';

type AuthValue = { session: Session | null; loading: boolean };

const AuthContext = createContext<AuthValue>({ session: null, loading: true });

type AuthProviderProps = { children: ReactNode };

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let userId: string | null | undefined;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        userId ??= data.session?.user.id ?? null;
        setSession(data.session);
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      const nextId = next?.user.id ?? null;
      if (userId !== undefined && userId !== nextId) queryClient.clear();
      userId = nextId;
      setSession(next);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  return <AuthContext.Provider value={{ session, loading }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
