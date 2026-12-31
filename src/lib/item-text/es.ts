import type { ItemText } from './index.ts';

export const spanish: ItemText = {
  itemClass: /^Clase de objetos?\s*:\s*(.*)$/i,
  classes: {
    'hachas a una mano': 'oneHandAxes', 'hachas a dos manos': 'twoHandAxes',
    'mazas a una mano': 'oneHandMaces', 'mazas a dos manos': 'twoHandMaces',
    'espadas a una mano': 'oneHandSwords', 'espadas a dos manos': 'twoHandSwords',
    arcos: 'bows', garras: 'claws', ballestas: 'crossbows', dagas: 'daggers',
    manguales: 'flails', bastones: 'quarterstaves', lanzas: 'spears', talismanes: 'talismans',
    trampas: 'traps', cetros: 'sceptres', báculos: 'staves', varitas: 'wands',
    anillos: 'rings', amuletos: 'amulets', cinturones: 'belts', viales: 'charms',
    cascos: 'helmets', 'armaduras corporales': 'bodyArmours', guantes: 'gloves', botas: 'boots',
    escudos: 'shields', broqueles: 'bucklers', carcajes: 'quivers', focos: 'foci', joyas: 'jewels',
    'escudos torre': 'towerShields', 'escudos heráldicos': 'crestShields', targes: 'targes',
    'piedras guía': 'waystones', 'frascos de vida': 'lifeFlasks', 'frascos de maná': 'manaFlasks',
    'objetos monetarios apilables': 'currency',
    'gemas de habilidad': 'skillGems', 'gemas de asistencia': 'supportGems', 'objetos monetarios': 'currency',
  },
  normalizeClass: (value: string) => value,
  rarity: /^Rareza\s*:\s*(.*)$/i,
  rarities: {
    normal: 'normal', mágico: 'magic', mágica: 'magic', magico: 'magic', magica: 'magic',
    raro: 'rare', rara: 'rare', único: 'unique', única: 'unique',
  },
  properties: {
    'nivel de objeto': 'itemLevel', 'nivel del objeto': 'itemLevel', calidad: 'quality',
    armadura: 'armour', evasión: 'evasion', 'índice de evasión': 'evasion',
    'escudo de energía': 'energyShield', 'probabilidad de bloqueo': 'block',
    'probabilidad de impacto crítico': 'criticalChance', 'alcance de arma': 'weaponRange',
    engarces: 'sockets', 'tamaño de la pila': 'stackSize', nivel: 'level', espíritu: 'spirit',
  },
  requirements: /^(?:Requiere|Requisitos)\s*:/i,
  requirementNames: {
    nivel: 'level', fue: 'strength', des: 'dexterity', int: 'intelligence',
    fuerza: 'strength', destreza: 'dexterity', inteligencia: 'intelligence',
  },
  modifiers: {
    'a la vida máxima': 'life', 'al maná máximo': 'mana', 'al escudo de energía máximo': 'energyShield',
    'a la fuerza': 'strength', 'a la destreza': 'dexterity', 'a la inteligencia': 'intelligence',
    'al espíritu': 'spirit', 'a la resistencia al fuego': 'fireResistance',
    'a la resistencia al hielo': 'coldResistance', 'a la resistencia al rayo': 'lightningResistance',
    'a la resistencia al caos': 'chaosResistance', 'a todas las resistencias elementales': 'elementalResistance',
  },
  metadata: /^(?:Corrupt[oa]|Sin identificar|Reflejad[oa]|Fracturad[oa]|Nota:|Precio:|No puedes usar este objeto)/i,
  speed: /^Ataques por segundo\s*:\s*(.*)$/i,
  damage: /^Daño (?:de )?([\p{L}]+)\s*:\s*(.*)$/iu,
  addedDamage: /^Agrega (?:de )?(\d+(?:\.\d+)?) a (\d+(?:\.\d+)?) de daño de (fuego|hielo|frío|rayo)\b/i,
  increasedStats: {
    movementSpeed: /^velocidad de movimiento aumentada un (\d+(?:\.\d+)?)%$/i,
    attackSpeed: /^velocidad de ataque aumentada un (\d+(?:\.\d+)?)%$/i,
  },
  augmented: /\s*\(aumentad[oa]\)/gi,
  elementNames: {
    físico: 'physical', fisico: 'physical', fuego: 'fire', hielo: 'cold', frío: 'cold',
    frio: 'cold', rayo: 'lightning', caos: 'chaos', elemental: 'elemental',
  },
  // Only a comma followed by another complete range is a list separator.
  normalizeNumbers: (value: string) => value
    .replace(/(^|,)\s*(\d+),(\d+)(?=\s*[-–—])/g, '$1$2.$3')
    .replace(/,(?=\d)(?!\d+(?:\.\d+)?\s*[-–—])/g, '.'),
};
