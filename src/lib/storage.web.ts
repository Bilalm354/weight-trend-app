import type { WeightRow } from './records';
import { parseSettings, type Settings } from './settings';

/** The web build is only a development preview, so plain localStorage is enough. */
const ROWS = 'weight-trend.rows';
const SETTINGS = 'weight-trend.settings';

export function loadRows(): WeightRow[] {
  return JSON.parse(localStorage.getItem(ROWS) ?? '[]');
}

export function saveRows(rows: WeightRow[]): void {
  const all = new Map(loadRows().map((row) => [row.date, row]));
  for (const row of rows) all.set(row.date, row);
  const sorted = [...all.values()].sort((a, b) => (a.date < b.date ? -1 : 1));
  localStorage.setItem(ROWS, JSON.stringify(sorted));
}

export function loadSettings(): Settings {
  return parseSettings(localStorage.getItem(SETTINGS));
}

export function saveSettings(settings: Settings): void {
  localStorage.setItem(SETTINGS, JSON.stringify(settings));
}
