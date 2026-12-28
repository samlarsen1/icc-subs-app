import { Redirect, router } from 'expo-router';
import { useCallback } from 'react';

import { useLoad, useSession } from '@/api/api-context';
import { ClubCodeCard } from '@/components/club-code-card';
import { NavBar } from '@/components/nav-bar';
import {
  Button,
  Card,
  ErrorNote,
  Heading,
  Name,
  Note,
  Row,
  Screen,
  StatusChip,
} from '@/components/ui';
import { WaitingButton } from '@/components/waiting-button';
import { formatWhen } from '@/lib/dates';
import { formatPence } from '@/lib/money';

export default function AdminScreen() {
  const { server, account } = useSession();
  const load = useCallback(async () => (await server?.listAllEvents()) ?? [], [server]);
  const { data, error } = useLoad(load);
  // The API refuses everyone else too. This only avoids showing a screen that cannot work.
  if (!account?.roles.includes('admin')) return <Redirect href="/" />;

  const open = (id: string) => router.push({ pathname: '/admin/[id]', params: { id } });
  return (
    <Screen
      title="Admin"
      subtitle="Members, the club code and training sessions"
      footer={<NavBar />}
    >
      <ErrorNote message={error} />
      <WaitingButton />
      <Button label="See all members" outline onPress={() => router.push('/members')} />
      {server ? <ClubCodeCard server={server} /> : null}
      <Heading>Training sessions</Heading>
      <Note>Members only see published sessions.</Note>
      <Button label="Add a session" onPress={() => open('new')} />
      {data?.length === 0 ? <Note>No sessions yet.</Note> : null}
      {data?.map((event) => (
        <Card key={event.id}>
          <Row>
            <Name>{event.title}</Name>
            <StatusChip status={event.status} />
          </Row>
          <Note>
            {formatWhen(event.startsAt)} · {formatPence(event.pricePence)}
          </Note>
          {event.venue ? <Note>{event.venue}</Note> : null}
          {event.kind === 'match' ? null : (
            <Button label="Edit" outline small onPress={() => open(event.id)} />
          )}
        </Card>
      ))}
    </Screen>
  );
}
