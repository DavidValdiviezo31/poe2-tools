import { calculateItem } from './dps.ts'
import type { Item } from './item.ts'
import type { ItemField } from './item-text/fields.ts'
import { messages, type Messages } from '../i18n/index.ts'

export const transferKey = 'poe2_gear_transfer'
export const maxItemLength = 30000
export const slots = [
  'main1', 'off1', 'main2', 'off2', 'helmet', 'body', 'gloves', 'boots',
  'amulet', 'ring1', 'ring2', 'belt', 'lifeFlask', 'manaFlask', 'charm1', 'charm2', 'charm3'
] as const
export type Slot = typeof slots[number]
export type WeaponSet = 1 | 2
export const attributes = ['strength', 'dexterity', 'intelligence'] as const
export const resistances = ['fireResistance', 'coldResistance', 'lightningResistance', 'chaosResistance'] as const
export const profileKeys = ['level', ...attributes, ...resistances] as const
export type Profile = Partial<Record<typeof profileKeys[number], number>>
export interface Gear {
  active: WeaponSet
  items: Partial<Record<Slot, Item>>
  profile: Profile
  name?: string
}

export const emptyGear = (): Gear => ({ active: 1, items: {}, profile: {} })
export type GearSide = 'A' | 'B'
export const gearSides = ['A', 'B'] as const
export const hasItems = (gear: Gear) => Object.keys(gear.items).length > 0
export const hasContent = (gear: Gear) => hasItems(gear) || Object.keys(gear.profile).length > 0
const classes: Partial<Record<Slot, string>> = {
  helmet: 'helmets',
  body: 'bodyArmours',
  gloves: 'gloves',
  boots: 'boots',
  amulet: 'amulets',
  ring1: 'rings',
  ring2: 'rings',
  belt: 'belts',
  lifeFlask: 'lifeFlasks',
  manaFlask: 'manaFlasks',
  charm1: 'charms',
  charm2: 'charms',
  charm3: 'charms'
}
const offHands = ['shields', 'towerShields', 'crestShields', 'bucklers', 'targes', 'foci', 'quivers']
const twoHanded = ['bows', 'crossbows', 'staves', 'quarterstaves', 'traps', 'talismans', 'twoHandMaces', 'twoHandAxes', 'twoHandSwords']

export function accepts (slot: Slot, item: Item) {
  if (!item.classId) return false
  if (slot.startsWith('main')) return item.isWeapon
  if (slot.startsWith('off')) return offHands.includes(item.classId) || (item.isWeapon && !twoHanded.includes(item.classId))
  return classes[slot] === item.classId
}

export function weaponSet (slot: Slot): WeaponSet | undefined {
  if (slot === 'main1' || slot === 'off1') return 1
  if (slot === 'main2' || slot === 'off2') return 2
}

function handConflict (main?: Item, off?: Item) {
  if (!off) return
  if (off.classId === 'quivers') return main?.classId === 'bows' ? undefined : 'needsBow'
  if (!main) return
  if (twoHanded.includes(main.classId!)) return 'twoHands'
  if (main.classId === 'claws' || off.classId === 'claws') {
    return main.classId === off.classId ? undefined : 'claws'
  }
  if (!off.isWeapon) return
  if (main.classId === 'sceptres' && off.classId === 'sceptres') return 'twoSceptres'
  if (main.classId === 'sceptres' || off.classId === 'sceptres') return
  const single = ['wands', 'spears', 'flails']
  if (single.includes(main.classId!) || single.includes(off.classId!)) return 'noDual'
}

export function isTriggered (slot: Slot) {
  return slot.startsWith('charm') || slot.endsWith('Flask')
}

function charmCapacity (items: Gear['items'], activeSlots: Slot[]) {
  const parts: Contribution[] = []
  if (!items.belt) return { value: 0, parts }
  const base = items.belt.properties.find(field => field.id === 'charmSlots')?.value
  if (base !== undefined) parts.push({ slot: 'belt', value: base })
  for (const slot of activeSlots) {
    if (isTriggered(slot)) continue
    for (const field of items[slot]!.modifiers) {
      if (field.id === 'extraCharmSlots' && field.value !== undefined) parts.push({ slot, value: field.value })
    }
  }
  const count = parts.reduce((sum, part) => sum + part.value, 0)
  return { value: Math.min(3, Math.max(0, Math.floor(count))), parts }
}

const flat = ['life', 'mana', 'spirit', 'armour', 'evasion', 'energyShield', ...attributes]
export const gearStats = [...flat, ...resistances]
const defenses = ['armour', 'evasion', 'energyShield', 'spirit']
export type Contribution = { slot: Slot; value: number }
export interface Total {
  id: string
  value: number
  parts: Contribution[]
}

export function simulateGear (gear: Gear, ui: Messages = messages.en) {
  const { items, active } = gear
  const conflicts: Partial<Record<Slot, string>> = {}
  for (const set of [1, 2] as const) {
    const issue = handConflict(items[`main${set}`], items[`off${set}`])
    if (issue) conflicts[`off${set}`] = issue
  }
  const activeSlots = slots.filter(slot => items[slot] && !conflicts[slot] && (!weaponSet(slot) || weaponSet(slot) === active))
  const charmSlots = charmCapacity(items, activeSlots)
  const capacity = charmSlots.value
  for (const index of [1, 2, 3] as const) {
    if (index > capacity && items[`charm${index}`]) conflicts[`charm${index}`] = 'noCharmSlot'
  }
  const totals = new Map<string, Total>()
  const requirements = new Map<string, Total>()
  const effects: { slot: Slot; fields: ItemField[] }[] = []
  const weapons: { slot: Slot; dps?: number; error?: string }[] = []
  const equipped = activeSlots.filter(slot => !conflicts[slot])

  function add (id: string, slot: Slot, value: number) {
    const total = totals.get(id) ?? { id, value: 0, parts: [] }
    total.value += value
    total.parts.push({ slot, value })
    totals.set(id, total)
  }

  for (const slot of equipped) {
    const item = items[slot]!
    const triggered = isTriggered(slot)
    const separate: ItemField[] = []
    for (const field of item.requirements) {
      const values = field.values ?? (field.id && field.value !== undefined ? { [field.id]: field.value } : {})
      if (!Object.keys(values).length && !field.raw.endsWith(':')) separate.push(field)
      for (const [id, value] of Object.entries(values)) {
        const req = requirements.get(id) ?? { id, value: 0, parts: [] }
        req.value = Math.max(req.value, value)
        req.parts.push({ slot, value })
        requirements.set(id, req)
      }
    }
    const weapon = weaponDps(item, ui)
    if (weapon) weapons.push({ slot, ...weapon })
    for (const field of item.properties) {
      if (!triggered && field.id && defenses.includes(field.id) && field.value !== undefined && !field.raw.includes('%')) {
        add(field.id, slot, field.value)
        continue
      }
      if (!triggered && ['itemLevel', 'quality', 'sockets', 'charmSlots'].includes(field.id ?? '')) continue
      if (weapon?.dps !== undefined && (field.damageType || field.id === 'attacksPerSecond')) continue
      separate.push(field)
    }
    for (const field of item.modifiers) {
      const { id, value, raw } = field
      if (!triggered && id === 'extraCharmSlots' && items.belt) continue
      if (!triggered && field.scope !== 'local' && field.values) {
        const values = Object.entries(field.values)
        const allowed = raw.includes('%') ? resistances : attributes
        if (values.every(([key]) => allowed.some(stat => stat === key))) {
          for (const [key, amount] of values) add(key, slot, amount)
          continue
        }
      }
      if (triggered || !id || value === undefined || field.scope === 'local') {
        separate.push(field)
      } else if (id === 'allAttributes' && !raw.includes('%')) {
        for (const attribute of attributes) add(attribute, slot, value)
      } else if (id === 'elementalResistance' && raw.includes('%')) {
        for (const resistance of resistances.slice(0, 3)) add(resistance, slot, value)
      } else if (resistances.some(key => key === id) && raw.includes('%')) {
        add(id, slot, value)
      } else if (flat.includes(id) && !raw.includes('%') && !(field.scope !== 'global' && defenses.includes(id) && item.properties.some(p => p.id === id))) {
        add(id, slot, value)
      } else {
        separate.push(field)
      }
    }
    if (triggered || separate.length) effects.push({ slot, fields: separate })
  }
  return { capacity, charmSlots, conflicts, equipped, totals, requirements, effects, weapons }
}

export function checkProfile (profile: Profile, result: ReturnType<typeof simulateGear>) {
  const checks = new Map<string, { available: number; target: number }>()
  for (const id of ['level', ...attributes] as const) {
    const base = profile[id]
    const target = result.requirements.get(id)?.value
    if (base === undefined || target === undefined) continue
    checks.set(id, { available: base + (result.totals.get(id)?.value ?? 0), target })
  }
  for (const id of resistances) {
    const target = profile[id]
    if (target !== undefined) checks.set(id, { available: result.totals.get(id)?.value ?? 0, target })
  }
  return checks
}

export function weaponDps (item: Item, ui: Messages) {
  if (!item.isWeapon || ['sceptres', 'wands', 'staves'].includes(item.classId!)) return
  try {
    return { dps: calculateItem(item, false, ui).total }
  } catch (error) {
    return { error: error instanceof Error ? error.message : ui.invalidWeapon }
  }
}
