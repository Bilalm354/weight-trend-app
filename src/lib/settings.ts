import { MAX_KG, MIN_KG, type Unit } from './units';

export type ThemeChoice = 'system' | 'light' | 'dark';
export type Settings = {
  unit: Unit;
  goalKg: number | null;
  theme: ThemeChoice;
  healthSync: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  unit: 'kg',
  goalKg: null,
  theme: 'system',
  healthSync: false,
};

/** Falls back to the default for anything missing or damaged. */
export function parseSettings(json: string | null): Settings {
  let raw: Partial<Settings> = {};
  try {
    raw = (json && JSON.parse(json)) || {};
  } catch {
    // Damaged settings are not worth crashing over.
  }
  return {
    unit: raw.unit === 'st' ? 'st' : 'kg',
    goalKg:
      typeof raw.goalKg === 'number' && raw.goalKg >= MIN_KG && raw.goalKg <= MAX_KG
        ? raw.goalKg
        : null,
    theme: raw.theme === 'light' || raw.theme === 'dark' ? raw.theme : 'system',
    healthSync: raw.healthSync === true,
  };
}
