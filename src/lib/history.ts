import { calculate, type Calculation } from './dps.ts';

export const historyKey = 'poe2_dps_calculations';
export const historyLimit = 25;

function weaponKey(data: string) {
  return data.normalize('NFC').toLowerCase().split(/\r?\n/)
    .map(line => line.trim().replace(/\s+/g, ' ').replace(/ *([:,-]) */g, '$1'))
    .filter(Boolean)
    .join('\n');
}

export function decodeHistory(value: string | null): Calculation[] {
  const saved: unknown = JSON.parse(value ?? '[]');
  if (!Array.isArray(saved)) return [];
  const results: Calculation[] = [];
  const seen = new Set<string>();
  for (const item of saved) {
    if (typeof item?.data !== 'string') continue;
    const identity = weaponKey(item.data);
    if (seen.has(identity)) continue;
    try {
      // Older records included HTML. Only the weapon text is used for calculations.
      const legacy = item.assumedSpeed === true || typeof item.results === 'string';
      const result = calculate(item.data, legacy);
      if (typeof item.name === 'string') result.name = item.name;
      results.push(result);
      seen.add(identity);
      if (results.length === historyLimit) break;
    } catch {
      // A malformed record must not hide valid entries.
    }
  }
  return results;
}

export function encodeHistory(history: Calculation[]) {
  return JSON.stringify(history.map(({ name, data, assumedSpeed }) => ({ name, data, assumedSpeed })));
}

export function addCalculation(history: Calculation[], result: Calculation) {
  const identity = weaponKey(result.data);
  const existing = history.find(item => weaponKey(item.data) === identity);
  if (existing) return { history, result: existing, duplicate: true };

  const names = new Set(history.map(item => item.name));
  let name = result.name;
  for (let n = 1; names.has(name); n++) name = `${result.name} ${n}`.trim();
  const entry = { ...result, name };
  return { history: [entry, ...history].slice(0, historyLimit), result: entry, duplicate: false };
}
