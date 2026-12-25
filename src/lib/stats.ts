import { addDays, type DateKey } from './dates';

export type Entry = { date: DateKey; kg: number };
export type Average = { kg: number; count: number };
export type Trend = {
  /** Mean of the entries in the last 7 days, today included. */
  current: Average | null;
  /** The 7 days before that. */
  previous: Average | null;
  /** current − previous, or null when either week is empty. */
  changeKg: number | null;
};

export const WINDOW = 7;

/** Missing days are left out rather than guessed. */
export function averageEnding(entries: Entry[], end: DateKey, days = WINDOW): Average | null {
  const start = addDays(end, 1 - days);
  const inWindow = entries.filter((entry) => entry.date >= start && entry.date <= end);
  if (inWindow.length === 0) return null;
  const total = inWindow.reduce((sum, entry) => sum + entry.kg, 0);
  return { kg: total / inWindow.length, count: inWindow.length };
}

export function getTrend(entries: Entry[], today: DateKey): Trend {
  const current = averageEnding(entries, today);
  const previous = averageEnding(entries, addDays(today, -WINDOW));
  return {
    current,
    previous,
    changeKg: current && previous ? current.kg - previous.kg : null,
  };
}
