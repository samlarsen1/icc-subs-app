import { router } from 'expo-router';

import { useSession } from '@/api/api-context';
import { ChildForm } from '@/components/child-form';
import { Note, Screen } from '@/components/ui';

export default function AddChildScreen() {
  const { api } = useSession();
  return (
    <Screen title="Add your child" subtitle="We only keep a name and age group.">
      <Note>This is a test, so please use an invented name.</Note>
      <ChildForm onSave={api.addChild} onClose={() => router.dismissTo('/')} />
    </Screen>
  );
}
