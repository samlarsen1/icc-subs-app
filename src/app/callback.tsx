import { Redirect } from 'expo-router';

/** Auth0 returns here. The auth provider has finished the sign-in before this renders. */
export default function CallbackScreen() {
  return <Redirect href="/" />;
}
