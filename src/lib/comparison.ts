import { calculateItem } from './dps.ts'
import type { Item } from './item.ts'
import type { ItemField } from './item-text/fields.ts'
import { messages, type Messages } from '../i18n/index.ts'

export const groups = ['dps', 'identity', 'properties', 'requirements', 'modifiers', 'other'] as const
type Group = typeof groups[number]
type Stat = ItemField & { percent?: boolean; implicit?: boolean; scope?: 'local' | 'global'; equivalent?: string }
export interface ComparisonRow {
  group: Group
  id?: string
  a?: Stat
  b?: Stat
  change?: number
  rangeChange?: [number, number]
  relative?: number
  different: boolean
}

export function costPerGain (row: ComparisonRow, price: number) {
  if (!Number.isFinite(price) || price < 0 || !row.change || row.change <= 0) return
  if (row.id === 'totalDps') return price / row.change * 10
  if (row.group === 'modifiers' && row.a?.percent && row.id?.endsWith('Resistance')) return price / row.change
}

function weaponStats (item: Item, ui: Messages) {
  if (!item.isWeapon) return { fields: [] }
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
    return { fields }
  } catch (error) {
    return { fields: [], error: error instanceof Error ? error.message : ui.invalidWeapon }
  }
}

function fieldsFor (item: Item | undefined, group: Group, ui: Messages): { fields: Stat[]; error?: string } {
  if (!item) return { fields: [] }
  if (group === 'dps') return weaponStats(item, ui)
  if (group === 'identity') {
    return {
      fields: [
        { id: 'itemClass', raw: item.className, equivalent: item.classId },
        { id: 'rarity', raw: item.rarity, equivalent: item.rarityId },
        { id: 'base', raw: item.base }
      ].filter(field => field.raw)
    }
  }
  const fields: Stat[] = []
  for (const field of item[group]) {
    if (field.values) {
      for (const [id, value] of Object.entries(field.values)) fields.push({ id, value, raw: field.raw })
    } else if (field.damageType === 'elemental' && field.ranges) {
      // Match labelled elemental rolls against separate damage lines in the other item.
      for (const range of field.ranges) {
        fields.push({ ...field, id: `damage.${range.type}`, ranges: [range], damageType: range.type })
      }
    } else if (group !== 'requirements' || !/^[^:]+:\s*$/.test(field.raw)) {
      const implicit = /\((?:implicit|implícit[oa])\)$/i.test(field.raw)
      const scope = /\(global\)$/i.test(field.raw) ? 'global' : /\(local\)$/i.test(field.raw) ? 'local' : undefined
      fields.push({ ...field, implicit, scope, percent: field.raw.includes('%') })
    }
  }
  return { fields }
}

function matchKey (field: Stat) {
  if (!field.id) return field.raw.toLowerCase().replace(/\s+/g, ' ')
  return [field.id, !!field.implicit, !!field.percent, field.scope].join(':')
}

function equalValues (a: Stat, b: Stat) {
  if (a.equivalent && b.equivalent) return a.equivalent === b.equivalent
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
  if (a?.value !== undefined && b?.value !== undefined) {
    row.change = b.value - a.value
    if (a.value !== 0 && !a.percent) row.relative = row.change / Math.abs(a.value) * 100
  }
  return row
}

export function compareItems (a?: Item, b?: Item, ui: Messages = messages.en) {
  const rows: ComparisonRow[] = []
  const errors: { A?: string; B?: string } = {}
  for (const group of groups) {
    if (group === 'dps' && a && b && (!a.isWeapon || !b.isWeapon)) continue
    const left = fieldsFor(a, group, ui)
    const right = fieldsFor(b, group, ui)
    if (left.error) errors.A = left.error
    if (right.error) errors.B = right.error
    const remaining = [...right.fields]
    const matches = left.fields.map(field => {
      const index = remaining.findIndex(other => matchKey(other) === matchKey(field) && equalValues(field, other))
      return index < 0 ? undefined : remaining.splice(index, 1)[0]
    })
    for (const [position, field] of left.fields.entries()) {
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
  }
  return { rows, errors }
}
