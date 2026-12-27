import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Person } from '@/api/types';
import { MaxContentWidth, Palette } from '@/constants/theme';

interface ScreenProps {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  children?: ReactNode;
  footer?: ReactNode;
}

export function Screen({ title, eyebrow, subtitle, children, footer }: ScreenProps) {
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.banner}>
        <Text style={styles.bannerText}>Test version: no real payments</Text>
      </View>
      <View style={styles.appbar}>
        <View style={styles.column}>
          {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
          <Text role="heading" aria-level={1} style={styles.title}>
            {title}
          </Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={[styles.column, styles.body]}>
        {children}
      </ScrollView>
      {footer}
    </SafeAreaView>
  );
}

interface ButtonProps {
  label: string;
  /** A second, smaller line inside the button. */
  note?: string;
  /** For screen readers, when the label alone does not say what it is for. */
  accessibleLabel?: string;
  onPress: () => void;
  outline?: boolean;
  small?: boolean;
  disabled?: boolean;
}

export function Button({
  label,
  note,
  accessibleLabel,
  onPress,
  outline,
  small,
  disabled,
}: ButtonProps) {
  return (
    <Pressable
      role="button"
      aria-label={accessibleLabel}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        outline && styles.buttonOutline,
        small && styles.buttonSmall,
        (pressed || disabled) && styles.dimmed,
      ]}
    >
      <Text style={[styles.buttonText, outline && styles.buttonTextOutline]}>{label}</Text>
      {note ? (
        <Text style={[styles.buttonNote, outline && styles.buttonTextOutline]}>{note}</Text>
      ) : null}
    </Pressable>
  );
}

export function Card({ children, highlight }: { children: ReactNode; highlight?: boolean }) {
  return <View style={[styles.card, highlight && styles.cardHighlight]}>{children}</View>;
}

export function Row({ children }: { children: ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

export function PersonLabel({ person, note }: { person: Person; note?: string }) {
  return (
    <View style={styles.grow}>
      <Text style={styles.name}>
        {person.firstName} {person.lastName}
      </Text>
      <Text style={styles.meta}>{[person.ageGroup, note].filter(Boolean).join(' · ')}</Text>
    </View>
  );
}

const CHIPS = {
  paid_card: { label: 'Paid', background: Palette.greenSoft, color: Palette.greenDark },
  paid_bank: { label: 'Paid', background: Palette.greenSoft, color: Palette.greenDark },
  paid_cash: { label: 'Cash', background: Palette.amberSoft, color: Palette.amberInk },
  unpaid: { label: 'Not paid', background: Palette.redSoft, color: Palette.ball },
  published: { label: 'Published', background: Palette.greenSoft, color: Palette.greenDark },
  draft: { label: 'Draft', background: Palette.amberSoft, color: Palette.amberInk },
} as const;

export function StatusChip({ status }: { status: keyof typeof CHIPS }) {
  const chip = CHIPS[status];
  return (
    <View style={[styles.chip, { backgroundColor: chip.background }]}>
      <Text style={[styles.chipText, { color: chip.color }]}>{chip.label}</Text>
    </View>
  );
}

export function Heading({ children }: { children: ReactNode }) {
  return (
    <Text role="heading" aria-level={2} style={styles.heading}>
      {children}
    </Text>
  );
}

export function Name({ children }: { children: ReactNode }) {
  return <Text style={styles.name}>{children}</Text>;
}

export function Note({ children }: { children: ReactNode }) {
  return <Text style={styles.meta}>{children}</Text>;
}

export function ErrorNote({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <View role="alert" style={styles.error}>
      <Text style={styles.errorText}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Palette.cream },
  banner: { backgroundColor: Palette.amberSoft, padding: 6 },
  bannerText: { color: Palette.amberInk, fontSize: 12, fontWeight: '600', textAlign: 'center' },
  appbar: { backgroundColor: Palette.green, paddingHorizontal: 20, paddingVertical: 16 },
  column: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  eyebrow: { color: Palette.white, fontSize: 12, textTransform: 'uppercase' },
  title: { color: Palette.white, fontSize: 22, fontWeight: '700' },
  subtitle: { color: Palette.white, fontSize: 13, marginTop: 2 },
  scroll: { flex: 1 },
  body: { padding: 16, gap: 12 },
  button: {
    minHeight: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.green,
    backgroundColor: Palette.green,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  buttonOutline: { backgroundColor: Palette.paper, borderColor: Palette.line },
  buttonSmall: { minHeight: 40, borderRadius: 10 },
  buttonText: { color: Palette.white, fontSize: 16, fontWeight: '600' },
  buttonNote: { color: Palette.white, fontSize: 14, marginTop: 2, textAlign: 'center' },
  buttonTextOutline: { color: Palette.ink },
  dimmed: { opacity: 0.5 },
  card: {
    backgroundColor: Palette.paper,
    borderColor: Palette.line,
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 12,
  },
  cardHighlight: { backgroundColor: Palette.greenSoft, borderColor: '#c9dfcf' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  grow: { flex: 1 },
  name: { color: Palette.ink, fontSize: 16, fontWeight: '600' },
  meta: { color: Palette.muted, fontSize: 14, lineHeight: 20 },
  heading: { color: Palette.muted, fontSize: 13, fontWeight: '700', textTransform: 'uppercase' },
  chip: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  chipText: { fontSize: 12, fontWeight: '700' },
  error: { backgroundColor: Palette.redSoft, borderRadius: 12, padding: 12 },
  errorText: { color: Palette.ball, fontSize: 14 },
});
