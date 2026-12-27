import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import { useSession } from '@/api/api-context';
import type { NewChild } from '@/api/types';
import { errorMessage } from '@/auth/auth-context';
import { ChildForm } from '@/components/child-form';
import { Button, Card, ErrorNote, Name, Note, Screen } from '@/components/ui';

const close = () => router.dismissTo('/');

export default function EditChildScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { api } = useSession();
  const [child, setChild] = useState<NewChild>();
  const [error, setError] = useState<string>();
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState(false);

  // Loaded once, not each time the screen is shown, so that typing is never overwritten.
  useEffect(() => {
    let active = true;
    api.listChildren().then(
      (children) => {
        const found = children.find((item) => item.id === id);
        if (!active) return;
        if (!found?.ageGroup) setError('This child is no longer on your account.');
        else setChild({ ...found, ageGroup: found.ageGroup });
      },
      (reason: unknown) => {
        if (active) setError(errorMessage(reason));
      },
    );
    return () => {
      active = false;
    };
  }, [api, id]);

  if (!child) {
    return (
      <Screen title="Edit your child" subtitle={error ? undefined : 'Loading'}>
        <ErrorNote message={error} />
        <Button label="Back to home" outline onPress={close} />
      </Screen>
    );
  }

  const remove = async () => {
    setBusy(true);
    try {
      await api.deleteChild(id);
      close();
    } catch (reason) {
      setError(errorMessage(reason));
      setDeleting(false);
    }
    setBusy(false);
  };

  return (
    <Screen title="Edit your child" subtitle="We only keep a name and age group.">
      <ChildForm
        initial={child}
        onSave={({ firstName, lastName, ageGroup }) =>
          api.updateChild(id, { firstName, lastName, ageGroup })
        }
        onClose={close}
      />
      <ErrorNote message={error} />
      {deleting ? (
        <Card highlight>
          <Name>
            Delete {child.firstName} {child.lastName}?
          </Name>
          <Note>This cannot be undone.</Note>
          <Button label="Yes, delete" disabled={busy} onPress={remove} />
          <Button label="Keep" outline onPress={() => setDeleting(false)} />
        </Card>
      ) : (
        <Button label="Delete child" outline onPress={() => setDeleting(true)} />
      )}
      <Note>A child with payments cannot be deleted.</Note>
    </Screen>
  );
}
