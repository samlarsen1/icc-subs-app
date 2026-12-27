import { useFocusEffect } from 'expo-router';
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';

import { authClient } from '@/auth/auth-client';
import { errorMessage } from '@/auth/auth-context';
import type { SignedInUser } from '@/auth/types';
import { Button, ErrorNote, Screen } from '@/components/ui';

import { createDemoApi, type DemoApi } from './demo-api';
import { apiUrl, createServerApi } from './server-api';
import type { Account, ServerApi, SubsApi } from './types';

interface Session {
  /** The real API once EXPO_PUBLIC_API_URL is set, and sample data until then. */
  api: SubsApi;
  server?: ServerApi;
  /** The caller's account in the real API. */
  account?: Account;
  /** Whether to show the coach screens. The API checks the caller's role itself. */
  coachView: boolean;
  /** Only when running on sample data. */
  demo?: { api: DemoApi; setCoachView: (on: boolean) => void };
}

const SessionContext = createContext<Session | null>(null);

function createApis(user: SignedInUser) {
  if (apiUrl) return { server: createServerApi(apiUrl, () => authClient.getAccessToken()) };
  return { sample: createDemoApi(localStorage, user.id, user.name) };
}

export function SessionProvider({ user, children }: { user: SignedInUser; children: ReactNode }) {
  const [{ server, sample }] = useState(() => createApis(user));
  const [account, setAccount] = useState<Account>();
  const [error, setError] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const [sampleCoach, setCoachView] = useState(false);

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
  const session: Session = server
    ? { api: server, server, account, coachView: Boolean(account?.roles.length) }
    : { api: sample, coachView: sampleCoach, demo: { api: sample, setCoachView } };
  return <SessionContext value={session}>{children}</SessionContext>;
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
