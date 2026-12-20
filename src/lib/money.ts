/** Formats whole pence as pounds, for example 600 -> "£6.00". Money is never a float. */
export function formatPence(pence: number): string {
  if (!Number.isInteger(pence)) {
    throw new RangeError('Money must be a whole number of pence');
  }
  const sign = pence < 0 ? '-' : '';
  const abs = Math.abs(pence);
  return `${sign}£${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}
