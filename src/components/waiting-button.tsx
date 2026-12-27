import { router } from 'expo-router';

import { useSession } from '@/api/api-context';

import { Button } from './ui';

/** Says how many people are waiting to join, and opens the list. Nothing if there are none. */
export function WaitingButton() {
  const { waiting } = useSession();
  if (waiting === 0) return null;
  return (
    <Button
      label={
        waiting === 1 ? '1 person is waiting to join' : `${waiting} people are waiting to join`
      }
      onPress={() => router.push('/waiting')}
    />
  );
}
