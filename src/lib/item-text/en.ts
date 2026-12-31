import type { ItemText } from './index.ts';

export const english: ItemText = {
  itemClass: /^Item Class\s*:\s*(.*)$/i,
  classes: {
    'one hand axes': 'oneHandAxes', 'two hand axes': 'twoHandAxes',
    'one hand maces': 'oneHandMaces', 'two hand maces': 'twoHandMaces',
    'one hand swords': 'oneHandSwords', 'two hand swords': 'twoHandSwords',
    bows: 'bows', claws: 'claws', crossbows: 'crossbows', daggers: 'daggers',
    flails: 'flails', quarterstaves: 'quarterstaves', spears: 'spears', talismans: 'talismans',
    traps: 'traps', sceptres: 'sceptres', staves: 'staves', wands: 'wands',
    rings: 'rings', amulets: 'amulets', belts: 'belts', charms: 'charms', helmets: 'helmets',
    'body armours': 'bodyArmours', gloves: 'gloves', boots: 'boots', shields: 'shields',
    bucklers: 'bucklers', quivers: 'quivers', foci: 'foci', focus: 'foci', jewels: 'jewels',
    'tower shields': 'towerShields', 'crest shields': 'crestShields', targes: 'targes',
    waystones: 'waystones', 'life flasks': 'lifeFlasks', 'mana flasks': 'manaFlasks',
    'skill gems': 'skillGems', 'support gems': 'supportGems', 'stackable currency': 'currency',
  },
  normalizeClass: (value: string) => value.replace(/^(one|two) handed /, '$1 hand '),
  rarity: /^Rarity\s*:\s*(.*)$/i,
  rarities: { normal: 'normal', magic: 'magic', rare: 'rare', unique: 'unique' },
  properties: {
    'item level': 'itemLevel', quality: 'quality', armour: 'armour', 'evasion rating': 'evasion',
    'energy shield': 'energyShield', 'chance to block': 'block', 'critical hit chance': 'criticalChance',
    'weapon range': 'weaponRange', sockets: 'sockets', 'charm slots': 'charmSlots',
    'stack size': 'stackSize', level: 'level', spirit: 'spirit', 'waystone tier': 'waystoneTier',
  },
  requirements: /^(?:Requires|Requirements)\s*:/i,
  requirementNames: {
    level: 'level', str: 'strength', dex: 'dexterity', int: 'intelligence',
    strength: 'strength', dexterity: 'dexterity', intelligence: 'intelligence',
  },
  modifiers: {
    'to maximum life': 'life', 'to maximum mana': 'mana', 'to maximum energy shield': 'energyShield',
    'to strength': 'strength', 'to dexterity': 'dexterity', 'to intelligence': 'intelligence',
    'to spirit': 'spirit', 'to fire resistance': 'fireResistance', 'to cold resistance': 'coldResistance',
    'to lightning resistance': 'lightningResistance', 'to chaos resistance': 'chaosResistance',
    'to all elemental resistances': 'elementalResistance',
  },
  metadata: /^(?:Corrupted|Unidentified|Mirrored|Fractured|Split|Note:|Price:|You cannot use this item)/i,
  speed: /^Attacks per Second\s*:\s*(.*)$/i,
  damage: /^(\w+) Damage\s*:\s*(.*)$/i,
  addedDamage: /^Adds (\d+(?:\.\d+)?) to (\d+(?:\.\d+)?) (Fire|Cold|Lightning) Damage\b/i,
  increasedStats: {
    movementSpeed: /^(\d+(?:\.\d+)?)% increased movement speed$/i,
    attackSpeed: /^(\d+(?:\.\d+)?)% increased attack speed$/i,
  },
  augmented: /\s*\(augmented\)/gi,
  elementNames: {
    physical: 'physical', fire: 'fire', cold: 'cold', lightning: 'lightning',
    chaos: 'chaos', elemental: 'elemental',
  },
  normalizeNumbers: (value: string) => value,
};
