import { messages, type Messages } from '../i18n/index.ts';
import { weaponTexts, type DamageType, type WeaponText } from './weapon-text/index.ts';

type DamageRange = { type: DamageType; min: number; max: number };

function readWeapon(lines: string[], ui: Messages) {
  const classes = weaponTexts.flatMap(text => lines.flatMap(line => {
    const match = line.match(text.itemClass);
    return match ? [{ text, value: match[1] }] : [];
  }));
  if (!classes.length) throw new Error(ui.missingClass);
  if (classes.length > 1) throw new Error(ui.multipleWeapons);

  const { text, value } = classes[0];
  const itemClass = text.normalizeClass(value.trim().toLowerCase().replace(/[\s-]+/g, ' '));
  if (!text.weaponClasses.includes(itemClass)) throw new Error(ui.unsupported);
  const separator = lines.indexOf('--------');
  const header = separator === -1 ? lines : lines.slice(0, separator);
  const names = header.filter(line => line && !line.includes(':') && !text.warning.test(line));
  const magic = header.some(line => text.magic.test(line));
  return { text, name: names[0] ?? '', type: names[1] ?? '', magic };
}

function readRange(type: DamageType, value: string, text: WeaponText, ui: Messages): DamageRange {
  const match = value.trim().match(/^(\d+(?:\.\d+)?)\s*[-–—]\s*(\d+(?:\.\d+)?)(?:\s*\(([\p{L}]+)\))?$/iu);
  const tag = match?.[3] ? text.elementNames[match[3].toLowerCase()] : type;
  const validTag = tag === type ||
    (type === 'elemental' && ['fire', 'cold', 'lightning'].includes(tag));
  if (!match || !validTag || Number(match[1]) > Number(match[2])) {
    throw new Error(ui.invalidRange(ui.damage[type]));
  }
  return { type: tag, min: Number(match[1]), max: Number(match[2]) };
}

function readDamage(lines: string[], text: WeaponText, ui: Messages) {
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
  const lines = data.normalize('NFC').split(/\r?\n/).map(line => line.trim());
  const { text, ...weapon } = readWeapon(lines, ui);
  const stats = lines.map(line => line.replace(text.augmented, '').trim());
  const ranges = readDamage(stats, text, ui);
  if (!ranges.length) throw new Error(ui.missingDamage);

  const speeds = stats.flatMap(line => line.match(text.speed)?.[1] ?? []);
  if (speeds.length > 1) throw new Error(ui.repeatedSpeed);
  const assumedSpeed = legacy && !speeds.length;
  const speed = text.normalizeNumbers(speeds[0] ?? '');
  const aps = assumedSpeed ? 1 : Number(speed?.match(/^\d+(?:\.\d+)?$/)?.[0]);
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
  return { ...weapon, data, aps, assumedSpeed, damage, total, physical, elemental };
}

export type Calculation = ReturnType<typeof calculate>;
