import { Auth0Client, type ICache } from '@auth0/auth0-spa-js';

import { authConfig } from './config';
import type { AuthClient, SignedInUser } from './types';

const PREFIX = 'subs.auth.';

/** Keeps tokens for this tab only: a refresh stays signed in, closing the tab does not. */
const tabCache: ICache = {
  set(key, entry) {
    sessionStorage.setItem(PREFIX + key, JSON.stringify(entry));
  },
  get<T>(key: string) {
    const stored = sessionStorage.getItem(PREFIX + key);
    return stored ? (JSON.parse(stored) as T) : undefined;
  },
  remove(key) {
    sessionStorage.removeItem(PREFIX + key);
  },
  allKeys() {
    return Object.keys(sessionStorage)
      .filter((key) => key.startsWith(PREFIX))
      .map((key) => key.slice(PREFIX.length));
  },
};

let client: Auth0Client | undefined;

// Created on first use, because pages are also rendered at build time without a browser.
function getClient(): Auth0Client {
  client ??= new Auth0Client({
    domain: authConfig.domain,
    clientId: authConfig.clientId,
    cache: tabCache,
    authorizationParams: {
      audience: authConfig.audience,
      redirect_uri: `${window.location.origin}/callback`,
      scope: 'openid profile email',
    },
  });
  return client;
}

async function start(): Promise<SignedInUser | null> {
  const params = new URLSearchParams(window.location.search);
  const isCallback =
    window.location.pathname.replace(/\/$/, '') === '/callback' &&
    params.has('state') &&
    (params.has('code') || params.has('error'));
  if (isCallback) {
    try {
      await getClient().handleRedirectCallback();
    } finally {
      // The code works once, so a refresh must not try it again.
      window.history.replaceState(window.history.state, '', '/callback');
    }
  }
  const user = await getClient().getUser();
  if (!user?.sub) return null;
  return { id: user.sub, name: user.name ?? user.email ?? 'Member', email: user.email };
}

let started: Promise<SignedInUser | null> | undefined;

export const authClient: AuthClient = {
  start: () => (started ??= start()),
  signIn: (method) =>
    getClient().loginWithRedirect({ authorizationParams: { connection: method } }),
  signOut: () => getClient().logout({ logoutParams: { returnTo: window.location.origin } }),
  getAccessToken: async () => {
    const token = await getClient().getTokenSilently();
    if (!token) throw new Error('No access token. Sign out and sign in again.');
    return token;
  },
};
