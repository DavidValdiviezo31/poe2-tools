import { normalizeNumberText, type DamageRange, type DamageType, type ItemText } from './index.ts'

export interface ItemField {
  raw: string
  id?: string
  value?: number
  values?: Record<string, number>
  damageType?: DamageType
  ranges?: DamageRange[]
  scope?: 'local' | 'global'
  implicit?: boolean
  pattern?: string
  rolls?: { value: number; percent: boolean }[]
}

export function lookup<T> (map: Record<string, T>, key: string): T | undefined {
  return Object.hasOwn(map, key) ? map[key] : undefined
}

function statText (raw: string, text: ItemText) {
  // Advanced copy shows the possible roll interval next to the actual value.
  return normalizeNumberText(raw.replace(text.augmented, ''), text)
    .replace(/(?<=\d)\s*\(-?\d+(?:\.\d+)?\s*[-–—]\s*-?\d+(?:\.\d+)?\)/g, '')
    .trim()
}

function readRecovery (raw: string, line: string, text: ItemText): ItemField | undefined {
  const recovery = line.match(text.recovery)
  if (recovery) {
    const resource = text.recoveryResources[recovery[2].toLowerCase()]
    const amount = Number(recovery[1])
    const duration = Number(recovery[3])
    if (Number.isFinite(amount) && Number.isFinite(duration)) {
      return { raw, values: { [resource]: amount, recoveryDuration: duration } }
    }
  }
  const current = line.match(text.currentCharges)
  if (current && Number.isFinite(Number(current[1]))) return { raw, id: 'currentCharges', value: Number(current[1]) }
  const use = line.match(text.chargeUse)
  if (use && Number.isFinite(Number(use[1])) && Number.isFinite(Number(use[2]))) {
    return { raw, values: { chargesPerUse: Number(use[1]), maxCharges: Number(use[2]) } }
  }
}

// Keep the wording, units and conditions in the key, but separate variable rolls.
export function readEffect (field: ItemField, text: ItemText): ItemField {
  if (!/\d/.test(field.raw) || text.metadata.test(field.raw) || field.raw.startsWith('{')) return field
  const line = statText(field.raw, text).toLowerCase()
    .replace(/\s*\((?:implicit|implícit[oa]|global|local)\)$/iu, '')
    .replace(/(?<=\d)\s*[-–—]\s*(?=\d)/g, '–')
    .replace(/\b(seconds|charges|stacks|segundos|cargas)\b/g, unit => unit.slice(0, -1))
    .replace(/\bacumulaciones\b/g, 'acumulación')
    .replace(/\s+/g, ' ')
  const rolls: NonNullable<ItemField['rolls']> = []
  const pattern = line.replace(/[+-]?\d+(?:\.\d+)?(?:\s*%)?/g, token => {
    const percent = token.endsWith('%')
    rolls.push({ value: Number(token.replace('%', '')), percent })
    return percent ? '#%' : '#'
  })
  if (!rolls.length || !rolls.every(roll => Number.isFinite(roll.value))) return field
  return { ...field, pattern, rolls }
}

function readRanges (value: string, type: DamageType, text: ItemText): DamageRange[] | undefined {
  const ranges: DamageRange[] = []
  for (const part of normalizeNumberText(value, text).split(',')) {
    const match = part.trim().match(/^(\d+(?:\.\d+)?)\s*[-–—]\s*(\d+(?:\.\d+)?)(?:\s*\(([\p{L}]+)\))?$/iu)
    if (!match) return
    const tag = match[3] ? lookup(text.elementNames, match[3].toLowerCase()) : type
    if (!tag || (tag !== type && !(type === 'elemental' && ['fire', 'cold', 'lightning'].includes(tag)))) return
    const min = Number(match[1])
    const max = Number(match[2])
    if (!Number.isFinite(max) || min > max) return
    ranges.push({ type: tag, min, max })
  }
  return ranges
}

export function readProperty (raw: string, text: ItemText): ItemField | undefined {
  const line = raw.replace(text.augmented, '').trim()
  const recovery = readRecovery(raw, normalizeNumberText(line, text), text)
  if (recovery) return recovery
  const slots = statText(raw, text).replace(/\s*\((?:implicit|implícit[oa])\)$/iu, '').match(text.charmSlots)
  if (slots && Number.isSafeInteger(Number(slots[1]))) return { raw, id: 'charmSlots', value: Number(slots[1]) }
  const speed = line.match(text.speed)
  if (speed) {
    const value = normalizeNumberText(speed[1], text)
    const speedValue = /^\d+(?:\.\d+)?$/.test(value) ? Number(value) : undefined
    return { raw, id: 'attacksPerSecond', value: Number.isFinite(speedValue) ? speedValue : undefined }
  }
  const damage = line.match(text.damage)
  const type = damage && lookup(text.elementNames, damage[1].toLowerCase())
  if (damage && type) {
    return { raw, id: `damage.${type}`, damageType: type, ranges: readRanges(damage[2], type, text) }
  }
  const property = line.match(/^([^:]+):\s*(.*)$/)
  if (!property) return
  const id = lookup(text.properties, property[1].trim().toLowerCase())
  if (!id) return
  const value = statText(property[2], text)
  const number = value.match(/^[+-]?\d+(?:\.\d+)?(?=%?$)/)
  const parsed = number ? Number(number[0]) : undefined
  if (!Number.isFinite(parsed)) return readEffect({ raw, id }, text)
  return { raw, id, value: parsed }
}

export function readModifier (raw: string, text: ItemText): ItemField {
  const implicit = /\((?:implicit|implícit[oa])\)$/i.test(raw)
  const scope = /\(global\)$/i.test(raw) ? 'global' : /\(local\)$/i.test(raw) ? 'local' : undefined
  const field: ItemField = { raw }
  if (scope) field.scope = scope
  if (implicit) field.implicit = true
  const line = statText(raw, text)
    .replace(/\s*\((?:implicit|implícit[oa]|global|local)\)$/iu, '').trim().toLowerCase()
  const added = line.match(text.addedDamage)
  const extra = line.match(text.extraCharmSlots)
  if (extra && Number.isSafeInteger(Number(extra[1]))) return { ...field, id: 'extraCharmSlots', value: Number(extra[1]) }
  if (added) {
    const type = text.elementNames[added[3].toLowerCase()]
    const min = Number(added[1])
    const max = Number(added[2])
    if (min <= max && Number.isFinite(max)) return { ...field, id: `addedDamage.${type}`, ranges: [{ type, min, max }] }
  }
  for (const [stats, sign] of [[text.increasedStats, 1], [text.reducedStats, -1]] as const) {
    for (const [id, pattern] of Object.entries(stats)) {
      const match = line.match(pattern)
      if (match && Number.isFinite(Number(match[1]))) return { ...field, id, value: sign * Number(match[1]) }
    }
  }
  const match = line.match(/^([+-]?\d+(?:\.\d+)?)%?\s+(.+)$/)
  if (!match || !Number.isFinite(Number(match[1]))) return readEffect(field, text)
  const value = Number(match[1])
  const id = lookup(text.modifiers, match[2])
  if (id) return { ...field, id, value }
  const pair = lookup(text.pairedStats, match[2])
  if (pair) return { ...field, values: { [pair[0]]: value, [pair[1]]: value } }
  return readEffect(field, text)
}

export function readRequirement (raw: string, text: ItemText): ItemField {
  const parts = raw.replace(text.requirements, '').split(',')
  const values: Record<string, number> = {}
  for (const part of parts) {
    const match = part.trim().toLowerCase().match(/^(?:(\p{L}+)\s*:?\s*(\d+)|(\d+)\s+(\p{L}+))$/u)
    if (!match) continue
    const key = lookup(text.requirementNames, match[1] ?? match[4])
    const value = Number(match[2] ?? match[3])
    if (key && Number.isSafeInteger(value)) values[key] = Math.max(values[key] ?? 0, value)
  }
  const ids = Object.keys(values)
  if (ids.length === 1) return { raw, id: ids[0], value: values[ids[0]] }
  if (ids.length > 1) return { raw, values }
  return { raw }
}
