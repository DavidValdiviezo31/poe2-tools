import { attributes, checkProfile, gearStats, isTriggered, simulateGear, slots, type Contribution, type Gear, type GearSide, type Slot } from './gear.ts'
import { compareEffects } from './comparison.ts'
import { messages, type Messages } from '../i18n/index.ts'

type Simulation = ReturnType<typeof simulateGear>
type Check = { available: number; target: number }
export interface GearValue {
  value?: number
  error?: string
  parts?: Contribution[]
  weaponSlot?: Slot
  check?: Check
}

export interface GearRow {
  group: 'gearWeapons' | 'gearTotals' | 'requirements' | 'gearBase'
  id: string
  a: GearValue
  b: GearValue
  delta?: number
  sources: { slot: Slot; a?: number; b?: number; different: boolean }[]
  different: boolean
}

function weapon (result: Simulation, hand: 'main' | 'off'): GearValue {
  const active = result.weapons.find(entry => entry.slot.startsWith(hand))
  if (!active) return {}
  return {
    value: active.dps,
    error: active.error,
    weaponSlot: active.slot
  }
}

function effectFields (result: Simulation, slot: Slot) {
  return result.effects.find(entry => entry.slot === slot)?.fields ?? []
}

function contributions (parts: Contribution[] | undefined, maximum: boolean) {
  const values = new Map<Slot, number>()
  for (const { slot, value } of parts ?? []) {
    const previous = values.get(slot) ?? 0
    values.set(slot, maximum ? Math.max(previous, value) : previous + value)
  }
  return values
}

function compareSources (first: GearValue, second: GearValue, maximum: boolean) {
  const left = contributions(first.parts, maximum)
  const right = contributions(second.parts, maximum)
  return slots.filter(slot => left.has(slot) || right.has(slot)).map(slot => {
    const a = left.get(slot)
    const b = right.get(slot)
    const different = a === undefined || b === undefined || Number((b - a).toFixed(6)) !== 0
    return { slot, a, b, different }
  })
}

function itemKey (data?: string) {
  return data?.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase()
}

export function compareGear (a: Gear, b: Gear, ui: Messages = messages.en, results?: Record<GearSide, Simulation>) {
  const left = results?.A ?? simulateGear(a, ui)
  const right = results?.B ?? simulateGear(b, ui)
  const rows: GearRow[] = []
  const checksA = checkProfile(a.profile, left)
  const checksB = checkProfile(b.profile, right)

  function add (group: GearRow['group'], id: string, first: GearValue, second: GearValue) {
    const delta = first.value !== undefined && second.value !== undefined
      ? Number((second.value - first.value).toFixed(6))
      : undefined
    const sources = compareSources(first, second, group === 'requirements')
    const different = (delta !== 0 && first.value !== second.value) || first.error !== second.error ||
      (first.weaponSlot !== undefined) !== (second.weaponSlot !== undefined) ||
      first.check?.available !== second.check?.available || first.check?.target !== second.check?.target ||
      sources.some(source => source.different)
    rows.push({ group, id, a: first, b: second, delta, different, sources })
  }

  for (const hand of ['main', 'off'] as const) {
    const first = weapon(left, hand)
    const second = weapon(right, hand)
    if (first.weaponSlot || second.weaponSlot) add('gearWeapons', hand, first, second)
  }
  for (const id of gearStats) {
    const first = left.totals.get(id)
    const second = right.totals.get(id)
    const resistance = id.endsWith('Resistance')
    const checkA = resistance ? checksA.get(id) : undefined
    const checkB = resistance ? checksB.get(id) : undefined
    if (!first && !second && !checkA && !checkB) continue
    add('gearTotals', id, { value: first?.value ?? 0, parts: first?.parts, check: checkA },
      { value: second?.value ?? 0, parts: second?.parts, check: checkB })
  }
  if (a.items.belt || b.items.belt || left.capacity || right.capacity) {
    add('gearTotals', 'charmSlots', left.charmSlots, right.charmSlots)
  }
  for (const id of ['level', ...attributes] as const) {
    if (a.profile[id] !== undefined || b.profile[id] !== undefined) {
      add('gearBase', id, { value: a.profile[id] }, { value: b.profile[id] })
    }
    const first = left.requirements.get(id)
    const second = right.requirements.get(id)
    if (!first && !second) continue
    add('requirements', id, { ...first, check: checksA.get(id) }, { ...second, check: checksB.get(id) })
  }

  const pieces = slots.filter(slot => a.items[slot] || b.items[slot]).map(slot => {
    const first = a.items[slot]
    const second = b.items[slot]
    const activeA = left.equipped.includes(slot)
    const activeB = right.equipped.includes(slot)
    const different = itemKey(first?.data) !== itemKey(second?.data) || activeA !== activeB || left.conflicts[slot] !== right.conflicts[slot]
    return { slot, first, second, activeA, activeB, different }
  })
  const effects = slots.flatMap(slot => {
    if (slot === 'main2' || slot === 'off2') return []
    const hand: 'main' | 'off' | undefined = slot === 'main1' ? 'main' : slot === 'off1' ? 'off' : undefined
    const first = effectFields(left, hand ? `${hand}${a.active}` : slot)
    const second = effectFields(right, hand ? `${hand}${b.active}` : slot)
    if (!first.length && !second.length) return []
    const fields = compareEffects(first, second)
    const different = fields.some(field => field.different)
    return [{ slot, hand, fields, different, triggered: isTriggered(slot) } as const]
  })
  const incomplete = rows.some(row => row.a.error || row.b.error)
  return { rows, pieces, effects, incomplete, conflicts: { A: left.conflicts, B: right.conflicts } }
}
