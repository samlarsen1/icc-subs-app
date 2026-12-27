import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useLoad, useSession } from '@/api/api-context';
import type { OnlineMethod } from '@/api/types';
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
import { openCheckout } from '@/lib/open-checkout';
import { statusOfEach } from '@/lib/payments';

export default function PayScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { api } = useSession();
  const load = useCallback(async () => {
    const [events, children, paid] = await Promise.all([
      api.listEvents(),
      api.listChildren(),
      api.listMyPayments(),
    ]);
    const event = events.find((item) => item.id === id);
    return { event, payments: statusOfEach(children, paid, id) };
  }, [api, id]);
  const { data, error } = useLoad(load);
  const [chosen, setChosen] = useState<string[]>([]);
  const [failure, setFailure] = useState<string>();
  const [busy, setBusy] = useState<OnlineMethod>();

  const event = data?.event;
  if (!data || !event) {
    return (
      <Screen title="Pay for training">
        <ErrorNote message={error ?? (data && 'This session is no longer open.')} />
        <Button label="Back to home" outline onPress={() => router.dismissTo('/')} />
      </Screen>
    );
  }

  const toggle = (personId: string) =>
    setChosen((now) =>
      now.includes(personId) ? now.filter((item) => item !== personId) : [...now, personId],
    );

  const pay = async (method: OnlineMethod) => {
    setBusy(method);
    try {
      const { url } = await api.startCheckout(event.id, chosen, method);
      setFailure(undefined);
      await openCheckout(url);
      // The page is on its way out. If the member comes back to it, the button works again.
      setTimeout(() => setBusy(undefined), 5000);
    } catch (reason) {
      setFailure(errorMessage(reason));
      setBusy(undefined);
    }
  };

  const total = formatPence(event.pricePence * chosen.length);

  return (
    <Screen title={event.title} subtitle={formatWhen(event.startsAt)}>
      <ErrorNote message={failure} />
      <Heading>Who is training?</Heading>
      <Card>
        {data.payments.map(({ person, status }) =>
          status === 'unpaid' ? (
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
      <Name>Total {total}</Name>
      <Heading>How would you like to pay?</Heading>
      <Note>
        The price is the same either way. You pay on Stripe’s secure page, then come back here.
      </Note>
      <Button
        label={busy === 'bank' ? 'Opening Stripe' : 'Pay by bank'}
        note="In your banking app. Costs the club least."
        disabled={!!busy || chosen.length === 0}
        onPress={() => pay('bank')}
      />
      <Button
        label={busy === 'card' ? 'Opening Stripe' : 'Pay by card'}
        note="Or Apple Pay or Google Pay"
        disabled={!!busy || chosen.length === 0}
        onPress={() => pay('card')}
      />
      <Button label="Cancel" outline onPress={() => router.dismissTo('/')} />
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
