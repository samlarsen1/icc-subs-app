import { formatPence } from './money';

describe('formatPence', () => {
  it('formats a training session', () => {
    expect(formatPence(600)).toBe('£6.00');
  });

  it('pads pence', () => {
    expect(formatPence(5)).toBe('£0.05');
  });

  it('shows credit as negative', () => {
    expect(formatPence(-1250)).toBe('-£12.50');
  });

  it('refuses fractions of a penny', () => {
    expect(() => formatPence(5.5)).toThrow(RangeError);
  });
});
