import { english } from './en.ts';
import { spanish } from './es.ts';
import type { Messages } from '../../i18n/index.ts';

export type DamageType = keyof Messages['damage'];
export interface WeaponText {
  itemClass: RegExp;
  weaponClasses: string[];
  normalizeClass: (value: string) => string;
  magic: RegExp;
  warning: RegExp;
  speed: RegExp;
  damage: RegExp;
  modifier: RegExp;
  augmented: RegExp;
  elementNames: Record<string, DamageType>;
  normalizeNumbers: (value: string) => string;
}

export const weaponTexts: WeaponText[] = [english, spanish];
