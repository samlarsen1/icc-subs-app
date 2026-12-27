import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';

import { useLoad, useSession } from '@/api/api-context';
import type { PaymentStatus, Person } from '@/api/types';
import { errorMessage } from '@/auth/auth-context';
import { NavBar } from '@/components/nav-bar';
import {
  Button,
  Card,
  ErrorNote,
  Name,
  Note,
  PersonLabel,
  Row,
  Screen,
  StatusChip,
} from '@/components/ui';
import { formatWhen } from '@/lib/dates';
import { formatPence } from '@/lib/money';

export default function CoachSessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { api, coachView } = useSession();
  const load = useCallback(async () => {
    const [events, payments] = await Promise.all([api.listEvents(), api.listEventPayments(id)]);
    return { event: events.find((event) => event.id === id), payments };
  }, [api, id]);
  const { data, error, reload } = useLoad(load);
  const [confirming, setConfirming] = useState<Person>();
  const [failure, setFailure] = useState<string>();

  if (!coachView) return <Redirect href="/" />;

  const count = (...statuses: PaymentStatus['status'][]) =>
    data?.payments.filter((payment) => statuses.includes(payment.status)).length;
  const markCash = async (person: Person) => {
    try {
      await api.markCashPayment(id, person.id);
      setFailure(undefined);
    } catch (reason) {
      setFailure(errorMessage(reason));
    }
    setConfirming(undefined);
    reload();
  };

  return (
    <Screen
      eyebrow="Coach view"
      title={data?.event?.title ?? 'Session'}
      subtitle={data?.event ? formatWhen(data.event.startsAt) : undefined}
      footer={<NavBar />}
    >
      <ErrorNote message={error ?? failure} />
      {data?.event ? (
        <>
          <Name>
            {count('paid_card', 'paid_bank')} paid online · {count('paid_cash')} cash ·{' '}
            {count('unpaid')} not yet
          </Name>
          <Card>
            {data.payments.map(({ person, status, recordedBy }) => (
              <Row key={person.id}>
                <PersonLabel
                  person={person}
                  note={recordedBy ? `marked by ${recordedBy}` : undefined}
                />
                {status === 'unpaid' ? (
                  <Button label="Mark cash" outline small onPress={() => setConfirming(person)} />
                ) : (
                  <StatusChip status={status} />
                )}
              </Row>
            ))}
          </Card>
          {confirming ? (
            <Card highlight>
              <Name>
                Mark {confirming.firstName} {confirming.lastName} as paid in cash?
              </Name>
              <Note>Recorded under your name.</Note>
              <Button
                label={`Yes, ${formatPence(data.event.pricePence)} received`}
                onPress={() => markCash(confirming)}
              />
              <Button label="Cancel" outline onPress={() => setConfirming(undefined)} />
            </Card>
          ) : null}
        </>
      ) : null}
      <Button label="All sessions" outline onPress={() => router.dismissTo('/coach')} />
    </Screen>
  );
}
