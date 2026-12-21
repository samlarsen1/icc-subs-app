import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useSession } from '@/api/api-context';
import type { AgeGroup } from '@/api/types';
import { errorMessage } from '@/auth/auth-context';
import { Button, ErrorNote, Heading, Note, Screen } from '@/components/ui';
import { Palette } from '@/constants/theme';

const AGE_GROUPS: AgeGroup[] = ['U9', 'U10', 'U11', 'U12', 'U13', 'U14', 'U15', 'U16', 'U17'];

export default function AddChildScreen() {
  const { api } = useSession();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>();
  const [error, setError] = useState<string>();

  const save = async () => {
    if (!ageGroup) {
      setError('Choose an age group.');
      return;
    }
    try {
      await api.addChild({ firstName, lastName, ageGroup });
      router.dismissTo('/');
    } catch (reason) {
      setError(errorMessage(reason));
    }
  };

  return (
    <Screen title="Add your child" subtitle="We only keep a name and age group.">
      <ErrorNote message={error} />
      <Note>This is a test, so please use an invented name.</Note>
      <TextInput
        aria-label="First name"
        placeholder="First name"
        placeholderTextColor={Palette.muted}
        maxLength={60}
        value={firstName}
        onChangeText={setFirstName}
        style={styles.input}
      />
      <TextInput
        aria-label="Last name"
        placeholder="Last name"
        placeholderTextColor={Palette.muted}
        maxLength={60}
        value={lastName}
        onChangeText={setLastName}
        style={styles.input}
      />
      <Heading>Age group</Heading>
      <View role="radiogroup" aria-label="Age group" style={styles.options}>
        {AGE_GROUPS.map((group) => (
          <Pressable
            key={group}
            role="radio"
            aria-checked={group === ageGroup}
            onPress={() => setAgeGroup(group)}
            style={[styles.option, group === ageGroup && styles.selected]}
          >
            <Text style={[styles.optionText, group === ageGroup && styles.selectedText]}>
              {group}
            </Text>
          </Pressable>
        ))}
      </View>
      <Button label="Save" onPress={save} />
      <Button label="Cancel" outline onPress={() => router.dismissTo('/')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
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
