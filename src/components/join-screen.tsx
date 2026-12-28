import { useCallback, useEffect, useState } from 'react';

import { ApiError } from '@/api/server-api';
import type { Account, ServerApi } from '@/api/types';
import { authClient } from '@/auth/auth-client';
import { errorMessage } from '@/auth/auth-context';
import { findClubCode, sayWait } from '@/lib/club-code';
import { takeInvite } from '@/lib/invite';

import { TextField } from './fields';
import { Button, ErrorNote, Heading, Note, Screen } from './ui';

const CHECK_EVERY_MS = 30_000;

interface JoinScreenProps {
  server: ServerApi;
  account: Account;
  /** Called with the latest account, which may have been let in. */
  onChange: (account: Account) => void;
}

/** All that someone sees until they enter the club code or are approved. */
export function JoinScreen({ server, account, onChange }: JoinScreenProps) {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [retryAt, setRetryAt] = useState<number>();
  const [left, setLeft] = useState(0);

  const join = useCallback(
    async (entered: string) => {
      setBusy(true);
      setError(undefined);
      try {
        onChange(await server.joinWithCode(entered));
      } catch (reason) {
        setError(errorMessage(reason));
        const seconds = reason instanceof ApiError ? reason.retryAfter : undefined;
        if (seconds) {
          setLeft(seconds);
          setRetryAt(Date.now() + seconds * 1000);
        }
        setBusy(false);
      }
    },
    [server, onChange],
  );

  // Someone who tapped the link in WhatsApp has nothing to type.
  useEffect(() => {
    const invite = takeInvite();
    if (!invite) return;
    void Promise.resolve().then(() => {
      setCode(invite);
      return join(invite);
    });
  }, [join]);

  useEffect(() => {
    if (!retryAt) return;
    const timer = setInterval(() => {
      const seconds = Math.ceil((retryAt - Date.now()) / 1000);
      setLeft(Math.max(0, seconds));
      if (seconds <= 0) {
        setRetryAt(undefined);
        setError(undefined);
      }
    }, 500);
    return () => clearInterval(timer);
  }, [retryAt]);

  // A coach may approve them while this is open.
  useEffect(() => {
    const timer = setInterval(() => {
      server.getMe().then(onChange, () => undefined);
    }, CHECK_EVERY_MS);
    return () => clearInterval(timer);
  }, [server, onChange]);

  const check = () => {
    server.getMe().then(onChange, (reason: unknown) => setError(errorMessage(reason)));
  };
  const ready = !busy && left === 0 && code.trim() !== '';

  return (
    <Screen
      eyebrow="Ickleford CC"
      title={`Welcome, ${account.displayName}`}
      subtitle="One more step to join"
    >
      <ErrorNote message={error} />
      <TextField
        label="Club code"
        placeholder="K7PM-3QXD"
        // Room for the whole WhatsApp message.
        maxLength={2000}
        value={code}
        onChange={(text) => setCode(findClubCode(text) ?? text)}
        onSubmit={() => {
          if (ready) void join(code);
        }}
      />
      <Note>
        It is in the parents’ WhatsApp group. You can paste the whole message, and we will find the
        code in it.
      </Note>
      <Button
        label={busy ? 'Checking' : left > 0 ? `Try again in ${sayWait(left)}` : 'Join'}
        disabled={!ready}
        onPress={() => join(code)}
      />
      <Heading>No code?</Heading>
      <Note>
        The coaches can see you are waiting, and one of them can let you in. You can leave this page
        open: it checks by itself.
      </Note>
      <Button label="Check now" outline onPress={check} />
      <Button label="Sign out" outline onPress={() => authClient.signOut()} />
    </Screen>
  );
}
