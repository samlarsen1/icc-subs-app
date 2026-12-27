import { router } from 'expo-router';
import { useCallback } from 'react';

import { useLoad, useSession } from '@/api/api-context';
import { useAuth } from '@/auth/auth-context';
import { NavBar } from '@/components/nav-bar';
import {
  Button,
  Card,
  ErrorNote,
  Heading,
  Name,
  Note,
  PersonLabel,
  Row,
  Screen,
  StatusChip,
} from '@/components/ui';
import { formatWhen } from '@/lib/dates';
import { formatPence } from '@/lib/money';
import { statusOfEach } from '@/lib/payments';

export default function HomeScreen() {
  const auth = useAuth();
  const { api } = useSession();
  const load = useCallback(async () => {
    const [events, children, paid] = await Promise.all([
      api.listEvents(),
      api.listChildren(),
      api.listMyPayments(),
    ]);
    const sessions = events.map((event) => ({
      event,
      payments: statusOfEach(children, paid, event.id),
    }));
    return { sessions, children };
  }, [api]);
  const { data, error } = useLoad(load);
  const name = auth.status === 'signed-in' ? auth.user.name : '';

  return (
    <Screen eyebrow="Ickleford CC" title="Hello" subtitle={name} footer={<NavBar />}>
      <ErrorNote message={error} />
      {data ? (
        <>
          <Heading>Your players</Heading>
          <Card>
            {data.children.length === 0 ? <Note>Add a child to pay for training.</Note> : null}
            {data.children.map((person) => (
              <Row key={person.id}>
                <PersonLabel person={person} />
                <Button
                  label="Edit"
                  accessibleLabel={`Edit ${person.firstName} ${person.lastName}`}
                  outline
                  small
                  onPress={() =>
                    router.push({ pathname: '/child/[id]', params: { id: person.id } })
                  }
                />
              </Row>
            ))}
            <Button
              label={data.children.length === 0 ? 'Add a child' : 'Add another child'}
              outline={data.children.length > 0}
              onPress={() => router.push('/add-child')}
            />
          </Card>
          <Heading>Upcoming sessions</Heading>
          {data.sessions.length === 0 ? <Note>No sessions yet.</Note> : null}
          {data.sessions.map(({ event, payments }) => (
            <Card key={event.id} highlight>
              <Name>{event.title}</Name>
              <Note>
                {formatWhen(event.startsAt)} · {formatPence(event.pricePence)} each
              </Note>
              {event.venue ? <Note>{event.venue}</Note> : null}
              {payments
                .filter((payment) => payment.status !== 'unpaid')
                .map((payment) => (
                  <Row key={payment.person.id}>
                    <PersonLabel person={payment.person} />
                    <StatusChip status={payment.status} />
                  </Row>
                ))}
              {payments.some((payment) => payment.status === 'unpaid') ? (
                <Button
                  label="Pay for this session"
                  small
                  onPress={() => router.push({ pathname: '/pay/[id]', params: { id: event.id } })}
                />
              ) : null}
            </Card>
          ))}
        </>
      ) : null}
    </Screen>
  );
}
