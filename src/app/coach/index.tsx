import { Redirect, router } from 'expo-router';

import { useLoad, useSession } from '@/api/api-context';
import { NavBar } from '@/components/nav-bar';
import { Button, Card, ErrorNote, Name, Note, Screen } from '@/components/ui';
import { WaitingButton } from '@/components/waiting-button';
import { formatWhen } from '@/lib/dates';

export default function CoachScreen() {
  const { api, coachView } = useSession();
  const { data, error } = useLoad(api.listEvents);
  if (!coachView) return <Redirect href="/" />;
  return (
    <Screen eyebrow="Coach view" title="Sessions" footer={<NavBar />}>
      <ErrorNote message={error} />
      <WaitingButton />
      {data?.map((event) => (
        <Card key={event.id}>
          <Name>{event.title}</Name>
          <Note>{formatWhen(event.startsAt)}</Note>
          <Button
            label="See who has paid"
            outline
            small
            onPress={() => router.push({ pathname: '/coach/[id]', params: { id: event.id } })}
          />
        </Card>
      ))}
    </Screen>
  );
}
