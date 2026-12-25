import { Redirect, Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native';

import { Button } from '@/components/ui';
import { WeightEditor } from '@/components/WeightEditor';
import { formatDay, isDateKey } from '@/lib/dates';
import { deleteWeight, saveWeight, useStore } from '@/lib/store';

export default function DayScreen() {
  const router = useRouter();
  const { date } = useLocalSearchParams<{ date: string }>();
  const { entries, settings, today } = useStore();

  if (!isDateKey(date) || date > today) return <Redirect href="/history" />;

  const savedKg = entries.find((entry) => entry.date === date)?.kg ?? null;
  // Start an empty day from the nearest weight before it, or failing that the first one after.
  const nearby =
    entries.findLast((entry) => entry.date < date) ?? entries.find((entry) => entry.date > date);
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.fill}>
      <Stack.Screen options={{ title: formatDay(date, today) }} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <WeightEditor
          key={`${date}-${settings.unit}`}
          title="Weight"
          unit={settings.unit}
          initialKg={savedKg ?? nearby?.kg ?? null}
          savedKg={savedKg}
          saveLabel="Save weight"
          onSave={(kg) => {
            saveWeight(date, kg);
            leave();
          }}
        />
        {savedKg !== null ? (
          <Button
            kind="secondary"
            label="Delete this day"
            onPress={() => {
              deleteWeight(date);
              leave();
            }}
          />
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { padding: 24, gap: 16, width: '100%', maxWidth: 560, alignSelf: 'center' },
});
