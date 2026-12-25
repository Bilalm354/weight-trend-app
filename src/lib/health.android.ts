import { PermissionsAndroid, type Permission } from 'react-native';
import {
  getGrantedPermissions,
  getSdkStatus,
  initialize,
  openHealthConnectSettings,
  readRecords,
  requestPermission,
  SdkAvailabilityStatus,
} from 'react-native-health-connect';

import type { HealthAccess } from './health';
import type { Reading } from './records';

export type { HealthAccess };
export const healthSupported: boolean = true;

const DAY_MS = 86_400_000;
const HISTORY_PERMISSION = 'android.permission.health.READ_HEALTH_DATA_HISTORY' as Permission;

async function start(): Promise<boolean> {
  return (await getSdkStatus()) === SdkAvailabilityStatus.SDK_AVAILABLE && (await initialize());
}

export async function requestHealthAccess(): Promise<HealthAccess> {
  if (!(await start())) return 'unavailable';
  const granted = await requestPermission([
    { accessType: 'read', recordType: 'Weight' },
    { accessType: 'read', recordType: 'ReadHealthDataHistory' },
  ]);
  return granted.some((permission) => permission.recordType === 'Weight') ? 'granted' : 'denied';
}

/**
 * Without the history permission, Health Connect only allows the last 30 days.
 * Throws when access has been taken away.
 */
export async function readWeights(): Promise<Reading[]> {
  if (!(await start())) throw new Error('Health Connect is not available');
  const granted = await getGrantedPermissions();
  if (!granted.some((permission) => permission.recordType === 'Weight')) {
    throw new Error('Weight access is off in Health Connect');
  }
  // The library does not report this one, so ask Android (14 and newer).
  const allHistory = await PermissionsAndroid.check(HISTORY_PERMISSION);
  const startTime = allHistory
    ? '2010-01-01T00:00:00.000Z'
    : new Date(Date.now() - 29 * DAY_MS).toISOString();

  const readings: Reading[] = [];
  let pageToken: string | undefined;
  do {
    const page = await readRecords('Weight', {
      timeRangeFilter: { operator: 'after', startTime },
      pageSize: 1000,
      pageToken,
    });
    for (const record of page.records) {
      readings.push({ time: record.time, kg: record.weight.inKilograms });
    }
    pageToken = page.pageToken || undefined;
  } while (pageToken);
  return readings;
}

export function openHealthSettings(): void {
  openHealthConnectSettings();
}
