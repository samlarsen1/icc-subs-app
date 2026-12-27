import { useCallback, useState } from 'react';

import { useLoad, useSession } from '@/api/api-context';
import { authClient } from '@/auth/auth-client';
import { errorMessage, useAuth } from '@/auth/auth-context';
import { authConfig } from '@/auth/config';
import { NavBar } from '@/components/nav-bar';
import { Button, Card, ErrorNote, Heading, Name, Note, Screen } from '@/components/ui';
import { readAudience } from '@/lib/token';

export default function AccountScreen() {
  const auth = useAuth();
  const { account, coachView, demo } = useSession();
  const [message, setMessage] = useState<string>();
  const [failure, setFailure] = useState<string>();
  const checkToken = useCallback(
    async () => readAudience(await authClient.getAccessToken()).includes(authConfig.audience),
    [],
  );
  const token = useLoad(checkToken);
  if (auth.status !== 'signed-in') return null;

  const reset = async () => {
    await demo?.api.reset();
    setMessage('Sample data reset.');
  };
  const signOut = () => {
    authClient.signOut().catch((reason: unknown) => setFailure(errorMessage(reason)));
  };

  return (
    <Screen title="Account" footer={<NavBar />}>
      <ErrorNote message={failure} />
      <Card>
        <Name>{auth.user.name}</Name>
        {auth.user.email ? <Note>{auth.user.email}</Note> : null}
        {account ? <Note>Role: {account.roles.join(', ') || 'member'}</Note> : null}
        {account ? null : <Note>Not connected to the Subs API, so all data is sample data.</Note>}
      </Card>
      <Heading>Sign-in check</Heading>
      <Card>
        <ErrorNote message={token.error} />
        {token.data === true ? <Name>✓ Access token is for the Subs API</Name> : null}
        {token.data === false ? (
          <ErrorNote message="Signed in, but the access token is not for the Subs API. Check EXPO_PUBLIC_AUTH0_AUDIENCE." />
        ) : null}
      </Card>
      {demo ? (
        <>
          {' '}
          <Heading>Test tools</Heading>
          <Card>
            <Button
              label={coachView ? 'Switch off coach view' : 'Switch on coach view'}
              outline
              onPress={() => demo.setCoachView(!coachView)}
            />
            <Button label="Reset sample data" outline onPress={reset} />
            {message ? <Note>{message}</Note> : null}
          </Card>
        </>
      ) : null}
      <Button label="Sign out" onPress={signOut} />
    </Screen>
  );
}
