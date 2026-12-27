import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import { useSession } from '@/api/api-context';
import type { ClubEvent, ServerApi } from '@/api/types';
import { errorMessage } from '@/auth/auth-context';
import { Choice, TextField } from '@/components/fields';
import { Button, Card, ErrorNote, Name, Note, Screen } from '@/components/ui';
import { WhenField } from '@/components/when-field';
import { emptyForm, readForm, toForm, type SessionForm } from '@/lib/session-form';

const KINDS = [
  { value: 'junior_training', label: 'Juniors' },
  { value: 'adult_training', label: 'Adults' },
] as const;

const STATUSES = [
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
] as const;

const close = () => router.dismissTo('/admin');

export default function AdminSessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { server, account } = useSession();
  const [event, setEvent] = useState<ClubEvent>();
  const [error, setError] = useState<string>();
  const isNew = id === 'new';

  // Loaded once, not each time the screen is shown, so that typing is never overwritten.
  useEffect(() => {
    if (isNew) return;
    let active = true;
    server?.listAllEvents().then(
      (events) => {
        const found = events.find((item) => item.id === id);
        if (!active) return;
        if (found) setEvent(found);
        else setError('This session no longer exists.');
      },
      (reason: unknown) => {
        if (active) setError(errorMessage(reason));
      },
    );
    return () => {
      active = false;
    };
  }, [server, id, isNew]);

  if (!server || !account?.roles.includes('admin')) return <Redirect href="/" />;
  if (isNew || event) return <Editor server={server} event={event} />;
  return (
    <Screen eyebrow="Admin" title="Edit session" subtitle={error ? undefined : 'Loading'}>
      <ErrorNote message={error} />
      <Button label="All sessions" outline onPress={close} />
    </Screen>
  );
}

function Editor({ server, event }: { server: ServerApi; event?: ClubEvent }) {
  const [form, setForm] = useState<SessionForm>(() => (event ? toForm(event) : emptyForm));
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const set = (changes: Partial<SessionForm>) => setForm({ ...form, ...changes });

  const attempt = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setError(undefined);
    try {
      await action();
      close();
    } catch (reason) {
      setError(errorMessage(reason));
      setDeleting(false);
    }
    setBusy(false);
  };
  const save = () =>
    attempt(async () => {
      const details = readForm(form);
      return event ? server.updateEvent(event.id, details) : server.createEvent(details);
    });

  return (
    <Screen eyebrow="Admin" title={event ? 'Edit session' : 'Add a session'}>
      <TextField label="Title" value={form.title} onChange={(title) => set({ title })} />
      <Choice
        label="Who for"
        options={KINDS}
        value={form.kind}
        onChange={(kind) => set({ kind })}
      />
      <WhenField kind="date" label="Date" value={form.date} onChange={(date) => set({ date })} />
      <WhenField
        kind="time"
        label="Starts"
        value={form.start}
        onChange={(start) => set({ start })}
      />
      <WhenField
        kind="time"
        label="Ends (optional)"
        value={form.end}
        onChange={(end) => set({ end })}
      />
      <TextField label="Venue (optional)" value={form.venue} onChange={(venue) => set({ venue })} />
      <TextField
        label="Price per person"
        placeholder="£6.00"
        value={form.price}
        onChange={(price) => set({ price })}
      />
      <Choice
        label="Status"
        options={STATUSES}
        value={form.status}
        onChange={(status) => set({ status })}
      />
      <Note>Times are UK time. Members only see published server.</Note>
      <ErrorNote message={error} />
      <Button label="Save" disabled={busy} onPress={save} />
      <Button label="Cancel" outline disabled={busy} onPress={close} />
      {event && !deleting ? (
        <Button label="Delete session" outline disabled={busy} onPress={() => setDeleting(true)} />
      ) : null}
      {event && deleting ? (
        <Card highlight>
          <Name>Delete {event.title}?</Name>
          <Note>This cannot be undone.</Note>
          <Button
            label="Yes, delete it"
            disabled={busy}
            onPress={() => attempt(() => server.deleteEvent(event.id))}
          />
          <Button label="Keep it" outline onPress={() => setDeleting(false)} />
        </Card>
      ) : null}
    </Screen>
  );
}
