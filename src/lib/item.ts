import { messages, type Messages } from '../i18n/index.ts'
import { itemTexts } from './item-text/index.ts'
import { lookup, readProperty, readModifier, readRequirement, readEffect, type ItemField } from './item-text/fields.ts'

const weaponClasses = new Set([
  'oneHandAxes', 'twoHandAxes', 'oneHandMaces', 'twoHandMaces', 'oneHandSwords', 'twoHandSwords',
  'bows', 'claws', 'crossbows', 'daggers', 'flails', 'quarterstaves', 'spears', 'talismans',
  'traps', 'sceptres', 'staves', 'wands'
])

export function readItem (data: string, ui: Messages = messages.en, context: 'item' | 'weapon' = 'item') {
  const lines = data.normalize('NFC').split(/\r?\n/).map(line => line.trim()).filter(Boolean)
  const classes = itemTexts.flatMap(text => lines.flatMap(line => {
    const match = line.match(text.itemClass)
    return match ? [{ text, className: match[1] }] : []
  }))
  if (classes.length > 1) throw new Error(context === 'weapon' ? ui.multipleWeapons : ui.multipleItems)
  if (!classes.length) throw new Error(context === 'weapon' ? ui.missingClass : ui.missingItemClass)

  const { text, className } = classes[0]
  if (!className && context === 'item') throw new Error(ui.missingItemClass)
  const normalized = text.normalizeClass(className.toLowerCase().replace(/[\s-]+/g, ' '))
  const classId = lookup(text.classes, normalized)
  const isWeapon = !!classId && weaponClasses.has(classId)
  const rarity = lines.find(line => text.rarity.test(line))?.match(text.rarity)?.[1] ?? ''
  const rarityId = lookup(text.rarities, rarity.toLowerCase())
  const properties: ItemField[] = []
  const requirements: ItemField[] = []
  const modifiers: ItemField[] = []
  const other: ItemField[] = []
  const names: string[] = []
  let header = true
  let inRequirements = false

  for (const raw of lines) {
    if (/^-{4,}$/.test(raw)) {
      header = false
      inRequirements = false
      continue
    }
    if (text.itemClass.test(raw) || text.rarity.test(raw)) continue
    if (text.requirements.test(raw)) inRequirements = true
    if (inRequirements) {
      header = false
      requirements.push(readRequirement(raw, text))
      continue
    }
    const property = readProperty(raw, text)
    if (property) {
      header = false
      properties.push(property)
      continue
    }
    if (text.metadata.test(raw) || raw.includes(':') || raw.startsWith('{')) {
      header = false
      other.push(readEffect({ raw }, text))
    } else {
      const modifier = readModifier(raw, text)
      if (header && names.length < 2 && !modifier.id && !modifier.values && (rarity || !modifier.rolls)) {
        names.push(raw)
      } else {
        header = false
        modifiers.push(modifier)
      }
    }
  }

  if (context === 'item' && !names.length && !properties.length && !modifiers.length && !requirements.length && !other.length) {
    throw new Error(ui.incompleteItem)
  }
  const magic = rarityId === 'magic'
  const base = names[1] ?? (magic || rarityId === 'rare' || rarityId === 'unique' ? '' : names[0] ?? '')
  return {
    data,
    className,
    classId,
    classKey: classId ?? normalized,
    isWeapon,
    rarity,
    rarityId,
    magic,
    name: names[0] ?? '',
    base,
    properties,
    requirements,
    modifiers,
    other
  }
}

export type Item = ReturnType<typeof readItem>
