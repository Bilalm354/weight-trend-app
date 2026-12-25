import { toDateKey } from '@/lib/dates';
import type { ThemeChoice } from '@/lib/settings';
import { getTrend, type Entry } from '@/lib/stats';
import type { Unit } from '@/lib/units';

export type WidgetData = {
  entries: Entry[];
  today: string;
  unit: Unit;
  theme: ThemeChoice;
};

export function widgetSummary({ entries, today }: WidgetData) {
  const trend = getTrend(entries, today);
  return {
    averageKg: trend.current?.kg ?? null,
    changeKg: trend.changeKg,
    loggedToday: entries.some((entry) => entry.date === today),
  };
}

export function todayKey() {
  return toDateKey(new Date());
}
