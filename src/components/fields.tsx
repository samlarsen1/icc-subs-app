import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Palette } from '@/constants/theme';

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  maxLength = 100,
  onSubmit,
}: FieldProps & { placeholder?: string; maxLength?: number; onSubmit?: () => void }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        aria-label={label}
        placeholder={placeholder}
        placeholderTextColor={Palette.muted}
        maxLength={maxLength}
        value={value}
        onChangeText={onChange}
        onSubmitEditing={onSubmit}
        style={styles.input}
      />
    </View>
  );
}

interface ChoiceProps<T extends string> {
  label: string;
  options: readonly { value: T; label: string }[];
  value?: T;
  onChange: (value: T) => void;
}

export function Choice<T extends string>({ label, options, value, onChange }: ChoiceProps<T>) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View role="radiogroup" aria-label={label} style={styles.options}>
        {options.map((option) => (
          <Pressable
            key={option.value}
            role="radio"
            aria-checked={option.value === value}
            onPress={() => onChange(option.value)}
            style={[styles.option, option.value === value && styles.selected]}
          >
            <Text style={[styles.optionText, option.value === value && styles.selectedText]}>
              {option.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  label: { color: Palette.ink, fontSize: 14, fontWeight: '600' },
  input: {
    backgroundColor: Palette.paper,
    borderColor: Palette.line,
    borderWidth: 1,
    borderRadius: 12,
    color: Palette.ink,
    fontSize: 16,
    padding: 14,
  },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: {
    backgroundColor: Palette.paper,
    borderColor: Palette.line,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  selected: { backgroundColor: Palette.green, borderColor: Palette.green },
  optionText: { color: Palette.ink, fontWeight: '600' },
  selectedText: { color: Palette.white },
});
