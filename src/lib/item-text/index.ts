import { english } from './en.ts';
import { spanish } from './es.ts';
import type { Messages } from '../../i18n/index.ts';

export type DamageType = keyof Messages['damage'];
export interface ItemText {
  itemClass: RegExp;
  classes: Record<string, string>;
  normalizeClass: (value: string) => string;
  rarity: RegExp;
  rarities: Record<string, string>;
  properties: Record<string, string>;
  requirements: RegExp;
  requirementNames: Record<string, string>;
  modifiers: Record<string, string>;
  metadata: RegExp;
  speed: RegExp;
  damage: RegExp;
  modifier: RegExp;
  augmented: RegExp;
  elementNames: Record<string, DamageType>;
  normalizeNumbers: (value: string) => string;
}

export const itemTexts: ItemText[] = [english, spanish];
