import { english } from './en.ts'
import { spanish } from './es.ts'
export type DamageType = 'physical' | 'chaos' | 'fire' | 'cold' | 'lightning' | 'elemental'
export type DamageRange = { type: DamageType; min: number; max: number }

export interface ItemText {
  itemClass: RegExp
  classes: Record<string, string>
  normalizeClass: (value: string) => string
  rarity: RegExp
  rarities: Record<string, string>
  properties: Record<string, string>
  requirements: RegExp
  requirementNames: Record<string, string>
  modifiers: Record<string, string>
  pairedStats: Record<string, [string, string]>
  metadata: RegExp
  speed: RegExp
  damage: RegExp
  addedDamage: RegExp
  recovery: RegExp
  recoveryResources: Record<string, string>
  currentCharges: RegExp
  chargeUse: RegExp
  charmSlots: RegExp
  extraCharmSlots: RegExp
  reducedStats: Record<string, RegExp>
  increasedStats: Record<string, RegExp>
  augmented: RegExp
  elementNames: Record<string, DamageType>
  normalizeNumbers: (value: string) => string
}

export const itemTexts: ItemText[] = [english, spanish]

// The client groups thousands with regular, non-breaking or narrow spaces.
export function normalizeNumberText (value: string, text: ItemText) {
  const ungrouped = value.replace(/(?<=\d)[ \u00a0\u202f](?=\d{3}(?!\d))/g, '')
  return text.normalizeNumbers(ungrouped)
}
