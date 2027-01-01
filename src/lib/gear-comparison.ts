import { checkProfile, gearStats, isTriggered, simulateGear, slots, type Contribution, type Gear, type GearSide, type Slot } from './gear.ts'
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
  group: 'gearWeapons' | 'gearTotals' | 'requirements'
  id: string
  a: GearValue
  b: GearValue
  delta?: number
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

function effectLines (result: Simulation, slot: Slot) {
  return result.effects.find(entry => entry.slot === slot)?.fields.map(field => field.raw) ?? []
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
    const different = (delta !== 0 && first.value !== second.value) || first.error !== second.error ||
      first.check?.available !== second.check?.available || first.check?.target !== second.check?.target
    rows.push({ group, id, a: first, b: second, delta, different })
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
    add('gearTotals', 'charmSlots', { value: left.capacity }, { value: right.capacity })
  }
  for (const id of ['level', 'strength', 'dexterity', 'intelligence']) {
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
    const different = first?.data !== second?.data || activeA !== activeB || left.conflicts[slot] !== right.conflicts[slot]
    return { slot, first, second, activeA, activeB, different }
  })
  const effects = pieces.flatMap(({ slot }) => {
    const first = effectLines(left, slot)
    const second = effectLines(right, slot)
    if (!first.length && !second.length) return []
    const different = first.length !== second.length || first.some((line, i) => line !== second[i])
    return [{ slot, first, second, different, triggered: isTriggered(slot) }]
  })
  return { rows, pieces, effects, conflicts: { A: left.conflicts, B: right.conflicts } }
}
