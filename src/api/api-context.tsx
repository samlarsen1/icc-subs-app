import { useFocusEffect } from 'expo-router';
import { createContext, use, useCallback, useState, type ReactNode } from 'react';

import { errorMessage } from '@/auth/auth-context';
import type { SignedInUser } from '@/auth/types';

import { createDemoApi, type DemoApi } from './demo-api';

interface Session {
  api: DemoApi;
  coachView: boolean;
  setCoachView: (on: boolean) => void;
}

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ user, children }: { user: SignedInUser; children: ReactNode }) {
  const [api] = useState(() => createDemoApi(localStorage, user.id, user.name));
  const [coachView, setCoachView] = useState(false);
  return <SessionContext value={{ api, coachView, setCoachView }}>{children}</SessionContext>;
}

export function useSession(): Session {
  const session = use(SessionContext);
  if (!session) throw new Error('useSession needs a signed-in user');
  return session;
}

interface Loaded<T> {
  data?: T;
  error?: string;
  reload: () => void;
}

/** Loads data each time the screen is shown. Pass a `load` that is stable between renders. */
export function useLoad<T>(load: () => Promise<T>): Loaded<T> {
  const [result, setResult] = useState<{ data?: T; error?: string }>({});
  const reload = useCallback(() => {
    load().then(
      (data) => setResult({ data }),
      (error: unknown) => setResult({ error: errorMessage(error) }),
    );
  }, [load]);
  useFocusEffect(reload);
  return { ...result, reload };
}
