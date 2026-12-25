import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Section, Segments, Text } from '@/components/ui';
import { WeightEditor } from '@/components/WeightEditor';
import { healthSupported, openHealthSettings, requestHealthAccess } from '@/lib/health';
import { refresh, updateSettings, useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { entries, settings } = useStore();

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.fill}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}>
        <Segments
          label="Units"
          value={settings.unit}
          options={[
            { value: 'kg', label: 'Kilograms' },
            { value: 'st', label: 'Stone and lb' },
          ]}
          onChange={(unit) => updateSettings({ unit })}
        />
        <Segments
          label="Theme"
          value={settings.theme}
          options={[
            { value: 'system', label: 'Match phone' },
            { value: 'light', label: 'White' },
            { value: 'dark', label: 'Black' },
          ]}
          onChange={(theme) => updateSettings({ theme })}
        />
        <Section title="Goal weight">
          <WeightEditor
            key={`${settings.unit}-${settings.goalKg}`}
            title="Goal"
            unit={settings.unit}
            initialKg={settings.goalKg ?? entries.at(-1)?.kg ?? null}
            savedKg={settings.goalKg}
            saveLabel="Save goal"
            onSave={(goalKg) => updateSettings({ goalKg })}
          />
          {settings.goalKg !== null ? (
            <Button
              kind="secondary"
              label="Remove goal"
              onPress={() => updateSettings({ goalKg: null })}
            />
          ) : null}
        </Section>
        {healthSupported ? <HealthSection /> : null}
        <Section title="Your data">
          <Text color="muted">
            Your weights stay on this phone. The app has no account and no internet access.
            Uninstalling it deletes them.
          </Text>
        </Section>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function HealthSection() {
  const theme = useTheme();
  const { settings, healthError } = useStore();
  const [problem, setProblem] = useState<string | null>(null);

  const toggle = async (on: boolean) => {
    setProblem(null);
    if (!on) {
      updateSettings({ healthSync: false });
      return;
    }
    try {
      const access = await requestHealthAccess();
      if (access === 'granted') {
        updateSettings({ healthSync: true });
        await refresh();
      } else {
        setProblem(
          access === 'denied'
            ? 'Weight access was not allowed. You can turn it on in Health Connect.'
            : 'Health Connect is not available on this phone.',
        );
      }
    } catch {
      setProblem('Health Connect did not respond. Try again.');
    }
  };

  const message = problem ?? (settings.healthSync ? healthError : null);
  return (
    <Section title="Health Connect">
      <View style={styles.switchRow}>
        <Text style={styles.fill}>Import weights when the app opens</Text>
        <Switch
          accessibilityLabel="Import weights from Health Connect"
          value={settings.healthSync}
          onValueChange={(on) => void toggle(on)}
          trackColor={{ true: theme.accent, false: theme.button }}
          thumbColor={settings.healthSync ? theme.onAccent : theme.muted}
        />
      </View>
      <Text color="muted">
        Brings in weights that Renpho Health, Garmin Connect and other apps share with Health
        Connect. The first reading of each day is used. Weights you type in are never replaced.
      </Text>
      {message ? <Text accessibilityLiveRegion="polite">{message}</Text> : null}
      <Button kind="secondary" label="Open Health Connect" onPress={openHealthSettings} />
    </Section>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { padding: 24, gap: 32, width: '100%', maxWidth: 560, alignSelf: 'center' },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 48 },
});
