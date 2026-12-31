import { messages, type Messages } from '../i18n/index.ts';
import { itemTexts, type ItemText } from './item-text/index.ts';

export interface ItemField {
  raw: string;
  id?: string;
  value?: number;
}

const weaponClasses = new Set([
  'oneHandAxes', 'twoHandAxes', 'oneHandMaces', 'twoHandMaces', 'oneHandSwords', 'twoHandSwords',
  'bows', 'claws', 'crossbows', 'daggers', 'flails', 'quarterstaves', 'spears', 'talismans',
  'traps', 'sceptres', 'staves', 'wands',
]);

function lookup(map: Record<string, string>, key: string) {
  return Object.hasOwn(map, key) ? map[key] : undefined;
}

function readProperty(raw: string, text: ItemText): ItemField | undefined {
  const line = raw.replace(text.augmented, '').trim();
  const speed = line.match(text.speed);
  if (speed) {
    const value = text.normalizeNumbers(speed[1]);
    return { raw, id: 'attacksPerSecond', value: /^\d+(?:\.\d+)?$/.test(value) ? Number(value) : undefined };
  }
  const damage = line.match(text.damage);
  if (damage && Object.hasOwn(text.elementNames, damage[1].toLowerCase())) {
    return { raw, id: `damage.${text.elementNames[damage[1].toLowerCase()]}` };
  }
  const property = line.match(/^([^:]+):\s*(.*)$/);
  if (!property) return;
  const id = lookup(text.properties, property[1].trim().toLowerCase());
  if (!id) return;
  const number = text.normalizeNumbers(property[2]).match(/^[+-]?\d+(?:\.\d+)?(?=%|$)/);
  return { raw, id, value: number ? Number(number[0]) : undefined };
}

function readModifier(raw: string, text: ItemText): ItemField {
  const line = raw.replace(/\s*\([\p{L}]+\)$/u, '').trim().toLowerCase();
  const match = line.match(/^([+-]?\d+(?:[.,]\d+)?)%?\s+(.+)$/);
  const id = match && lookup(text.modifiers, match[2]);
  if (!match || !id) return { raw };
  return { raw, id, value: Number(text.normalizeNumbers(match[1])) };
}

export function readItem(data: string, ui: Messages = messages.en, context: 'item' | 'weapon' = 'item') {
  const lines = data.normalize('NFC').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const classes = itemTexts.flatMap(text => lines.flatMap(line => {
    const match = line.match(text.itemClass);
    return match ? [{ text, className: match[1] }] : [];
  }));
  if (classes.length > 1) throw new Error(context === 'weapon' ? ui.multipleWeapons : ui.multipleItems);
  if (!classes.length) throw new Error(context === 'weapon' ? ui.missingClass : ui.missingItemClass);

  const { text, className } = classes[0];
  if (!className && context === 'item') throw new Error(ui.missingItemClass);
  const normalized = text.normalizeClass(className.toLowerCase().replace(/[\s-]+/g, ' '));
  const classId = lookup(text.classes, normalized);
  const isWeapon = !!classId && weaponClasses.has(classId);
  const rarity = lines.find(line => text.rarity.test(line))?.match(text.rarity)?.[1] ?? '';
  const rarityId = lookup(text.rarities, rarity.toLowerCase());
  const properties: ItemField[] = [];
  const requirements: ItemField[] = [];
  const modifiers: ItemField[] = [];
  const other: ItemField[] = [];
  const names: string[] = [];
  let header = true;
  let inRequirements = false;

  for (const raw of lines) {
    if (/^-{4,}$/.test(raw)) {
      header = false;
      inRequirements = false;
      continue;
    }
    if (text.itemClass.test(raw) || text.rarity.test(raw)) continue;
    if (text.requirements.test(raw)) inRequirements = true;
    if (inRequirements) {
      const label = raw.split(':')[0].toLowerCase();
      requirements.push({ raw, id: lookup(text.requirementNames, label) });
      continue;
    }
    const property = readProperty(raw, text);
    if (property) {
      properties.push(property);
      continue;
    }
    if (text.metadata.test(raw) || raw.includes(':') || raw.startsWith('{')) {
      other.push({ raw });
    } else if (header && names.length < 2) {
      names.push(raw);
    } else {
      modifiers.push(readModifier(raw, text));
    }
  }

  const magic = rarityId === 'magic';
  const base = names[1] ?? (magic || rarityId === 'rare' || rarityId === 'unique' ? '' : names[0] ?? '');
  return {
    data, text, className, classId, isWeapon, rarity, rarityId, magic,
    name: names[0] ?? '', base, properties, requirements, modifiers, other,
  };
}

export type Item = ReturnType<typeof readItem>;
