import type { ClubEvent, EventDetails } from '@/api/types';

import { fromLondon, toLondon } from './dates';
import { formatPence, parsePounds } from './money';

/** What an admin types for a session. Dates and times are UK time. */
export interface SessionForm {
  kind: EventDetails['kind'];
  title: string;
  date: string;
  start: string;
  end: string;
  venue: string;
  price: string;
  status: EventDetails['status'];
}

export const emptyForm: SessionForm = {
  kind: 'junior_training',
  title: '',
  date: '',
  start: '',
  end: '',
  venue: '',
  price: '',
  status: 'draft',
};

export function toForm(event: ClubEvent): SessionForm {
  const start = toLondon(event.startsAt);
  return {
    kind: event.kind === 'adult_training' ? 'adult_training' : 'junior_training',
    title: event.title,
    date: start.date,
    start: start.time,
    end: event.endsAt ? toLondon(event.endsAt).time : '',
    venue: event.venue ?? '',
    price: formatPence(event.pricePence),
    status: event.status,
  };
}

/** Checks what was typed. Throws an error that says what to correct. */
export function readForm(form: SessionForm): EventDetails {
  const title = form.title.trim();
  if (!title) throw new Error('Enter a title.');
  const startsAt = fromLondon(form.date, form.start);
  if (!startsAt) throw new Error('Enter a date and a start time.');
  const endsAt = form.end ? fromLondon(form.date, form.end) : undefined;
  if (form.end && (!endsAt || endsAt <= startsAt)) {
    throw new Error('The end time must be after the start time.');
  }
  const pricePence = parsePounds(form.price);
  if (pricePence === undefined) throw new Error('Enter the price in pounds, for example 6.00.');
  const venue = form.venue.trim();
  return {
    kind: form.kind,
    title,
    startsAt,
    ...(endsAt && { endsAt }),
    ...(venue && { venue }),
    pricePence,
    status: form.status,
  };
}
