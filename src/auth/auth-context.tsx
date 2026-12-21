import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { authClient } from './auth-client';
import { missingSettings } from './config';
import type { SignedInUser } from './types';

type AuthState =
  | { status: 'loading' }
  | { status: 'signed-out'; error?: string }
  | { status: 'signed-in'; user: SignedInUser };

const AuthContext = createContext<AuthState>({ status: 'loading' });

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong.';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading' });

  useEffect(() => {
    if (missingSettings.length > 0) return;
    let active = true;
    authClient.start().then(
      (user) => {
        if (active) setState(user ? { status: 'signed-in', user } : { status: 'signed-out' });
      },
      (error: unknown) => {
        if (active) setState({ status: 'signed-out', error: errorMessage(error) });
      },
    );
    return () => {
      active = false;
    };
  }, []);

  return <AuthContext value={state}>{children}</AuthContext>;
}

export function useAuth(): AuthState {
  return use(AuthContext);
}
