import { findClubCode, inviteMessage, sayWait } from './club-code';

describe('findClubCode', () => {
  it('finds the code in a pasted message, link or code', () => {
    const site = 'https://subs.example.invalid';
    for (const text of [
      'K7PM-3QXD',
      ' k7pm3qxd ',
      'k7pm–3qxd',
      `${site}/join#K7PM-3QXD`,
      inviteMessage('K7PM-3QXD', site),
      inviteMessage('K7PM-3QXD'),
      '[27/12/2026, 18:04] Dan: well-done all, training2 is on. Code: K7PM-3QXD. See you 7pm',
    ]) {
      expect(findClubCode(text)).toBe('K7PM-3QXD');
    }
  });

  it('leaves half-typed and ordinary text alone', () => {
    for (const text of ['', 'K7PM', 'K7PM-3QX', 'well-done', '2026-1227', 'hello everyone']) {
      expect(findClubCode(text)).toBeUndefined();
    }
  });
});

describe('sayWait', () => {
  it('uses seconds, then minutes', () => {
    expect([1, 15, 60, 61, 3600].map(sayWait)).toEqual([
      '1 second',
      '15 seconds',
      '1 minute',
      '2 minutes',
      '60 minutes',
    ]);
  });
});
