import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import { useSession } from '@/api/api-context';
import type { Checkout } from '@/api/types';
import { errorMessage } from '@/auth/auth-context';
import { Button, ErrorNote, Name, Note, Screen } from '@/components/ui';
import { formatPence } from '@/lib/money';

const CHECK_EVERY_MS = 2000;
const CHECKS = 30;

/** Stripe returns here. Only the API knows if the money arrived, so this asks until it does. */
export default function PaidScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { api } = useSession();
  const [checkout, setCheckout] = useState<Checkout>();
  const [error, setError] = useState<string>();
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let active = true;
    const check = async (left: number) => {
      try {
        const latest = await api.getCheckout(id);
        if (!active) return;
        setCheckout(latest);
        setError(undefined);
        if (latest.status !== 'open' && latest.status !== 'processing') return;
      } catch (reason) {
        if (!active) return;
        setError(errorMessage(reason));
      }
      if (left > 1) timer = setTimeout(() => void check(left - 1), CHECK_EVERY_MS);
      else setSlow(true);
    };
    void check(CHECKS);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [api, id]);

  const home = () => router.dismissTo('/');

  if (checkout?.status === 'paid') {
    return (
      <Screen title="Payment received" subtitle="Thank you">
        <Name>
          {formatPence(checkout.totalPence)} paid by {checkout.method}
        </Name>
        <Note>You can see it any time in History.</Note>
        <Button label="Done" onPress={home} />
      </Screen>
    );
  }
  if (checkout?.status === 'failed') {
    return (
      <Screen title="Payment failed" subtitle="Your bank did not send the money">
        <Note>No payment was recorded. You can try again, or pay by card instead.</Note>
        <Button
          label="Try again"
          onPress={() =>
            router.replace({ pathname: '/pay/[id]', params: { id: checkout.eventId } })
          }
        />
        <Button label="Back to home" outline onPress={home} />
      </Screen>
    );
  }
  if (checkout?.status === 'processing') {
    return (
      <Screen title="Waiting for your bank" subtitle="You have approved the payment">
        <ErrorNote message={error} />
        <Note>
          Please do not pay again.{' '}
          {slow
            ? 'Your bank is taking a while, so look in History later.'
            : 'This page updates when the money arrives. You can leave it and look in History.'}
        </Note>
        <Button label="Back to home" outline onPress={home} />
      </Screen>
    );
  }
  if (checkout?.status === 'expired') {
    return (
      <Screen title="Not paid" subtitle="This payment page has closed">
        <Note>No payment was recorded. You can start again from the session.</Note>
        <Button label="Back to home" onPress={home} />
      </Screen>
    );
  }
  return (
    <Screen title="Checking your payment" subtitle={slow ? undefined : 'This takes a few seconds'}>
      <ErrorNote message={error} />
      {slow ? (
        <Note>
          We have not heard from Stripe yet. If you paid, please do not pay again: look in History
          in a few minutes.
        </Note>
      ) : null}
      <Button label="Back to home" outline onPress={home} />
    </Screen>
  );
}
