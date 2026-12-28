import { useState } from 'react';

import type { ServerApi } from '@/api/types';
import { errorMessage } from '@/auth/auth-context';

import { Button, ErrorNote, Name, Note } from './ui';

interface BlockButtonProps {
  server: ServerApi;
  account: { id: string; displayName: string };
  onDone: () => void;
}

/** For admins: blocks someone, after asking. */
export function BlockButton({ server, account, onDone }: BlockButtonProps) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string>();
  const { id, displayName } = account;

  const block = async () => {
    setBusy(true);
    setFailure(undefined);
    try {
      await server.blockAccount(id);
      setAsking(false);
      onDone();
    } catch (reason) {
      setFailure(errorMessage(reason));
    }
    setBusy(false);
  };

  if (!asking) {
    return (
      <Button
        label="Block"
        accessibleLabel={`Block ${displayName}`}
        outline
        small
        onPress={() => setAsking(true)}
      />
    );
  }
  return (
    <>
      <Name>Block {displayName}?</Name>
      <Note>
        They will be shut out at once, and signing in again will not help. Payments they have made
        are kept. You can unblock them later.
      </Note>
      <ErrorNote message={failure} />
      <Button label="Yes, block them" small disabled={busy} onPress={block} />
      <Button label="Cancel" outline small disabled={busy} onPress={() => setAsking(false)} />
    </>
  );
}
