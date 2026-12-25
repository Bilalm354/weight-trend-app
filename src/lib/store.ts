import { useSyncExternalStore } from 'react';

import { refreshWidgets } from '@/widget/refresh';

import { toDateKey, type DateKey } from './dates';
import { readWeights } from './health';
import { mergeReadings, type WeightRow } from './records';
import type { Settings } from './settings';
import type { Entry } from './stats';
import { loadRows, loadSettings, saveRows, saveSettings } from './storage';

export type State = {
  today: DateKey;
  rows: WeightRow[];
  /** Visible days, oldest first. */
  entries: Entry[];
  settings: Settings;
  healthError: string | null;
};

const visible = (rows: WeightRow[]): Entry[] =>
  rows.filter((row) => !row.hidden).map(({ date, kg }) => ({ date, kg }));

let state: State | undefined;
const listeners = new Set<() => void>();

export function getState(): State {
  if (!state) {
    const rows = loadRows();
    state = {
      today: toDateKey(new Date()),
      rows,
      entries: visible(rows),
      settings: loadSettings(),
      healthError: null,
    };
  }
  return state;
}

function setState(patch: Partial<State>) {
  state = { ...getState(), ...patch };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useStore(): State {
  return useSyncExternalStore(subscribe, getState, getState);
}

function writeRows(changed: WeightRow[]) {
  if (changed.length === 0) return;
  saveRows(changed);
  const byDate = new Map(getState().rows.map((row) => [row.date, row]));
  for (const row of changed) byDate.set(row.date, row);
  const rows = [...byDate.values()].sort((a, b) => (a.date < b.date ? -1 : 1));
  setState({ rows, entries: visible(rows) });
}

export function saveWeight(date: DateKey, kg: number) {
  writeRows([{ date, kg, source: 'manual', hidden: false }]);
  void refreshWidgets();
}

export function deleteWeight(date: DateKey) {
  const row = getState().rows.find((item) => item.date === date);
  if (!row) return;
  writeRows([{ ...row, hidden: true }]);
  void refreshWidgets();
}

export function updateSettings(patch: Partial<Settings>) {
  const settings = { ...getState().settings, ...patch };
  saveSettings(settings);
  setState({ settings });
  void refreshWidgets();
}

/** Runs when the app opens or comes back to the front. */
export async function refresh() {
  const today = toDateKey(new Date());
  if (today !== getState().today) setState({ today });
  if (getState().settings.healthSync) {
    try {
      const readings = await readWeights();
      writeRows(mergeReadings(getState().rows, readings));
      setState({ healthError: null });
    } catch (error) {
      setState({ healthError: error instanceof Error ? error.message : 'Import failed' });
    }
  }
  await refreshWidgets();
}

/** Tests only: forget what is in memory and read storage again. */
export function resetForTests() {
  state = undefined;
}
