/** Everything is stored in kilograms. Units only affect typing and display. */
export type Unit = 'kg' | 'st';

const KG_PER_LB = 0.45359237;
const LB_PER_STONE = 14;
export const MIN_KG = 20;
export const MAX_KG = 400;
const MINUS = '\u2212';

const round = (value: number, places = 1) => {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
};

export const kgToLb = (kg: number) => kg / KG_PER_LB;
export const lbToKg = (lb: number) => lb * KG_PER_LB;

/** Rounds pounds first, so 13.96 lb rolls over to the next stone instead of showing "14.0 lb". */
export function toStone(kg: number): { stone: number; pounds: number } {
  const lb = round(kgToLb(kg));
  const stone = Math.floor(lb / LB_PER_STONE);
  return { stone, pounds: round(lb - stone * LB_PER_STONE) };
}

export type WeightPart = { value: string; label: string };

export function weightParts(kg: number, unit: Unit): WeightPart[] {
  if (unit === 'kg') return [{ value: kg.toFixed(1), label: 'kg' }];
  const { stone, pounds } = toStone(kg);
  return [
    { value: String(stone), label: 'st' },
    { value: pounds.toFixed(1), label: 'lb' },
  ];
}

export function formatWeight(kg: number, unit: Unit): string {
  return weightParts(kg, unit)
    .map((part) => `${part.value} ${part.label}`)
    .join(' ');
}

/** "−0.6 kg" or "+1.3 lb". */
export function formatChange(kg: number, unit: Unit): string {
  const value = round(unit === 'kg' ? kg : kgToLb(kg));
  const sign = value > 0 ? '+' : value < 0 ? MINUS : '';
  return `${sign}${Math.abs(value).toFixed(1)} ${unit === 'kg' ? 'kg' : 'lb'}`;
}

/** One tap of the − or + button: 0.1 kg, or 0.2 lb. */
export function stepWeight(kg: number, unit: Unit, direction: 1 | -1): number {
  const next =
    unit === 'kg'
      ? round(round(kg) + direction * 0.1)
      : lbToKg(round((Math.round(kgToLb(kg) * 5) + direction) / 5));
  return Math.min(MAX_KG, Math.max(MIN_KG, next));
}

export function stepLabel(unit: Unit): string {
  return unit === 'kg' ? '0.1 kilograms' : '0.2 pounds';
}

function parseNumber(text: string): number | null {
  const clean = text.trim().replace(',', '.');
  return /^(\d+\.?\d*|\.\d+)$/.test(clean) ? Number(clean) : null;
}

/** Text for the input boxes: one for kg, two for stone and pounds. */
export function toFields(kg: number | null, unit: Unit): string[] {
  if (kg === null) return unit === 'kg' ? [''] : ['', ''];
  return weightParts(kg, unit).map((part) => part.value);
}

/** Null when the boxes do not hold a believable weight. */
export function parseFields(fields: string[], unit: Unit): number | null {
  let kg: number | null;
  if (unit === 'kg') {
    kg = parseNumber(fields[0]);
  } else {
    const stone = parseNumber(fields[0]);
    const pounds = fields[1].trim() === '' ? 0 : parseNumber(fields[1]);
    if (stone === null || pounds === null || pounds >= LB_PER_STONE) return null;
    kg = lbToKg(stone * LB_PER_STONE + pounds);
  }
  return kg !== null && kg >= MIN_KG && kg <= MAX_KG ? kg : null;
}
