import type { CSSProperties } from 'react';

import { Palette } from '@/constants/theme';

import type { WhenFieldProps } from './when-field';

export function WhenField({ kind, label, value, onChange }: WhenFieldProps) {
  return (
    <label style={styles.label}>
      {label}
      <input
        type={kind}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        style={styles.input}
      />
    </label>
  );
}

const FONT = 'system-ui, sans-serif';

const styles: Record<'label' | 'input', CSSProperties> = {
  label: {
    color: Palette.ink,
    display: 'flex',
    flexDirection: 'column',
    fontFamily: FONT,
    fontSize: 14,
    fontWeight: 600,
    gap: 6,
  },
  input: {
    backgroundColor: Palette.paper,
    border: `1px solid ${Palette.line}`,
    borderRadius: 12,
    color: Palette.ink,
    fontFamily: FONT,
    fontSize: 16,
    padding: 14,
  },
};
