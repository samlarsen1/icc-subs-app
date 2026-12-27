import { useState } from 'react';

import type { AgeGroup, NewChild } from '@/api/types';
import { errorMessage } from '@/auth/auth-context';

import { Choice, TextField } from './fields';
import { Button, ErrorNote } from './ui';

const AGE_GROUPS = (['U9', 'U10', 'U11', 'U12', 'U13', 'U14', 'U15', 'U16', 'U17'] as const).map(
  (group) => ({ value: group, label: group }),
);

interface ChildFormProps {
  initial?: NewChild;
  onSave: (child: NewChild) => Promise<unknown>;
  onClose: () => void;
}

/** A child's name and age group, for adding and for correcting. */
export function ChildForm({ initial, onSave, onClose }: ChildFormProps) {
  const [firstName, setFirstName] = useState(initial?.firstName ?? '');
  const [lastName, setLastName] = useState(initial?.lastName ?? '');
  const [ageGroup, setAgeGroup] = useState<AgeGroup | undefined>(initial?.ageGroup);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (!ageGroup) {
      setError('Choose an age group.');
      return;
    }
    setBusy(true);
    try {
      await onSave({ firstName, lastName, ageGroup });
      onClose();
    } catch (reason) {
      setError(errorMessage(reason));
    }
    setBusy(false);
  };

  return (
    <>
      <TextField label="First name" maxLength={60} value={firstName} onChange={setFirstName} />
      <TextField label="Last name" maxLength={60} value={lastName} onChange={setLastName} />
      <Choice label="Age group" options={AGE_GROUPS} value={ageGroup} onChange={setAgeGroup} />
      <ErrorNote message={error} />
      <Button label="Save" disabled={busy} onPress={save} />
      <Button label="Cancel" outline disabled={busy} onPress={onClose} />
    </>
  );
}
