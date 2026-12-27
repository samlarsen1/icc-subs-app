import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';

import { useLoad, useSession } from '@/api/api-context';
import type { PaymentRecord } from '@/api/types';
import { NavBar } from '@/components/nav-bar';
import { Card, ErrorNote, Heading, Name, Note, Row, Screen } from '@/components/ui';
import { formatWhen } from '@/lib/dates';
import { formatPence } from '@/lib/money';

const sumPence = (payments: PaymentRecord[]) =>
  payments.reduce((total, payment) => total + payment.amountPence, 0);

/** One line per child: their name, how many payments and what they came to. */
function byPerson(payments: PaymentRecord[]) {
  const people = new Map<string, { person: PaymentRecord['person']; payments: PaymentRecord[] }>();
  for (const payment of payments) {
    const entry = people.get(payment.person.id) ?? { person: payment.person, payments: [] };
    entry.payments.push(payment);
    people.set(payment.person.id, entry);
  }
  return [...people.values()];
}

const method = (payment: PaymentRecord) =>
  payment.method === 'cash'
    ? `Cash${payment.recordedBy ? `, marked by ${payment.recordedBy}` : ''}`
    : payment.method === 'bank'
      ? 'Bank'
      : 'Card';

export default function HistoryScreen() {
  const { api } = useSession();
  const load = useCallback(() => api.listMyPayments(), [api]);
  const { data, error } = useLoad(load);

  return (
    <Screen title="What you have paid" footer={<NavBar />}>
      <ErrorNote message={error} />
      {data && data.length === 0 ? (
        <Card>
          <Note>No payments yet. Payments for you and your children will show here.</Note>
        </Card>
      ) : null}
      {data && data.length > 0 ? (
        <>
          <Card highlight>
            <Row>
              <View style={styles.grow}>
                <Name>Total paid</Name>
                <Note>
                  {data.length} {data.length === 1 ? 'payment' : 'payments'}
                </Note>
              </View>
              <Name>{formatPence(sumPence(data))}</Name>
            </Row>
            {byPerson(data).map(({ person, payments }) => (
              <Row key={person.id}>
                <View style={styles.grow}>
                  <Note>
                    {person.firstName} {person.lastName} · {payments.length}{' '}
                    {payments.length === 1 ? 'session' : 'sessions'}
                  </Note>
                </View>
                <Note>{formatPence(sumPence(payments))}</Note>
              </Row>
            ))}
          </Card>
          <Heading>Payments</Heading>
          <Card>
            {data.map((payment) => (
              <Row key={payment.id}>
                <View style={styles.grow}>
                  <Name>
                    {payment.person.firstName} {payment.person.lastName}
                  </Name>
                  <Note>
                    {payment.event.title} · {formatWhen(payment.event.startsAt)}
                  </Note>
                  <Note>
                    {method(payment)} · paid {formatWhen(payment.paidAt)}
                  </Note>
                </View>
                <Name>{formatPence(payment.amountPence)}</Name>
              </Row>
            ))}
          </Card>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({ grow: { flex: 1 } });
