import { calculateItem, readDamage } from './dps.ts'
import type { DamageRange } from './item-text/index.ts'
import type { Item } from './item.ts'
import type { ItemField } from './item-text/fields.ts'
import { messages, type Messages } from '../i18n/index.ts'

export const groups = ['dps', 'identity', 'properties', 'requirements', 'modifiers', 'other'] as const
type Group = typeof groups[number]
type Stat = ItemField & { percent?: boolean; equivalent?: string }
type ComparedItem = Item & { baseId?: string }
export interface ComparisonRow {
  group: Group
  id?: string
  a?: Stat
  b?: Stat
  change?: number
  rangeChange?: [number, number]
  rollChanges?: { value: number; percent: boolean }[]
  relative?: number
  different: boolean
}

export function costPerGain (row: ComparisonRow, price: number) {
  if (!Number.isFinite(price) || price < 0 || !row.change || row.change <= 0) return
  if (row.id === 'totalDps') return price / row.change * 10
  if (row.group === 'modifiers' && row.a?.percent && row.id?.endsWith('Resistance')) return price / row.change
}

interface WeaponStats {
  fields: Stat[]
  damage?: DamageRange[]
  error?: string
}

function weaponStats (item: Item | undefined, ui: Messages): WeaponStats {
  if (!item?.isWeapon) return { fields: [] }
  try {
    const result = calculateItem(item, false, ui)
    const fields: Stat[] = [
      { id: 'totalDps', value: result.total, raw: '' },
      { id: 'physical', value: result.physical, raw: '' },
      { id: 'elemental', value: result.elemental, raw: '' }
    ]
    const ambiguous = result.damage.some(part => part.type === 'elemental')
    for (const type of ['fire', 'cold', 'lightning', 'chaos'] as const) {
      const parts = result.damage.filter(part => part.type === type)
      // A grouped roll can leave the individual elements unknown.
      if (ambiguous && type !== 'chaos') continue
      fields.push({ id: type, raw: '', value: parts.reduce((sum, part) => sum + part.dps, 0) })
    }
    return { fields, damage: result.damage }
  } catch (error) {
    const message = error instanceof Error ? error.message : ui.invalidWeapon
    // A weapon without attack speed can still have valid damage ranges.
    try {
      return { fields: [], damage: readDamage(item, ui), error: message }
    } catch {
      return { fields: [], error: message }
    }
  }
}

function fieldsFor (item: ComparedItem | undefined, group: Group, weapon: WeaponStats): Stat[] {
  if (!item) return []
  if (group === 'dps') return weapon.fields
  if (group === 'identity') {
    return [
      { id: 'itemClass', raw: item.className, equivalent: item.classId },
      { id: 'rarity', raw: item.rarity, equivalent: item.rarityId },
      { id: 'base', raw: item.base, equivalent: item.baseId }
    ].filter(field => field.raw)
  }
  const fields: Stat[] = []
  if (group === 'properties' && weapon.damage) {
    for (const range of weapon.damage) {
      const source = item.properties.find(field => field.ranges?.some(part =>
        part.min === range.min && part.max === range.max && (part.type === range.type || part.type === 'elemental')
      ))
      fields.push({ raw: source?.raw ?? '', id: `damage.${range.type}`, ranges: [range], damageType: range.type })
    }
  }
  fields.push(...statFields(item[group], group, weapon.damage))
  return fields
}

function statFields (input: ItemField[], group: Group, damage?: DamageRange[]) {
  const fields: Stat[] = []
  for (const field of input) {
    if (field.damageType && damage) continue
    if (field.values) {
      for (const [id, value] of Object.entries(field.values)) {
        const stat: Stat = { id, value, raw: field.raw }
        if (group === 'modifiers') {
          stat.implicit = field.implicit
          stat.scope = field.scope
          stat.percent = field.raw.includes('%')
        }
        fields.push(stat)
      }
    } else if (field.damageType === 'elemental' && field.ranges) {
      // Match labelled elemental rolls against separate damage lines in the other item.
      for (const range of field.ranges) {
        fields.push({ ...field, id: `damage.${range.type}`, ranges: [range], damageType: range.type })
      }
    } else if (group !== 'requirements' || !/^[^:]+:\s*$/.test(field.raw)) {
      fields.push({ ...field, percent: field.raw.includes('%') })
    }
  }
  return fields
}

function matchKey (field: Stat) {
  if (field.pattern) return JSON.stringify([field.id, field.pattern, !!field.implicit, field.scope])
  if (!field.id) return field.raw.toLowerCase().replace(/\s+/g, ' ')
  return [field.id, !!field.implicit, !!field.percent, field.scope].join(':')
}

function equalValues (a: Stat, b: Stat) {
  if (a.equivalent && b.equivalent) return a.equivalent === b.equivalent
  if (a.rolls && b.rolls) {
    return a.rolls.length === b.rolls.length && a.rolls.every((roll, i) => roll.value === b.rolls![i].value)
  }
  if (a.value !== undefined && b.value !== undefined) return a.value === b.value
  if (a.ranges && b.ranges) {
    return a.ranges.length === b.ranges.length && a.ranges.every(({ type, min, max }, index) => {
      const other = b.ranges![index]
      return other.type === type && other.min === min && other.max === max
    })
  }
  return a.raw.toLowerCase() === b.raw.toLowerCase()
}

function compareRow (group: Group, a?: Stat, b?: Stat): ComparisonRow {
  const row: ComparisonRow = {
    group,
    id: a?.id ?? b?.id,
    a,
    b,
    different: !a || !b || !equalValues(a, b)
  }
  if (a?.ranges?.length === 1 && b?.ranges?.length === 1 && a.ranges[0].type === b.ranges[0].type) {
    row.rangeChange = [b.ranges[0].min - a.ranges[0].min, b.ranges[0].max - a.ranges[0].max]
  }
  if (a?.rolls && b?.rolls && a.rolls.length === b.rolls.length) {
    row.rollChanges = a.rolls.map((roll, index) => ({
      value: b.rolls![index].value - roll.value,
      percent: roll.percent
    }))
  }
  if (a?.value !== undefined && b?.value !== undefined) {
    row.change = b.value - a.value
    if (a.value !== 0 && !a.percent) row.relative = row.change / Math.abs(a.value) * 100
  }
  return row
}

function matchFields (group: Group, left: Stat[], remaining: Stat[]) {
  const rows: ComparisonRow[] = []
  const matches = left.map(field => {
    const index = remaining.findIndex(other => matchKey(other) === matchKey(field) && equalValues(field, other))
    return index < 0 ? undefined : remaining.splice(index, 1)[0]
  })
  for (const [position, field] of left.entries()) {
    if (matches[position]) {
      rows.push(compareRow(group, field, matches[position]))
      continue
    }
    const key = matchKey(field)
    const index = remaining.findIndex(other => matchKey(other) === key)
    const match = index < 0 ? undefined : remaining.splice(index, 1)[0]
    rows.push(compareRow(group, field, match))
  }
  for (const field of remaining) rows.push(compareRow(group, undefined, field))
  return rows
}

export function compareEffects (a: ItemField[], b: ItemField[]) {
  return matchFields('modifiers', statFields(a, 'modifiers'), statFields(b, 'modifiers'))
}

export function compareItems (a?: ComparedItem, b?: ComparedItem, ui: Messages = messages.en) {
  const rows: ComparisonRow[] = []
  const errors: { A?: string; B?: string } = {}
  if (a && b && a.classKey !== b.classKey) return { rows, errors, incompatible: true }

  const weaponA = weaponStats(a, ui)
  const weaponB = weaponStats(b, ui)
  if (weaponA.error) errors.A = weaponA.error
  if (weaponB.error) errors.B = weaponB.error
  for (const group of groups) {
    const left = fieldsFor(a, group, weaponA)
    const remaining = fieldsFor(b, group, weaponB)
    rows.push(...matchFields(group, left, remaining))
  }
  return { rows, errors, incompatible: false }
}
