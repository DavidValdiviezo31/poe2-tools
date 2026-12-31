const labels = {
  physical: 'Physical',
  fire: 'Fire',
  cold: 'Cold',
  lightning: 'Lightning',
  chaos: 'Chaos',
  elemental: 'Elemental',
};

type DamageType = keyof typeof labels;
type DamageRange = { type: DamageType; min: number; max: number };

const weaponClasses = new Set([
  'one hand axes', 'two hand axes',
  'one hand maces', 'two hand maces',
  'one hand swords', 'two hand swords',
  'bows', 'claws', 'crossbows', 'daggers', 'flails', 'quarterstaves',
  'spears', 'talismans', 'traps', 'sceptres', 'staves', 'wands',
]);

function readWeapon(lines: string[]) {
  const classes = lines.filter(line => /^Item Class\s*:/i.test(line));
  if (!classes.length) {
    throw new Error('Paste the full weapon text in English, including the Item Class line.');
  }
  if (classes.length > 1) throw new Error('Paste one weapon at a time.');

  const itemClass = classes[0].replace(/^Item Class\s*:/i, '').trim().toLowerCase()
    .replace(/[\s-]+/g, ' ')
    .replace(/^(one|two) handed /, '$1 hand ');
  if (!weaponClasses.has(itemClass)) {
    throw new Error('Only weapons are supported. Paste a weapon from Path of Exile 2.');
  }

  const separator = lines.indexOf('--------');
  const header = separator === -1 ? lines : lines.slice(0, separator);
  const names = header.filter(line => line && !line.includes(':') &&
    !line.startsWith('You cannot use this item'));
  const magic = header.some(line => /^Rarity:\s*Magic$/i.test(line));
  return {
    name: names[0] ?? 'Unnamed Item',
    type: magic ? 'Magic Item' : names[1] ?? '',
  };
}

function readRange(type: DamageType, text: string): DamageRange {
  const value = text.replace(/\s*\(augmented\)/gi, '').trim();
  const match = value.match(/^(\d+(?:\.\d+)?)\s*[-–—]\s*(\d+(?:\.\d+)?)(?:\s*\((\w+)\))?$/i);
  const tag = match?.[3]?.toLowerCase() as DamageType | undefined;
  const validTag = !tag || tag === type ||
    (type === 'elemental' && ['fire', 'cold', 'lightning'].includes(tag));
  if (!match || !validTag || Number(match[1]) > Number(match[2])) {
    throw new Error(`Check the ${labels[type]} Damage range. Use a minimum and maximum, such as 12-24.`);
  }
  return { type: tag ?? type, min: Number(match[1]), max: Number(match[2]) };
}

function readDamage(lines: string[]) {
  const ranges: DamageRange[] = [];
  const grouped: DamageRange[] = [];
  const modifiers: DamageRange[] = [];
  const properties = new Set<DamageType>();
  for (const line of lines) {
    const mod = line.match(/^Adds (\d+(?:\.\d+)?) to (\d+(?:\.\d+)?) (Fire|Cold|Lightning) Damage\b/i);
    if (mod) {
      modifiers.push({ type: mod[3].toLowerCase() as DamageType, min: Number(mod[1]), max: Number(mod[2]) });
      continue;
    }

    const stat = line.match(/^(\w+) Damage\s*:\s*(.*)$/i);
    if (!stat) continue;
    const type = stat[1].toLowerCase() as DamageType;
    if (!Object.hasOwn(labels, type)) continue;
    if (properties.has(type)) throw new Error(`The ${labels[type]} Damage stat appears twice. Paste one weapon at a time.`);
    properties.add(type);

    const target = type === 'elemental' ? grouped : ranges;
    for (const text of stat[2].split(',')) target.push(readRange(type, text));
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

export function calculate(data: string, legacy = false) {
  const lines = data.split(/\r?\n/).map(line => line.trim());
  const weapon = readWeapon(lines);
  const ranges = readDamage(lines);
  if (!ranges.length) throw new Error('Paste the weapon stats in English, including at least one damage range.');

  const speeds = lines.filter(line => /^Attacks per Second\s*:/i.test(line));
  if (speeds.length > 1) throw new Error('The Attacks per Second stat appears twice. Paste one weapon at a time.');
  const assumedSpeed = legacy && !speeds.length;
  const speed = speeds[0]?.match(/^Attacks per Second\s*:\s*(\d+(?:\.\d+)?)(?:\s*\(augmented\))?$/i);
  const aps = assumedSpeed ? 1 : Number(speed?.[1]);
  if (!Number.isFinite(aps) || aps <= 0) {
    throw new Error('Include the weapon’s Attacks per Second stat with a positive value, such as 1.35.');
  }

  const damage = ranges.map(({ type, min, max }) => ({
    type, label: labels[type], min, max, dps: (min + max) / 2 * aps,
  }));
  const total = damage.reduce((sum, part) => sum + part.dps, 0);
  if (!Number.isFinite(total)) throw new Error('Check the weapon’s damage values.');
  const physical = damage.filter(part => part.type === 'physical').reduce((sum, part) => sum + part.dps, 0);
  const elemental = damage.filter(part => part.type !== 'physical' && part.type !== 'chaos')
    .reduce((sum, part) => sum + part.dps, 0);
  return { ...weapon, data, aps, assumedSpeed, damage, total, physical, elemental };
}

export type Calculation = ReturnType<typeof calculate>;
