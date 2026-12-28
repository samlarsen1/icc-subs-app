import type { Member } from '@/api/types';

import { describeHoldings, describeMember, searchMembers } from './members';

const member = (displayName: string, changes: Partial<Member> = {}): Member => ({
  id: displayName,
  displayName,
  email: `${displayName.split(' ')[0]?.toLowerCase()}@example.invalid`,
  createdAt: '2026-12-01T00:00:00Z',
  access: 'approved',
  roles: [],
  children: 0,
  payments: 0,
  ...changes,
});
const priya = member('Priya Shah', { children: 1, payments: 2 });
const dan = member('Dan Marsh', { roles: ['coach', 'admin'] });
const mallory = member('Mallory Shah', { access: 'blocked', roles: ['coach'] });
const everyone = [priya, dan, mallory];

it('says what someone is', () => {
  expect(everyone.map(describeMember)).toEqual(['Member', 'Coach, admin', 'Blocked']);
  expect(describeMember(member('New', { access: 'waiting' }))).toBe('Waiting to join');
  expect(describeHoldings(priya)).toBe('1 child · 2 payments');
});

it('finds people by name, email or what they are', () => {
  expect(searchMembers(everyone, ' ')).toEqual(everyone);
  expect(searchMembers(everyone, 'shah')).toEqual([priya, mallory]);
  expect(searchMembers(everyone, 'SHAH pri')).toEqual([priya]);
  expect(searchMembers(everyone, 'dan@example')).toEqual([dan]);
  expect(searchMembers(everyone, 'blocked')).toEqual([mallory]);
  expect(searchMembers(everyone, 'nobody')).toEqual([]);
});
