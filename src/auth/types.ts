export interface SignedInUser {
  id: string;
  name: string;
  email?: string;
}

/** Auth0 connection names for the sign-in methods that are switched on. */
export type SignInMethod = 'google-oauth2' | 'email';

export interface AuthClient {
  /** Finishes a sign-in if this page load is a callback, then returns the current user. */
  start(): Promise<SignedInUser | null>;
  signIn(method: SignInMethod): Promise<void>;
  signOut(): Promise<void>;
  getAccessToken(): Promise<string>;
}
