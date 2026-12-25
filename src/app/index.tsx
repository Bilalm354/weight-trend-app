import { useRouter } from 'expo-router';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { TrendChart } from '@/components/TrendChart';
import { Text } from '@/components/ui';
import { WeightEditor } from '@/components/WeightEditor';
import { addDays, formatDay } from '@/lib/dates';
import { describeGoal } from '@/lib/goal';
import { getTrend } from '@/lib/stats';
import { saveWeight, useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { formatChange, formatWeight, weightParts } from '@/lib/units';

export default function HomeScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { entries, settings, today } = useStore();
  const { unit, goalKg } = settings;

  const { current, previous, changeKg } = getTrend(entries, today);
  const todayKg = entries.find((entry) => entry.date === today)?.kg ?? null;
  const last = entries.findLast((entry) => entry.date < today) ?? null;
  const partial = current && previous && (current.count < 4 || previous.count < 4);

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior="padding" style={styles.safe}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <View>
            <View style={styles.top}>
              <Text size={17} font="medium" color="muted" accessibilityRole="header">
                7-day average
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Settings"
                hitSlop={8}
                onPress={() => router.push('/settings')}
                style={styles.icon}>
                <Svg width={26} height={26} viewBox="0 0 24 24">
                  <Path
                    d="M4 7h9M19 7h1M4 17h1M11 17h9M16 4.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5M8 14.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5"
                    stroke={theme.text}
                    strokeWidth={2}
                    strokeLinecap="round"
                    fill="none"
                  />
                </Svg>
              </Pressable>
            </View>
            {current ? (
              <View style={styles.hero}>
                {weightParts(current.kg, unit).map((part) => (
                  <View key={part.label} style={styles.heroPart}>
                    <Text
                      font="number"
                      maxFontSizeMultiplier={1.1}
                      style={unit === 'kg' ? styles.heroKg : styles.heroStone}>
                      {part.value}
                    </Text>
                    <Text size={28} font="medium" color="muted" maxFontSizeMultiplier={1.1}>
                      {part.label}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text size={28} font="semibold" style={styles.emptyHero}>
                {entries.length === 0
                  ? 'Log your weight to start your trend'
                  : 'Nothing logged in the last 7 days'}
              </Text>
            )}
            {changeKg !== null ? (
              <Text size={19} font="semibold" color="accent">
                {formatChange(changeKg, unit)} on last week
              </Text>
            ) : current ? (
              <Text color="muted">Your weekly change appears once last week has a weight too.</Text>
            ) : null}
            {partial ? (
              <Text size={15} color="muted">
                Based on {current.count} of 7 days, against {previous.count} last week
              </Text>
            ) : null}
            {current && goalKg !== null ? (
              <Text size={16} color="muted">
                {describeGoal(current.kg, goalKg, unit)}
              </Text>
            ) : null}
          </View>

          {entries.length > 0 ? (
            <View>
              <TrendChart entries={entries} today={today} unit={unit} goalKg={goalKg} />
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/history')}
                style={styles.link}>
                <Text font="semibold" color="accent">
                  Edit past days
                </Text>
              </Pressable>
            </View>
          ) : null}

          <View style={styles.editor}>
            <WeightEditor
              key={`${today}-${unit}-${todayKg ?? last?.kg}`}
              title="Today"
              hint={
                last
                  ? `${last.date === addDays(today, -1) ? 'Yesterday' : formatDay(last.date, today)} ${formatWeight(last.kg, unit)}`
                  : undefined
              }
              unit={unit}
              initialKg={todayKg ?? last?.kg ?? null}
              savedKg={todayKg}
              saveLabel={todayKg === null ? 'Save weight' : 'Update today'}
              onSave={(kg) => saveWeight(today, kg)}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: {
    flexGrow: 1,
    padding: 24,
    gap: 24,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  icon: { width: 44, height: 44, alignItems: 'flex-end', justifyContent: 'center' },
  hero: { flexDirection: 'row', gap: 12 },
  heroPart: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  heroKg: { fontSize: 112, lineHeight: 116, letterSpacing: -3 },
  heroStone: { fontSize: 76, lineHeight: 88, letterSpacing: -2 },
  emptyHero: { lineHeight: 34, marginVertical: 8 },
  link: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  editor: { marginTop: 'auto' },
});
