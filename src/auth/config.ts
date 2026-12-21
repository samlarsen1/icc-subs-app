export interface AuthConfig {
  domain: string;
  clientId: string;
  audience: string;
}

/** Expo only inlines EXPO_PUBLIC_ variables that are written out in full like this. */
const values = {
  EXPO_PUBLIC_AUTH0_DOMAIN: process.env.EXPO_PUBLIC_AUTH0_DOMAIN,
  EXPO_PUBLIC_AUTH0_CLIENT_ID: process.env.EXPO_PUBLIC_AUTH0_CLIENT_ID,
  EXPO_PUBLIC_AUTH0_AUDIENCE: process.env.EXPO_PUBLIC_AUTH0_AUDIENCE,
};

/** Names of the settings that have no value. */
export const missingSettings: string[] = Object.entries(values)
  .filter(([, value]) => !value)
  .map(([name]) => name);

export const authConfig: AuthConfig = {
  // Accept a pasted URL as well as a bare domain.
  domain: (values.EXPO_PUBLIC_AUTH0_DOMAIN ?? '').replace(/^https?:\/\//, '').replace(/\/+$/, ''),
  clientId: values.EXPO_PUBLIC_AUTH0_CLIENT_ID ?? '',
  audience: values.EXPO_PUBLIC_AUTH0_AUDIENCE ?? '',
};
