import type { Reading } from './records';

/** Health Connect only exists on Android. See health.android.ts. */
export const healthSupported: boolean = false;

export type HealthAccess = 'granted' | 'denied' | 'unavailable';

export async function requestHealthAccess(): Promise<HealthAccess> {
  return 'unavailable';
}

export async function readWeights(): Promise<Reading[]> {
  return [];
}

export function openHealthSettings(): void {}
