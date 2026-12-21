/**
 * Reads the audience from an access token, for the sign-in check on the Account screen.
 * This does not verify the token. Only the API can decide whether to trust one.
 */
export function readAudience(token: string): string[] {
  const payload = token.split('.')[1];
  if (!payload) return [];
  try {
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const claims: unknown = JSON.parse(atob(base64));
    if (typeof claims !== 'object' || claims === null || !('aud' in claims)) return [];
    const audiences: unknown[] = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    return audiences.filter((aud): aud is string => typeof aud === 'string');
  } catch {
    return [];
  }
}
