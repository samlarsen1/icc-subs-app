import { useFocusEffect } from 'expo-router';
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';

import { authClient } from '@/auth/auth-client';
import { errorMessage } from '@/auth/auth-context';
import type { SignedInUser } from '@/auth/types';
import { Button, ErrorNote, Screen } from '@/components/ui';

import { createDemoApi, type DemoApi } from './demo-api';
import { apiUrl, createServerApi } from './server-api';
import type { Account, ServerApi } from './types';

interface Session {
  api: DemoApi;
  /** The real API, once EXPO_PUBLIC_API_URL is set. */
  server?: ServerApi;
  /** The caller's account in the real API. */
  account?: Account;
  coachView: boolean;
  setCoachView: (on: boolean) => void;
}

const SessionContext = createContext<Session | null>(null);

function createApis(user: SignedInUser) {
  const server = apiUrl ? createServerApi(apiUrl, () => authClient.getAccessToken()) : undefined;
  const api = createDemoApi(localStorage, user.id, user.name, { server });
  return { api, server };
}

export function SessionProvider({ user, children }: { user: SignedInUser; children: ReactNode }) {
  const [{ api, server }] = useState(() => createApis(user));
  const [account, setAccount] = useState<Account>();
  const [error, setError] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const [coachView, setCoachView] = useState(false);

  useEffect(() => {
    let active = true;
    server?.getMe().then(
      (me) => {
        if (active) setAccount(me);
      },
      (reason: unknown) => {
        if (active) setError(errorMessage(reason));
      },
    );
    return () => {
      active = false;
    };
  }, [server, attempt]);

  if (server && !account) {
    const retry = () => {
      setError(undefined);
      setAttempt(attempt + 1);
    };
    return (
      <Screen title="Subs" subtitle={error ? 'Your account could not be opened' : 'Loading'}>
        <ErrorNote message={error} />
        {error ? <Button label="Try again" onPress={retry} /> : null}
        {error ? <Button label="Sign out" outline onPress={() => authClient.signOut()} /> : null}
      </Screen>
    );
  }
  return (
    <SessionContext value={{ api, server, account, coachView, setCoachView }}>
      {children}
    </SessionContext>
  );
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
