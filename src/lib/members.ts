import type { Member } from '@/api/types';

const ACCESS = { waiting: 'Waiting to join', approved: 'Member', blocked: 'Blocked' } as const;

const count = (number: number, one: string, many: string) =>
  `${number} ${number === 1 ? one : many}`;

/** What someone is, such as "Coach, admin", or whether they are waiting or blocked. */
export function describeMember({ access, roles }: Member): string {
  const text = access === 'approved' && roles.length > 0 ? roles.join(', ') : ACCESS[access];
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export const describeHoldings = ({ children, payments }: Member) =>
  `${count(children, 'child', 'children')} · ${count(payments, 'payment', 'payments')}`;

/** Finds people by any part of their name or email, or by what they are, such as "blocked". */
export function searchMembers(members: Member[], search: string): Member[] {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return members.filter((member) => {
    const text = [member.displayName, member.email, describeMember(member)].join(' ').toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
