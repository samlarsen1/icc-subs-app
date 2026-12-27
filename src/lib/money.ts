/** Formats whole pence as pounds, for example 600 -> "£6.00". Money is never a float. */
export function formatPence(pence: number): string {
  if (!Number.isInteger(pence)) {
    throw new RangeError('Money must be a whole number of pence');
  }
  const sign = pence < 0 ? '-' : '';
  const abs = Math.abs(pence);
  return `${sign}£${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}

/** Reads pounds typed by a person, for example "6" or "£6.50" -> 650. Undefined if unclear. */
export function parsePounds(text: string): number | undefined {
  const match = /^£?(\d{1,4})(?:\.(\d{2}))?$/.exec(text.trim());
  if (!match) return undefined;
  return Number(match[1]) * 100 + Number(match[2] ?? 0);
}
