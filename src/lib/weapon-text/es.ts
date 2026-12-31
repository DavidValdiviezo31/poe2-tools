import type { WeaponText } from './index.ts';

export const spanish: WeaponText = {
  itemClass: /^Clase de objetos?\s*:\s*(.*)$/i,
  weaponClasses: [
    'hachas a una mano', 'hachas a dos manos', 'mazas a una mano', 'mazas a dos manos',
    'espadas a una mano', 'espadas a dos manos', 'arcos', 'garras', 'ballestas',
    'dagas', 'manguales', 'bastones', 'lanzas', 'talismanes', 'trampas',
    'cetros', 'báculos', 'varitas',
  ],
  normalizeClass: (value: string) => value,
  magic: /^Rareza:\s*m[áa]gic[oa]$/i,
  warning: /^No puedes usar este objeto/i,
  speed: /^Ataques por segundo\s*:\s*(.*)$/i,
  damage: /^Daño (?:de )?([\p{L}]+)\s*:\s*(.*)$/iu,
  modifier: /^Agrega (?:de )?(\d+(?:[.,]\d+)?) a (\d+(?:[.,]\d+)?) de daño de (fuego|hielo|frío|rayo)\b/i,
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
