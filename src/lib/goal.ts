import { formatWeight, formatChange, type Unit } from './units';

/** "3.4 kg above your 73.0 kg goal" */
export function describeGoal(averageKg: number, goalKg: number, unit: Unit): string {
  const gap = formatChange(averageKg - goalKg, unit);
  const goal = formatWeight(goalKg, unit);
  if (/^0\.0/.test(gap)) return `At your ${goal} goal`;
  return `${gap.slice(1)} ${gap.startsWith('+') ? 'above' : 'below'} your ${goal} goal`;
}
