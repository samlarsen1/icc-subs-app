import { Redirect, router } from 'expo-router';
import { useCallback } from 'react';

import { useLoad, useSession } from '@/api/api-context';
import { NavBar } from '@/components/nav-bar';
import { Button, Card, ErrorNote, Name, Note, Row, Screen, StatusChip } from '@/components/ui';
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
      eyebrow="Admin"
      title="Training sessions"
      subtitle="Members only see published sessions"
      footer={<NavBar />}
    >
      <ErrorNote message={error} />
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
