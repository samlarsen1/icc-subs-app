const formatter = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/London',
});

const londonParts = new Intl.DateTimeFormat('en-GB', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Europe/London',
});

/** The date and time a clock in the UK shows, for form fields: 2030-07-31 and 18:00. */
export function toLondon(iso: string): { date: string; time: string } {
  const parts = new Map(
    londonParts.formatToParts(new Date(iso)).map((part) => [part.type, part.value]),
  );
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.get(type) ?? '';
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    time: `${get('hour')}:${get('minute')}`,
  };
}

/** Turns a UK date and time into UTC. Undefined if there is no such time. */
export function fromLondon(date: string, time: string): string | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return undefined;
  const asUtc = Date.parse(`${date}T${time}:00Z`);
  if (Number.isNaN(asUtc)) return undefined;
  // The UK is on UTC or an hour ahead of it, so one of these shows the time that was asked for.
  return [asUtc, asUtc - 60 * 60 * 1000]
    .map((instant) => new Date(instant).toISOString())
    .find((iso) => {
      const shown = toLondon(iso);
      return shown.date === date && shown.time === time;
    });
}

export function formatWhen(iso: string): string {
  return formatter.format(new Date(iso));
}
