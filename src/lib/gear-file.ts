import { accepts, emptyGear, maxItemLength, profileKeys, slots, type Gear, type Slot } from './gear.ts'
import { readItem } from './item.ts'

export function encodeGear (gear: Gear) {
  const items = Object.fromEntries(slots.filter(slot => gear.items[slot]).map(slot => [slot, gear.items[slot]!.data]))
  return JSON.stringify({ version: 1, active: gear.active, items, profile: gear.profile, name: gear.name })
}

function isObject (value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function decodeGear (json: string) {
  const data: unknown = JSON.parse(json)
  if (!isObject(data) || data.version !== 1 || (data.active !== 1 && data.active !== 2) ||
    !isObject(data.items) || !isObject(data.profile)) throw new Error('Invalid gear file')
  const gear = emptyGear()
  gear.active = data.active
  if (typeof data.name === 'string' && data.name.trim() && data.name.length <= 48) gear.name = data.name
  for (const [key, raw] of Object.entries(data.items)) {
    const slot = key as Slot
    if (!slots.includes(slot) || typeof raw !== 'string' || raw.length > maxItemLength) throw new Error('Invalid slot')
    const item = readItem(raw)
    if (!accepts(slot, item)) throw new Error('Invalid item class')
    gear.items[slot] = item
  }
  for (const [key, value] of Object.entries(data.profile)) {
    const stat = key as typeof profileKeys[number]
    if (!profileKeys.includes(stat) || typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value > 99999) {
      throw new Error('Invalid profile')
    }
    gear.profile[stat] = value
  }
  return gear
}
