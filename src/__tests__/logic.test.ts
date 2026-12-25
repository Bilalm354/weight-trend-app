import { buildChart } from '@/lib/chart';
import { addDays, formatDay, isDateKey, toDateKey } from '@/lib/dates';
import { describeGoal } from '@/lib/goal';
import { mergeReadings, type WeightRow } from '@/lib/records';
import { DEFAULT_SETTINGS, parseSettings } from '@/lib/settings';
import { averageEnding, getTrend } from '@/lib/stats';
import { formatChange, formatWeight, lbToKg, parseFields, stepWeight, toFields } from '@/lib/units';

import { ENTRIES, TODAY } from './helpers';

describe('dates', () => {
  it('uses the local day and crosses months, years and clock changes', () => {
    expect(toDateKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-29', 1)).toBe('2026-03-30');
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
  });

  it('rejects days that do not exist', () => {
    expect(isDateKey('2026-02-30')).toBe(false);
    expect(isDateKey('nope')).toBe(false);
    expect(isDateKey('2026-02-28')).toBe(true);
  });

  it('names nearby days', () => {
    expect(formatDay(TODAY, TODAY)).toBe('Today');
    expect(formatDay('2026-12-24', TODAY)).toBe('Yesterday');
    expect(formatDay('2026-12-12', TODAY)).toBe('Sat 12 Dec');
    expect(formatDay('2025-12-12', TODAY)).toBe('Fri 12 Dec 2025');
  });
});

describe('trend', () => {
  it('compares the last 7 days with the 7 before', () => {
    const { current, previous, changeKg } = getTrend(ENTRIES, TODAY);
    expect(current?.kg).toBeCloseTo(534.5 / 7);
    expect(previous?.kg).toBeCloseTo(77);
    expect(formatChange(changeKg!, 'kg')).toBe('−0.6 kg');
  });

  it('averages only the days that were logged', () => {
    const entries = [
      { date: addDays(TODAY, -6), kg: 80 },
      { date: TODAY, kg: 78 },
    ];
    expect(averageEnding(entries, TODAY)).toEqual({ kg: 79, count: 2 });
  });

  it('leaves out day 8 and future days', () => {
    const entries = [
      { date: addDays(TODAY, -7), kg: 200 },
      { date: TODAY, kg: 78 },
      { date: addDays(TODAY, 1), kg: 200 },
    ];
    expect(averageEnding(entries, TODAY)?.kg).toBe(78);
  });

  it('gives no change when a week is empty', () => {
    expect(getTrend([{ date: TODAY, kg: 78 }], TODAY).changeKg).toBeNull();
    expect(getTrend([], TODAY)).toEqual({ current: null, previous: null, changeKg: null });
  });
});

describe('units', () => {
  it('formats both units', () => {
    expect(formatWeight(76.357, 'kg')).toBe('76.4 kg');
    expect(formatWeight(lbToKg(168.4), 'st')).toBe('12 st 0.4 lb');
    expect(formatChange(0.6, 'st')).toBe('+1.3 lb');
    expect(formatChange(-0.04, 'kg')).toBe('0.0 kg');
  });

  it('rolls 13.96 lb over to the next stone', () => {
    expect(formatWeight(lbToKg(167.96), 'st')).toBe('12 st 0.0 lb');
  });

  it('steps without collecting rounding errors', () => {
    let kg = 76;
    for (let i = 0; i < 30; i++) kg = stepWeight(kg, 'kg', -1);
    expect(kg).toBe(73);
    expect(formatWeight(stepWeight(lbToKg(168), 'st', -1), 'st')).toBe('11 st 13.8 lb');
  });

  it('reads typed weights, including decimal commas', () => {
    expect(parseFields(['75,9'], 'kg')).toBe(75.9);
    expect(parseFields(['12', ''], 'st')).toBeCloseTo(lbToKg(168));
    expect(parseFields(['12', '14'], 'st')).toBeNull();
    for (const bad of ['', '.', '7.5.1', '-70', '759', '7']) {
      expect(parseFields([bad], 'kg')).toBeNull();
    }
  });

  it('survives a round trip through the stone and pounds boxes', () => {
    const kg = parseFields(['12', '3.4'], 'st');
    expect(toFields(kg, 'st')).toEqual(['12', '3.4']);
  });
});

describe('goal', () => {
  it('says how far the average is from the goal', () => {
    expect(describeGoal(76.4, 73, 'kg')).toBe('3.4 kg above your 73.0 kg goal');
    expect(describeGoal(72.5, 73, 'kg')).toBe('0.5 kg below your 73.0 kg goal');
    expect(describeGoal(73.02, 73, 'kg')).toBe('At your 73.0 kg goal');
  });
});

describe('chart', () => {
  const size = { today: TODAY, width: 300, height: 200 };

  it('keeps everything inside the drawing', () => {
    const chart = buildChart({ entries: ENTRIES, ...size });
    expect(chart.dots).toHaveLength(14);
    for (const point of [...chart.dots, chart.end!]) {
      expect(point.x).toBeGreaterThanOrEqual(0);
      expect(point.x).toBeLessThanOrEqual(300);
      expect(point.y).toBeGreaterThanOrEqual(0);
      expect(point.y).toBeLessThanOrEqual(200);
    }
  });

  it('breaks the line when a whole week is missing', () => {
    const entries = [
      { date: addDays(TODAY, -20), kg: 78 },
      { date: TODAY, kg: 77 },
    ];
    expect(buildChart({ entries, ...size }).line.match(/M/g)).toHaveLength(2);
  });

  it('draws the goal only when it is in view', () => {
    expect(buildChart({ entries: ENTRIES, ...size, goalKg: 76.5 }).goalY).not.toBeNull();
    expect(buildChart({ entries: ENTRIES, ...size, goalKg: 60 }).goalY).toBeNull();
  });

  it('copes with no data and gives readable stone labels', () => {
    expect(buildChart({ entries: [], ...size }).line).toBe('');
    const { ticks } = buildChart({ entries: ENTRIES, ...size, unit: 'st' });
    expect(ticks.length).toBeGreaterThan(1);
    expect(ticks[0].label).toMatch(/^1[12]st \d/);
  });
});

describe('Health Connect import', () => {
  const at = (day: number, hour: number) => new Date(2026, 11, day, hour).toISOString();
  const row = (patch: Partial<WeightRow>): WeightRow => ({
    date: '2026-12-20',
    kg: 77,
    source: 'manual',
    hidden: false,
    ...patch,
  });

  it('uses the first reading of each day, whatever order they arrive in', () => {
    const readings = [
      { time: at(20, 21), kg: 78 },
      { time: at(20, 7), kg: 76.5 },
      { time: at(21, 7), kg: 76.4 },
    ];
    expect(mergeReadings([], readings)).toEqual([
      row({ kg: 76.5, source: 'health' }),
      row({ date: '2026-12-21', kg: 76.4, source: 'health' }),
    ]);
  });

  it('never replaces typed or deleted days', () => {
    const readings = [{ time: at(20, 7), kg: 76.5 }];
    expect(mergeReadings([row({})], readings)).toEqual([]);
    expect(mergeReadings([row({ source: 'health', hidden: true })], readings)).toEqual([]);
  });

  it('updates an imported day that changed, and skips one that did not', () => {
    const old = [row({ source: 'health' })];
    expect(mergeReadings(old, [{ time: at(20, 7), kg: 76.5 }])).toHaveLength(1);
    expect(mergeReadings(old, [{ time: at(20, 7), kg: 77 }])).toEqual([]);
  });

  it('ignores impossible readings', () => {
    const readings = [
      { time: at(20, 7), kg: 0 },
      { time: 'bad', kg: 76 },
      { time: at(20, 8), kg: Number.NaN },
    ];
    expect(mergeReadings([], readings)).toEqual([]);
  });
});

describe('settings', () => {
  it('recovers from missing or damaged data', () => {
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('{oops')).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('null')).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('{"unit":"st","goalKg":-4,"theme":"pink"}')).toEqual({
      ...DEFAULT_SETTINGS,
      unit: 'st',
    });
  });
});
