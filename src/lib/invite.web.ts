import { findClubCode } from './club-code';

const KEY = 'subs.invite';

/** Pages are also rendered at build time, without a browser. */
const inBrowser = typeof window !== 'undefined';

// Runs as the page loads, before anything can navigate away: signing in leaves the site and
// comes back to a different page.
if (inBrowser && window.location.pathname.replace(/\/$/, '') === '/join') {
  const code = findClubCode(window.location.hash.slice(1));
  if (code) sessionStorage.setItem(KEY, code);
}

/** Whether someone came by an invite link that has not been used yet. */
export const hasInvite = () => inBrowser && sessionStorage.getItem(KEY) !== null;

/** The code from the invite link, once. */
export function takeInvite(): string | undefined {
  const code = sessionStorage.getItem(KEY) ?? undefined;
  sessionStorage.removeItem(KEY);
  return code;
}

export const site = inBrowser ? window.location.origin : undefined;

export const copyText = (text: string) => navigator.clipboard.writeText(text);
