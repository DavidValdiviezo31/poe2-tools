import { normalizeNumberText, type DamageRange, type DamageType, type ItemText } from './index.ts';

export interface ItemField {
  raw: string;
  id?: string;
  value?: number;
  values?: Record<string, number>;
  damageType?: DamageType;
  ranges?: DamageRange[];
}

export function lookup<T>(map: Record<string, T>, key: string): T | undefined {
  return Object.hasOwn(map, key) ? map[key] : undefined;
}

function readRanges(value: string, type: DamageType, text: ItemText): DamageRange[] | undefined {
  const ranges: DamageRange[] = [];
  for (const part of normalizeNumberText(value, text).split(',')) {
    const match = part.trim().match(/^(\d+(?:\.\d+)?)\s*[-–—]\s*(\d+(?:\.\d+)?)(?:\s*\(([\p{L}]+)\))?$/iu);
    if (!match) return;
    const tag = match[3] ? lookup(text.elementNames, match[3].toLowerCase()) : type;
    if (!tag || (tag !== type && !(type === 'elemental' && ['fire', 'cold', 'lightning'].includes(tag)))) return;
    const min = Number(match[1]);
    const max = Number(match[2]);
    if (!Number.isFinite(max) || min > max) return;
    ranges.push({ type: tag, min, max });
  }
  return ranges;
}

export function readProperty(raw: string, text: ItemText): ItemField | undefined {
  const line = raw.replace(text.augmented, '').trim();
  const speed = line.match(text.speed);
  if (speed) {
    const value = normalizeNumberText(speed[1], text);
    return { raw, id: 'attacksPerSecond', value: /^\d+(?:\.\d+)?$/.test(value) ? Number(value) : undefined };
  }
  const damage = line.match(text.damage);
  const type = damage && lookup(text.elementNames, damage[1].toLowerCase());
  if (damage && type) {
    return { raw, id: `damage.${type}`, damageType: type, ranges: readRanges(damage[2], type, text) };
  }
  const property = line.match(/^([^:]+):\s*(.*)$/);
  if (!property) return;
  const id = lookup(text.properties, property[1].trim().toLowerCase());
  if (!id) return;
  const value = normalizeNumberText(property[2], text);
  const number = value.match(/^[+-]?\d+(?:\.\d+)?(?=%?$)/);
  return { raw, id, value: number ? Number(number[0]) : undefined };
}

export function readModifier(raw: string, text: ItemText): ItemField {
  // Advanced copy includes the roll interval next to the actual number.
  const line = normalizeNumberText(raw, text)
    .replace(/(?<=\d)\(-?\d+(?:\.\d+)?[-–—]-?\d+(?:\.\d+)?\)/g, '')
    .replace(/\s*\([\p{L}]+\)$/u, '').trim().toLowerCase();
  const added = line.match(text.addedDamage);
  if (added) {
    const type = text.elementNames[added[3].toLowerCase()];
    const min = Number(added[1]);
    const max = Number(added[2]);
    if (min <= max && Number.isFinite(max)) return { raw, id: `addedDamage.${type}`, ranges: [{ type, min, max }] };
  }
  for (const [id, pattern] of Object.entries(text.increasedStats)) {
    const match = line.match(pattern);
    if (match) return { raw, id, value: Number(match[1]) };
  }
  const match = line.match(/^([+-]?\d+(?:\.\d+)?)%?\s+(.+)$/);
  const id = match && lookup(text.modifiers, match[2]);
  if (!match || !id) return { raw };
  return { raw, id, value: Number(match[1]) };
}

export function readRequirement(raw: string, text: ItemText): ItemField {
  const parts = raw.replace(text.requirements, '').split(',');
  const values: Record<string, number> = {};
  for (const part of parts) {
    const match = part.trim().toLowerCase().match(/^(?:(\p{L}+)\s*:?\s*(\d+)|(\d+)\s+(\p{L}+))$/u);
    if (!match) continue;
    const key = lookup(text.requirementNames, match[1] ?? match[4]);
    if (key) values[key] = Number(match[2] ?? match[3]);
  }
  const ids = Object.keys(values);
  if (ids.length === 1) return { raw, id: ids[0], value: values[ids[0]] };
  if (ids.length > 1) return { raw, values };
  return { raw };
}
