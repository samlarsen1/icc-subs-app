import { fromLondon, toLondon } from './dates';

describe('UK times', () => {
  it('converts winter and summer times both ways', () => {
    for (const [date, iso] of [
      ['2030-01-31', '2030-01-31T18:00:00.000Z'],
      ['2030-07-31', '2030-07-31T17:00:00.000Z'],
    ] as const) {
      expect(fromLondon(date, '18:00')).toBe(iso);
      expect(toLondon(iso)).toEqual({ date, time: '18:00' });
    }
  });

  it('keeps midnight on the right day', () => {
    expect(toLondon('2030-07-30T23:00:00Z')).toEqual({ date: '2030-07-31', time: '00:00' });
  });

  it('refuses times that do not exist', () => {
    // The clocks go forward at 01:00 on 31 March 2030.
    expect(fromLondon('2030-03-31', '01:30')).toBeUndefined();
    for (const [date, time] of [
      ['', ''],
      ['2030-02-30', '18:00'],
      ['31/01/2030', '18:00'],
      ['2030-01-31', '25:00'],
    ] as const) {
      expect(fromLondon(date, time)).toBeUndefined();
    }
  });
});
