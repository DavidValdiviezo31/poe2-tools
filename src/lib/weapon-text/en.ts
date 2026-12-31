import type { WeaponText } from './index.ts';

export const english: WeaponText = {
  itemClass: /^Item Class\s*:\s*(.*)$/i,
  weaponClasses: [
    'one hand axes', 'two hand axes', 'one hand maces', 'two hand maces',
    'one hand swords', 'two hand swords', 'bows', 'claws', 'crossbows',
    'daggers', 'flails', 'quarterstaves', 'spears', 'talismans', 'traps',
    'sceptres', 'staves', 'wands',
  ],
  normalizeClass: (value: string) => value.replace(/^(one|two) handed /, '$1 hand '),
  magic: /^Rarity:\s*Magic$/i,
  warning: /^You cannot use this item/i,
  speed: /^Attacks per Second\s*:\s*(.*)$/i,
  damage: /^(\w+) Damage\s*:\s*(.*)$/i,
  modifier: /^Adds (\d+(?:\.\d+)?) to (\d+(?:\.\d+)?) (Fire|Cold|Lightning) Damage\b/i,
  augmented: /\s*\(augmented\)/gi,
  elementNames: {
    physical: 'physical', fire: 'fire', cold: 'cold', lightning: 'lightning',
    chaos: 'chaos', elemental: 'elemental',
  },
  normalizeNumbers: (value: string) => value,
};
