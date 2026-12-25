import { toDateKey, type DateKey } from './dates';
import { MAX_KG, MIN_KG } from './units';

export type Source = 'manual' | 'health';
/**
 * One row per day. A deleted day stays as a hidden row, so the next
 * Health Connect import does not bring it back.
 */
export type WeightRow = { date: DateKey; kg: number; source: Source; hidden: boolean };
export type Reading = { time: string; kg: number };

/**
 * Rows to write after an import. The first reading of each day wins, and
 * weights that were typed in or deleted by hand are never touched.
 */
export function mergeReadings(rows: WeightRow[], readings: Reading[]): WeightRow[] {
  const firstOfDay = new Map<DateKey, Reading>();
  for (const reading of readings) {
    const time = Date.parse(reading.time);
    if (Number.isNaN(time) || !(reading.kg >= MIN_KG && reading.kg <= MAX_KG)) continue;
    const date = toDateKey(new Date(time));
    const seen = firstOfDay.get(date);
    if (!seen || time < Date.parse(seen.time)) firstOfDay.set(date, reading);
  }

  const existing = new Map(rows.map((row) => [row.date, row]));
  const changed: WeightRow[] = [];
  for (const [date, { kg }] of firstOfDay) {
    const row = existing.get(date);
    if (row && (row.source === 'manual' || row.hidden || row.kg === kg)) continue;
    changed.push({ date, kg, source: 'health', hidden: false });
  }
  return changed;
}
