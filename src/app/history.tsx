import { useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/ui';
import { addDays, formatDay } from '@/lib/dates';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { formatWeight } from '@/lib/units';

const MIN_DAYS = 60;

/** Every day back to the first entry, and at least 60, so gaps can be filled in. */
function listDays(today: string, first: string | undefined): string[] {
  const days: string[] = [];
  for (let date = today; days.length < MIN_DAYS || (first && date >= first); ) {
    days.push(date);
    date = addDays(date, -1);
  }
  return days;
}

export default function HistoryScreen() {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { entries, settings, today } = useStore();
  const weights = new Map(entries.map((entry) => [entry.date, entry.kg]));

  return (
    <FlatList
      data={listDays(today, entries[0]?.date)}
      extraData={[entries, settings, theme]}
      keyExtractor={(date) => date}
      contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
      renderItem={({ item: date }) => {
        const kg = weights.get(date);
        return (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/day/[date]', params: { date } })}
            style={({ pressed }) => [
              styles.row,
              { borderColor: theme.grid, opacity: pressed ? 0.6 : 1 },
            ]}>
            <Text size={17}>{formatDay(date, today)}</Text>
            <Text size={17} font="semibold" color={kg === undefined ? 'accent' : 'text'}>
              {kg === undefined ? 'Add' : formatWeight(kg, settings.unit)}
            </Text>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 24, width: '100%', maxWidth: 560, alignSelf: 'center' },
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
});
