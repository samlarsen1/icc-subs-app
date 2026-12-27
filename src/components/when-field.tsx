import { TextField } from './fields';

export interface WhenFieldProps {
  kind: 'date' | 'time';
  label: string;
  value: string;
  onChange: (value: string) => void;
}

/** A date (2030-01-31) or time (18:00). The web version uses the browser's own picker. */
export function WhenField({ kind, ...field }: WhenFieldProps) {
  return <TextField {...field} placeholder={kind === 'date' ? 'YYYY-MM-DD' : 'HH:MM'} />;
}
