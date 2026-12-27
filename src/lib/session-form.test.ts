import { emptyForm, readForm, toForm } from './session-form';

const form = {
  ...emptyForm,
  title: ' Example nets ',
  date: '2030-07-31',
  start: '18:00',
  end: '19:30',
  venue: 'Example Sports Hall',
  price: '£6.50',
};

describe('session form', () => {
  it('reads what was typed, as UK time and whole pence', () => {
    expect(readForm(form)).toEqual({
      kind: 'junior_training',
      title: 'Example nets',
      startsAt: '2030-07-31T17:00:00.000Z',
      endsAt: '2030-07-31T18:30:00.000Z',
      venue: 'Example Sports Hall',
      pricePence: 650,
      status: 'draft',
    });
  });

  it('leaves out an empty end time and venue', () => {
    const details = readForm({ ...form, end: '', venue: ' ' });
    expect(details).not.toHaveProperty('endsAt');
    expect(details).not.toHaveProperty('venue');
  });

  it('shows a saved session unchanged', () => {
    const details = readForm(form);
    expect(readForm(toForm({ id: 'e1', ...details }))).toEqual(details);
  });

  it('says what to correct', () => {
    expect(() => readForm({ ...form, title: ' ' })).toThrow('title');
    expect(() => readForm({ ...form, date: '' })).toThrow('start time');
    expect(() => readForm({ ...form, end: '18:00' })).toThrow('end time');
    for (const price of ['', 'six', '6.5', '-6', '6.505']) {
      expect(() => readForm({ ...form, price })).toThrow('price');
    }
  });
});
