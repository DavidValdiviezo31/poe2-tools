import { messages, type Messages } from '../i18n/index.ts'
import type { DamageType, DamageRange } from './item-text/index.ts'
import { readItem, type Item } from './item.ts'

function matches (a: DamageRange, b: DamageRange) {
  return a.min === b.min && a.max === b.max
}

export function readDamage (item: Item, ui: Messages) {
  const properties = new Set<DamageType>()
  const ranges: DamageRange[] = []
  const grouped: DamageRange[] = []
  for (const { damageType, ranges: values } of item.properties) {
    if (!damageType) continue
    if (properties.has(damageType)) throw new Error(ui.repeatedDamage(ui.damage[damageType]))
    if (!values) throw new Error(ui.invalidRange(ui.damage[damageType]))
    properties.add(damageType)
    if (damageType === 'elemental') grouped.push(...values)
    else ranges.push(...values)
  }

  // Explicit labels take precedence even if an unlabelled range with the same roll comes first.
  const named = ranges.filter(part => ['fire', 'cold', 'lightning'].includes(part.type))
  const available = item.modifiers.filter(part => part.scope !== 'global').flatMap(part => part.ranges ?? [])
    .filter(mod => !properties.has(mod.type))
  const skipped = new Set<DamageRange>()
  for (const range of grouped) {
    if (range.type === 'elemental') continue
    const index = named.findIndex(part => part.type === range.type && matches(part, range))
    if (index >= 0) {
      named.splice(index, 1)
      skipped.add(range)
    }
    const mod = available.findIndex(part => part.type === range.type && matches(part, range))
    if (mod >= 0) available.splice(mod, 1)
  }
  for (const range of grouped) {
    if (skipped.has(range)) continue
    if (range.type !== 'elemental') {
      ranges.push(range)
      continue
    }
    const index = named.findIndex(part => matches(part, range))
    if (index >= 0) {
      named.splice(index, 1)
      continue
    }
    const candidates = available.filter(part => matches(part, range))
    // A shared roll cannot identify which element belongs to which modifier.
    if (candidates.length && candidates.every(part => part.type === candidates[0].type)) {
      ranges.push(candidates[0])
      available.splice(available.indexOf(candidates[0]), 1)
    } else {
      ranges.push(range)
    }
  }
  return ranges
}

export function calculate (data: string, legacy = false, ui: Messages = messages.en) {
  return calculateItem(readItem(data, ui, 'weapon'), legacy, ui)
}

export function calculateItem (item: Item, legacy = false, ui: Messages = messages.en) {
  if (!item.isWeapon) throw new Error(ui.unsupported)
  const { data, name, magic } = item
  const ranges = readDamage(item, ui)
  if (!ranges.length) throw new Error(ui.missingDamage)

  const speeds = item.properties.filter(field => field.id === 'attacksPerSecond')
  if (speeds.length > 1) throw new Error(ui.repeatedSpeed)
  const assumedSpeed = legacy && !speeds.length
  const aps = assumedSpeed ? 1 : speeds[0]?.value ?? NaN
  if (!Number.isFinite(aps) || aps <= 0) {
    throw new Error(ui.missingSpeed)
  }

  const damage = ranges.map(({ type, min, max }) => ({
    type, min, max, dps: (min + max) / 2 * aps
  }))
  const total = damage.reduce((sum, part) => sum + part.dps, 0)
  if (!Number.isFinite(total)) throw new Error(ui.invalidValues)
  const physical = damage.filter(part => part.type === 'physical').reduce((sum, part) => sum + part.dps, 0)
  const elemental = damage.filter(part => part.type !== 'physical' && part.type !== 'chaos')
    .reduce((sum, part) => sum + part.dps, 0)
  return {
    name,
    type: item.base === name ? '' : item.base,
    base: item.base,
    classId: item.classId,
    className: item.className,
    rarity: item.rarity,
    rarityId: item.rarityId,
    properties: item.properties,
    magic,
    data,
    aps,
    assumedSpeed,
    damage,
    total,
    physical,
    elemental
  }
}

export type Calculation = ReturnType<typeof calculate>
