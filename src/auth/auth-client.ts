import type { AuthClient } from './types';

/** iOS and Android sign-in arrives with the store apps in phase 3. */
export const authClient: AuthClient = {
  start: async () => null,
  signIn: async () => {
    throw new Error('Sign-in only works on the web for now.');
  },
  signOut: async () => undefined,
  getAccessToken: async () => {
    throw new Error('Sign-in only works on the web for now.');
  },
};
