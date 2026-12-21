import { Stack } from 'expo-router';

import { SessionProvider } from '@/api/api-context';
import { AuthProvider, useAuth } from '@/auth/auth-context';
import { missingSettings } from '@/auth/config';
import { SignInScreen } from '@/components/sign-in-screen';
import { Name, Note, Screen } from '@/components/ui';

function SetupScreen() {
  return (
    <Screen title="Setup needed" subtitle="Some sign-in settings are missing">
      <Note>Add these to the .env file in icc-subs-app, then restart the dev server:</Note>
      {missingSettings.map((name) => (
        <Name key={name}>{name}</Name>
      ))}
    </Screen>
  );
}

function Gate() {
  const auth = useAuth();
  if (missingSettings.length > 0) return <SetupScreen />;
  if (auth.status === 'loading') return <Screen title="Subs" subtitle="Loading" />;
  if (auth.status === 'signed-out') return <SignInScreen error={auth.error} />;
  return (
    <SessionProvider user={auth.user}>
      <Stack screenOptions={{ headerShown: false }} />
    </SessionProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  );
}
