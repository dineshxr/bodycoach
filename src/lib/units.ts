// Unit formatting helpers. We store weight in pounds (lbs) internally as the
// source of truth and convert on display when the user prefers metric. This
// matches lyftr's pattern and keeps trend math consistent across toggle flips.

export type Units = 'imperial' | 'metric';

const KG_PER_LB = 0.45359237;

export function lbsToKg(lbs: number) {
  return lbs * KG_PER_LB;
}

export function kgToLbs(kg: number) {
  return kg / KG_PER_LB;
}

export function formatWeight(lbs: number, units: Units, opts?: { decimals?: number }) {
  const d = opts?.decimals ?? 1;
  if (units === 'metric') {
    return `${lbsToKg(lbs).toFixed(d)} kg`;
  }
  return `${lbs.toFixed(d)} lbs`;
}

// For an exercise set's weight — typically whole or half pounds.
export function formatSetWeight(lbs: number, units: Units) {
  if (units === 'metric') {
    const kg = lbsToKg(lbs);
    return Number.isInteger(kg) ? `${kg} kg` : `${kg.toFixed(1)} kg`;
  }
  return Number.isInteger(lbs) ? `${lbs} lbs` : `${lbs.toFixed(1)} lbs`;
}

export function unitSuffix(units: Units) {
  return units === 'metric' ? 'kg' : 'lbs';
}

// ISO-ish "YYYY-MM-DD" in local time — used as the canonical day key for
// weight + workout entries so we don't have to do TZ math at query time.
export function dayKey(d: Date = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return dayKey(d);
}

export function shortDayLabel(key: string) {
  // "2026-05-15" → "May 15"
  const [, m, d] = key.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[(m - 1) | 0]} ${d}`;
}
