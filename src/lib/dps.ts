import { messages, type Messages } from '../i18n/index.ts';
import type { DamageType, ItemText } from './item-text/index.ts';
import { readItem } from './item.ts';

type DamageRange = { type: DamageType; min: number; max: number };

function readRange(type: DamageType, value: string, text: ItemText, ui: Messages): DamageRange {
  const match = value.trim().match(/^(\d+(?:\.\d+)?)\s*[-–—]\s*(\d+(?:\.\d+)?)(?:\s*\(([\p{L}]+)\))?$/iu);
  const tag = match?.[3] ? text.elementNames[match[3].toLowerCase()] : type;
  const validTag = tag === type ||
    (type === 'elemental' && ['fire', 'cold', 'lightning'].includes(tag));
  if (!match || !validTag || Number(match[1]) > Number(match[2])) {
    throw new Error(ui.invalidRange(ui.damage[type]));
  }
  return { type: tag, min: Number(match[1]), max: Number(match[2]) };
}

function readDamage(lines: string[], text: ItemText, ui: Messages) {
  const ranges: DamageRange[] = [];
  const grouped: DamageRange[] = [];
  const modifiers: DamageRange[] = [];
  const properties = new Set<DamageType>();
  for (const line of lines) {
    const mod = line.match(text.modifier);
    if (mod) {
      modifiers.push({
        type: text.elementNames[mod[3].toLowerCase()],
        min: Number(mod[1].replace(',', '.')),
        max: Number(mod[2].replace(',', '.')),
      });
      continue;
    }

    const stat = line.match(text.damage);
    if (!stat) continue;
    const field = stat[1].toLowerCase();
    if (!Object.hasOwn(text.elementNames, field)) continue;
    const type = text.elementNames[field];
    if (properties.has(type)) throw new Error(ui.repeatedDamage(ui.damage[type]));
    properties.add(type);

    const target = type === 'elemental' ? grouped : ranges;
    for (const value of text.normalizeNumbers(stat[2]).split(',')) {
      target.push(readRange(type, value, text, ui));
    }
  }

  // Prefer the game's explicit element tags over modifiers with matching values.
  const named = ranges.filter(({ type }) => type === 'fire' || type === 'cold' || type === 'lightning');
  for (const range of grouped) {
    const matches = (part: DamageRange) => part.min === range.min && part.max === range.max;
    const index = named.findIndex(part => matches(part) && (range.type === 'elemental' || part.type === range.type));
    if (index !== -1) {
      named.splice(index, 1);
      continue;
    }
    const mod = modifiers.findIndex(part => !properties.has(part.type) && matches(part) &&
      (range.type === 'elemental' || part.type === range.type));
    const modifier = mod === -1 ? undefined : modifiers.splice(mod, 1)[0];
    ranges.push(modifier ?? range);
  }
  return ranges;
}

export function calculate(data: string, legacy = false, ui: Messages = messages.en) {
  const item = readItem(data, ui, 'weapon');
  if (!item.isWeapon) throw new Error(ui.unsupported);
  const { text, name, magic } = item;
  const stats = [...item.properties, ...item.modifiers].map(({ raw }) => raw.replace(text.augmented, '').trim());
  const ranges = readDamage(stats, text, ui);
  if (!ranges.length) throw new Error(ui.missingDamage);

  const speeds = item.properties.filter(field => field.id === 'attacksPerSecond');
  if (speeds.length > 1) throw new Error(ui.repeatedSpeed);
  const assumedSpeed = legacy && !speeds.length;
  const aps = assumedSpeed ? 1 : speeds[0]?.value ?? NaN;
  if (!Number.isFinite(aps) || aps <= 0) {
    throw new Error(ui.missingSpeed);
  }

  const damage = ranges.map(({ type, min, max }) => ({
    type, min, max, dps: (min + max) / 2 * aps,
  }));
  const total = damage.reduce((sum, part) => sum + part.dps, 0);
  if (!Number.isFinite(total)) throw new Error(ui.invalidValues);
  const physical = damage.filter(part => part.type === 'physical').reduce((sum, part) => sum + part.dps, 0);
  const elemental = damage.filter(part => part.type !== 'physical' && part.type !== 'chaos')
    .reduce((sum, part) => sum + part.dps, 0);
  return { name, type: item.base === name ? '' : item.base, magic, data, aps, assumedSpeed, damage, total, physical, elemental };
}

export type Calculation = ReturnType<typeof calculate>;
