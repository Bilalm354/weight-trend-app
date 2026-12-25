import { addDays } from '@/lib/dates';
import { DEFAULT_SETTINGS, type Settings } from '@/lib/settings';
import * as storage from '@/lib/storage';
import { resetForTests } from '@/lib/store';

/** The weights used in the mockups: this week averages 76.4, last week 77.0. */
export const TODAY = '2026-12-25';
export const WEIGHTS = [
  77.3, 77.3, 77.2, 76.7, 77.0, 76.6, 76.9, 76.8, 76.4, 76.6, 76.2, 76.5, 76.1, 75.9,
];
export const ENTRIES = WEIGHTS.map((kg, index) => ({
  date: addDays(TODAY, index - WEIGHTS.length + 1),
  kg,
}));

export function seed(entries = ENTRIES, settings: Partial<Settings> = {}) {
  const { memory } = storage as unknown as { memory: { rows: Map<string, unknown> } };
  memory.rows.clear();
  storage.saveRows(entries.map((entry) => ({ ...entry, source: 'manual', hidden: false })));
  storage.saveSettings({ ...DEFAULT_SETTINGS, ...settings });
  resetForTests();
}
