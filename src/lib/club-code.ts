const mixed = (text: string) => /\d/.test(text) && /[a-z]/i.test(text);

/**
 * Finds the club code in whatever was typed or pasted, such as the whole WhatsApp message or the
 * link in it. Undefined until there is something that looks like a code. The API checks it.
 */
export function findClubCode(text: string): string | undefined {
  const [, linked] = /\/join#([0-9a-z]{4}-?[0-9a-z]{4})(?![0-9a-z])/i.exec(text) ?? [];
  const candidates = text.match(/(?<![0-9a-z])[0-9a-z]{4}[-‐‑–—]?[0-9a-z]{4}(?![0-9a-z])/gi) ?? [];
  const code = (linked ?? candidates.find(mixed))?.replace(/[^0-9a-z]/gi, '').toUpperCase();
  return code && `${code.slice(0, 4)}-${code.slice(4)}`;
}

/** The part after # never reaches a server, so the code stays out of logs. */
export const inviteLink = (site: string, code: string) => `${site}/join#${code}`;

/** What an admin sends to the parents' group. Pasting all of it into the box also works. */
export function inviteMessage(code: string, site?: string): string {
  const link = site ? `\n\nTap this link and sign in:\n${inviteLink(site, code)}` : '';
  return `Join Ickleford CC on Subs to pay for training.${link}\n\nIf it asks for the club code, it is: ${code}`;
}

/** Seconds, as someone would say it. */
export function sayWait(seconds: number): string {
  const [count, unit] = seconds < 60 ? [seconds, 'second'] : [Math.ceil(seconds / 60), 'minute'];
  return `${count} ${unit}${count === 1 ? '' : 's'}`;
}
