import { addDays, type DateKey } from './dates';
import { averageEnding, type Entry } from './stats';
import { kgToLb, lbToKg, toStone, type Unit } from './units';

export const CHART_DAYS = 28;

type Point = { x: number; y: number };
export type Chart = {
  dots: Point[];
  /** SVG path of the 7-day average. Breaks where a whole week is missing. */
  line: string;
  end: Point | null;
  ticks: { y: number; label: string }[];
  goalY: number | null;
};

type Options = {
  entries: Entry[];
  today: DateKey;
  width: number;
  height: number;
  unit?: Unit;
  goalKg?: number | null;
  days?: number;
  padding?: number;
};

/** The smallest round step that gives four gridlines or fewer. */
function tickValues(min: number, max: number): number[] {
  const step = [0.5, 1, 2, 5, 10, 20, 50].find((size) => (max - min) / size <= 4) ?? 100;
  const values: number[] = [];
  for (let value = Math.ceil(min / step) * step; value <= max; value += step) values.push(value);
  return values;
}

function tickLabel(kg: number, value: number, unit: Unit): string {
  if (unit === 'kg') return Number.isInteger(value) ? String(value) : value.toFixed(1);
  const { stone, pounds } = toStone(kg);
  return `${stone}st ${pounds}`;
}

export function buildChart({
  entries,
  today,
  width,
  height,
  unit = 'kg',
  goalKg = null,
  days = CHART_DAYS,
  padding = 8,
}: Options): Chart {
  const start = addDays(today, 1 - days);
  const byDate = new Map(entries.map((entry) => [entry.date, entry.kg]));
  const daily = Array.from({ length: days }, (_, index) => {
    const date = addDays(start, index);
    return {
      index,
      kg: byDate.get(date) ?? null,
      average: averageEnding(entries, date)?.kg ?? null,
    };
  });

  const values = daily.flatMap((day) => [day.kg, day.average]).filter((kg) => kg !== null);
  if (values.length === 0) return { dots: [], line: '', end: null, ticks: [], goalY: null };

  // At least 2 kg tall, so tiny daily wobbles do not look like big swings.
  const middle = (Math.min(...values) + Math.max(...values)) / 2;
  const span = Math.max(2, (Math.max(...values) - Math.min(...values)) * 1.1);
  const min = middle - span / 2;
  const max = middle + span / 2;

  const x = (index: number) => padding + (index / (days - 1)) * (width - padding * 2);
  const y = (kg: number) => padding + ((max - kg) / span) * (height - padding * 2);

  let line = '';
  let drawing = false;
  let end: Point | null = null;
  for (const day of daily) {
    if (day.average === null) {
      drawing = false;
      continue;
    }
    end = { x: x(day.index), y: y(day.average) };
    line += `${drawing ? 'L' : 'M'}${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
    drawing = true;
  }

  const toUnit = unit === 'kg' ? (kg: number) => kg : kgToLb;
  const toKg = unit === 'kg' ? (value: number) => value : lbToKg;
  return {
    dots: daily.flatMap((day) => (day.kg === null ? [] : [{ x: x(day.index), y: y(day.kg) }])),
    line,
    end,
    ticks: tickValues(toUnit(min), toUnit(max)).map((value) => ({
      y: y(toKg(value)),
      label: tickLabel(toKg(value), value, unit),
    })),
    goalY: goalKg !== null && goalKg >= min && goalKg <= max ? y(goalKg) : null,
  };
}
