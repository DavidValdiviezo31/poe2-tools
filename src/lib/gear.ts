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
}

export const emptyGear = (): Gear => ({ active: 1, items: {}, profile: {} })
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
  if (!off.isWeapon) return
  if (main.classId === 'sceptres' && off.classId === 'sceptres') return 'twoSceptres'
  if (main.classId === 'wands' || off.classId === 'wands' || main.classId === 'spears' || off.classId === 'spears') return 'noDual'
}

function charmCapacity (belt?: Item) {
  if (!belt) return 0
  const base = belt.properties.find(field => field.id === 'charmSlots')?.value ?? 0
  const extra = belt.modifiers.reduce((sum, field) => sum + (field.id === 'extraCharmSlots' ? field.value ?? 0 : 0), 0)
  return Math.min(3, Math.max(0, Math.floor(base + extra)))
}

const flat = ['life', 'mana', 'spirit', 'armour', 'evasion', 'energyShield', ...attributes]
const defenses = ['armour', 'evasion', 'energyShield', 'spirit']
export type Contribution = { slot: Slot; value: number }
export interface Total {
  id: string
  value: number
  parts: Contribution[]
}

export function simulateGear (gear: Gear, ui: Messages = messages.en) {
  const { items, active } = gear
  const capacity = charmCapacity(items.belt)
  const conflicts: Partial<Record<Slot, string>> = {}
  for (const set of [1, 2] as const) {
    const issue = handConflict(items[`main${set}`], items[`off${set}`])
    if (issue) conflicts[`off${set}`] = issue
  }
  for (const index of [1, 2, 3] as const) {
    if (index > capacity && items[`charm${index}`]) conflicts[`charm${index}`] = 'noCharmSlot'
  }
  const totals = new Map<string, Total>()
  const requirements = new Map<string, Total>()
  const effects: { slot: Slot; fields: ItemField[] }[] = []
  const weapons: { slot: Slot; dps?: number; error?: string }[] = []
  const equipped: Slot[] = []

  function add (id: string, slot: Slot, value: number) {
    const total = totals.get(id) ?? { id, value: 0, parts: [] }
    total.value += value
    total.parts.push({ slot, value })
    totals.set(id, total)
  }

  for (const slot of slots) {
    const item = items[slot]
    if (!item || conflicts[slot] || (weaponSet(slot) && weaponSet(slot) !== active)) continue
    equipped.push(slot)
    for (const field of item.requirements) {
      const values = field.values ?? (field.id && field.value !== undefined ? { [field.id]: field.value } : {})
      for (const [id, value] of Object.entries(values)) {
        const req = requirements.get(id) ?? { id, value: 0, parts: [] }
        req.value = Math.max(req.value, value)
        req.parts.push({ slot, value })
        requirements.set(id, req)
      }
    }
    const weapon = weaponDps(item, ui)
    if (weapon) weapons.push({ slot, ...weapon })
    const triggered = slot.startsWith('charm') || slot.endsWith('Flask')
    const separate: ItemField[] = []
    for (const field of item.properties) {
      if (!triggered && field.id && defenses.includes(field.id) && field.value !== undefined && !field.raw.includes('%')) {
        add(field.id, slot, field.value)
      } else if (triggered || !field.id || ['block', 'criticalChance', 'weaponRange'].includes(field.id)) {
        separate.push(field)
      }
    }
    for (const field of item.modifiers) {
      const { id, value, raw } = field
      if (slot === 'belt' && id === 'extraCharmSlots') continue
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
  return { capacity, conflicts, equipped, totals, requirements, effects, weapons }
}

export function weaponDps (item: Item, ui: Messages) {
  if (!item.isWeapon || ['sceptres', 'wands', 'staves'].includes(item.classId!)) return
  try {
    return { dps: calculateItem(item, false, ui).total }
  } catch (error) {
    return { error: error instanceof Error ? error.message : ui.invalidWeapon }
  }
}
