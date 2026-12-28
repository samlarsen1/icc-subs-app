import { useState } from 'react';

import type { ChangeableRole, Member, ServerApi } from '@/api/types';
import { errorMessage } from '@/auth/auth-context';

import { Button, ErrorNote, Name, Note } from './ui';

const ROLES: readonly { role: ChangeableRole; label: string; can: string }[] = [
  {
    role: 'coach',
    label: 'Coach',
    can: 'Approves new members, sees who has paid, and marks cash.',
  },
  {
    role: 'treasurer',
    label: 'Treasurer',
    can: 'Sees who has paid, and marks cash.',
  },
];

interface RoleEditorProps {
  server: ServerApi;
  member: Member;
  onDone: () => void;
}

/** For admins: makes someone a coach or treasurer, after saying what that lets them do. */
export function RoleEditor({ server, member, onDone }: RoleEditorProps) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string>();
  const { id, displayName, access, roles } = member;

  const change = async (role: ChangeableRole, has: boolean) => {
    setBusy(true);
    setFailure(undefined);
    try {
      await (has ? server.removeRole(id, role) : server.giveRole(id, role));
      onDone();
    } catch (reason) {
      setFailure(errorMessage(reason));
    }
    setBusy(false);
  };

  if (!open) {
    return (
      <Button
        label="Change role"
        accessibleLabel={`Change role for ${displayName}`}
        outline
        small
        onPress={() => setOpen(true)}
      />
    );
  }
  return (
    <>
      <ErrorNote message={failure} />
      {access === 'waiting' ? <Note>Giving them a role also lets them in.</Note> : null}
      {ROLES.map(({ role, label, can }) => {
        const has = roles.includes(role);
        const action = `${has ? 'Remove as' : 'Make'} ${role}`;
        return (
          <RoleRow
            key={role}
            title={has ? `✓ ${label}` : label}
            can={can}
            action={action}
            accessibleLabel={`${action}: ${displayName}`}
            outline={has}
            disabled={busy}
            onPress={() => change(role, has)}
          />
        );
      })}
      <Note>If they have Subs open, they need to reload it to see the change.</Note>
      <Button label="Done" outline small onPress={() => setOpen(false)} />
    </>
  );
}

interface RoleRowProps {
  title: string;
  can: string;
  action: string;
  accessibleLabel: string;
  outline: boolean;
  disabled: boolean;
  onPress: () => void;
}

function RoleRow({ title, can, action, ...button }: RoleRowProps) {
  return (
    <>
      <Name>{title}</Name>
      <Note>{can}</Note>
      <Button label={action} small {...button} />
    </>
  );
}
