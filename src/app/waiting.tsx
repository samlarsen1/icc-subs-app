import { Redirect } from 'expo-router';
import { useCallback, useState } from 'react';

import { useLoad, useSession } from '@/api/api-context';
import type { WaitingAccount } from '@/api/types';
import { errorMessage } from '@/auth/auth-context';
import { BlockButton } from '@/components/block-button';
import { NavBar } from '@/components/nav-bar';
import { Button, Card, ErrorNote, Name, Note, Screen } from '@/components/ui';
import { formatWhen } from '@/lib/dates';

export default function WaitingScreen() {
  const { server, account: me, approvesMembers, refreshWaiting } = useSession();
  const load = useCallback(async () => (await server?.listWaitingAccounts()) ?? [], [server]);
  const { data, error, reload } = useLoad(load);
  const [failure, setFailure] = useState<string>();
  const [busy, setBusy] = useState<string>();
  if (!approvesMembers) return <Redirect href="/" />;

  const isAdmin = me?.roles.includes('admin');
  const refresh = () => {
    reload();
    refreshWaiting();
  };
  const approve = async ({ id }: WaitingAccount) => {
    setBusy(id);
    try {
      await server?.approveAccount(id);
      setFailure(undefined);
    } catch (reason) {
      setFailure(errorMessage(reason));
    }
    setBusy(undefined);
    refresh();
  };

  return (
    <Screen title="Waiting to join" subtitle="Only approve people you know" footer={<NavBar />}>
      <ErrorNote message={error ?? failure} />
      {data?.length === 0 ? <Note>Nobody is waiting.</Note> : null}
      {data?.map((account) => (
        <Card key={account.id}>
          <Name>{account.displayName}</Name>
          <Note>{account.email}</Note>
          <Note>Signed in {formatWhen(account.createdAt)}</Note>
          <Button
            label="Approve"
            accessibleLabel={`Approve ${account.displayName}`}
            small
            disabled={busy !== undefined}
            onPress={() => approve(account)}
          />
          {server && isAdmin ? (
            <BlockButton server={server} account={account} onDone={refresh} />
          ) : null}
        </Card>
      ))}
    </Screen>
  );
}
