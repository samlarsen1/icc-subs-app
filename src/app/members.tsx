import { Redirect } from 'expo-router';
import { useCallback, useState } from 'react';

import { useLoad, useSession } from '@/api/api-context';
import type { Member } from '@/api/types';
import { errorMessage } from '@/auth/auth-context';
import { BlockButton } from '@/components/block-button';
import { TextField } from '@/components/fields';
import { NavBar } from '@/components/nav-bar';
import { RoleEditor } from '@/components/role-editor';
import { Button, Card, ErrorNote, Name, Note, Screen } from '@/components/ui';
import { formatWhen } from '@/lib/dates';
import { describeHoldings, describeMember, searchMembers } from '@/lib/members';

export default function MembersScreen() {
  const { server, account, refreshWaiting } = useSession();
  const load = useCallback(async () => (await server?.listAccounts()) ?? [], [server]);
  const { data, error, reload } = useLoad(load);
  const [search, setSearch] = useState('');
  const [failure, setFailure] = useState<string>();
  if (!server || !account?.roles.includes('admin')) return <Redirect href="/" />;

  const changed = () => {
    setFailure(undefined);
    reload();
    refreshWaiting();
  };
  const unblock = ({ id }: Member) => {
    server.unblockAccount(id).then(changed, (reason: unknown) => setFailure(errorMessage(reason)));
  };
  const action = (member: Member) => {
    if (member.id === account.id) return <Note>This is you.</Note>;
    if (member.access !== 'blocked') {
      return (
        <>
          <RoleEditor server={server} member={member} onDone={changed} />
          <BlockButton server={server} account={member} onDone={changed} />
        </>
      );
    }
    return (
      <Button
        label="Unblock"
        accessibleLabel={`Unblock ${member.displayName}`}
        outline
        small
        onPress={() => unblock(member)}
      />
    );
  };

  const found = data && searchMembers(data, search);
  return (
    <Screen title="Members" subtitle="Everyone who has signed in, newest first" footer={<NavBar />}>
      <ErrorNote message={error ?? failure} />
      <TextField
        label="Search"
        placeholder="Name, email, coach or blocked"
        value={search}
        onChange={setSearch}
      />
      {found?.length === 0 ? <Note>Nobody matches.</Note> : null}
      {found?.map((member) => (
        <Card key={member.id}>
          <Name>{member.displayName}</Name>
          <Note>
            {member.email}
            {'\n'}
            {describeMember(member)} · {describeHoldings(member)}
            {'\n'}
            First signed in {formatWhen(member.createdAt)}
          </Note>
          {action(member)}
        </Card>
      ))}
    </Screen>
  );
}
