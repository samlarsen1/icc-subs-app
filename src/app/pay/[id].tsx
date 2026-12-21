import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useLoad, useSession } from '@/api/api-context';
import { errorMessage } from '@/auth/auth-context';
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
import { Palette } from '@/constants/theme';
import { formatWhen } from '@/lib/dates';
import { formatPence } from '@/lib/money';

export default function PayScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { api } = useSession();
  const load = useCallback(async () => {
    const [events, payments] = await Promise.all([api.listEvents(), api.listChildStatus(id)]);
    return { event: events.find((event) => event.id === id), payments };
  }, [api, id]);
  const { data, error, reload } = useLoad(load);
  const [chosen, setChosen] = useState<string[]>([]);
  const [failure, setFailure] = useState<string>();
  const [paid, setPaid] = useState(false);

  const event = data?.event;
  if (!data || !event) {
    return (
      <Screen title="Pay for training">
        <ErrorNote message={error} />
        <Button label="Back to home" outline onPress={() => router.dismissTo('/')} />
      </Screen>
    );
  }

  const toggle = (personId: string) =>
    setChosen((now) =>
      now.includes(personId) ? now.filter((item) => item !== personId) : [...now, personId],
    );

  const pay = async () => {
    try {
      await api.simulateCardPayment(event.id, chosen);
      setFailure(undefined);
      setPaid(true);
      reload();
    } catch (reason) {
      setFailure(errorMessage(reason));
    }
  };

  const total = formatPence(event.pricePence * chosen.length);

  return (
    <Screen title={event.title} subtitle={formatWhen(event.startsAt)}>
      <ErrorNote message={failure} />
      <Heading>{paid ? 'All paid' : 'Who is training?'}</Heading>
      <Card>
        {data.payments.map(({ person, status }) =>
          status === 'unpaid' && !paid ? (
            <Pressable
              key={person.id}
              role="checkbox"
              aria-checked={chosen.includes(person.id)}
              aria-label={`${person.firstName} ${person.lastName}`}
              onPress={() => toggle(person.id)}
              style={styles.choice}
            >
              <Text style={[styles.check, chosen.includes(person.id) && styles.checked]}>
                {chosen.includes(person.id) ? '✓' : ' '}
              </Text>
              <PersonLabel person={person} />
              <Name>{formatPence(event.pricePence)}</Name>
            </Pressable>
          ) : (
            <Row key={person.id}>
              <PersonLabel person={person} />
              <StatusChip status={status} />
            </Row>
          ),
        )}
      </Card>
      {paid ? (
        <>
          <Note>{total} recorded as a simulated payment. No money was taken.</Note>
          <Button label="Done" onPress={() => router.dismissTo('/')} />
        </>
      ) : (
        <>
          <Name>Total {total}</Name>
          <Note>The real version goes to Stripe here. This button only pretends to pay.</Note>
          <Button label="Simulate payment" disabled={chosen.length === 0} onPress={pay} />
          <Button label="Cancel" outline onPress={() => router.dismissTo('/')} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  choice: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  check: {
    width: 26,
    height: 26,
    lineHeight: 22,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: Palette.muted,
    color: Palette.white,
    fontWeight: '700',
    textAlign: 'center',
  },
  checked: { backgroundColor: Palette.green, borderColor: Palette.green },
});
