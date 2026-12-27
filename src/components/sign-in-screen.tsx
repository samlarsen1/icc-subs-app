import { useState } from 'react';

import { authClient } from '@/auth/auth-client';
import { errorMessage } from '@/auth/auth-context';
import type { SignInMethod } from '@/auth/types';
import { hasInvite } from '@/lib/invite';

import { Button, ErrorNote, Note, Screen } from './ui';

export function SignInScreen({ error }: { error?: string }) {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState(error);

  const signIn = (method: SignInMethod) => {
    setBusy(true);
    setFailure(undefined);
    authClient.signIn(method).catch((reason: unknown) => {
      setBusy(false);
      setFailure(errorMessage(reason));
    });
  };

  return (
    <Screen title="Subs" eyebrow="Ickleford Cricket Club" subtitle="Sign in to pay for training">
      <ErrorNote message={failure} />
      {hasInvite() ? <Note>Your club code is ready. Sign in to join.</Note> : null}
      <Button
        label="Continue with Google"
        outline
        disabled={busy}
        onPress={() => signIn('google-oauth2')}
      />
      <Button
        label="Email me a sign-in code"
        outline
        disabled={busy}
        onPress={() => signIn('email')}
      />
      <Note>No password to remember.</Note>
    </Screen>
  );
}
