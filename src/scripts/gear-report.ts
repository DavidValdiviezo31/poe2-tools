import type { Gear, Slot, Total, simulateGear } from '../lib/gear'
import { attributes, resistances } from '../lib/gear'
import { messages, type Language } from '../i18n'
import { statLabels } from '../i18n/stats'

const report = document.querySelector('#gear-report')!
const empty = document.querySelector<HTMLElement>('#gear-empty')!
const conflicts = document.querySelector('#conflicts')!
const capacity = document.querySelector('#capacity')!
const activePair = document.querySelector('#active-pair')!
const issueKeys = {
  needsBow: 'gearNeedsBow',
  twoHands: 'gearTwoHands',
  noDual: 'gearNoDual',
  twoSceptres: 'gearTwoSceptres',
  noCharmSlot: 'gearNoCharmSlot'
} as const

export function renderReport (gear: Gear, result: ReturnType<typeof simulateGear>, language: Language) {
  const ui = messages[language]
  const labels = statLabels[language]
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 2 })
  const { equipped, totals, requirements, weapons, effects } = result
  const expanded = new Set([...report.querySelectorAll('details[open]')].map(el => el.getAttribute('data-key')))
  const content = document.createDocumentFragment()
  const name = (slot: Slot) => gear.items[slot]?.name || ui.gearSlots[slot]
  const format = (value: number, percent = false) => number.format(value) + (percent ? '%' : '')
  empty.hidden = !!equipped.length || !!Object.keys(result.conflicts).length
  if (!empty.hidden) {
    empty.textContent = Object.keys(gear.items).length ? ui.gearInactivePair : ui.gearEmpty
  }
  capacity.textContent = `${equipped.filter(slot => slot.startsWith('charm')).length}/${result.capacity}`
  activePair.textContent = gear.active === 1 ? 'I' : 'II'
  conflicts.replaceChildren()
  for (const [slot, issue] of Object.entries(result.conflicts)) {
    const line = document.createElement('li')
    line.textContent = `${ui.gearSlots[slot as Slot]} · ${ui[issueKeys[issue as keyof typeof issueKeys]]} ${ui.gearConflict}.`
    conflicts.append(line)
  }

  function heading (text: string) {
    const h = document.createElement('h3')
    h.textContent = text
    content.append(h)
  }

  function detail (key: string, title: string, value: string, lines: string[], color?: string, status?: string) {
    const element = document.createElement('details')
    element.dataset.key = key
    element.open = expanded.has(key)
    const summary = document.createElement('summary')
    const line = document.createElement('span')
    line.className = 'gear-line'
    const label = document.createElement('span')
    label.textContent = title
    if (color) label.style.color = color
    const total = document.createElement('strong')
    total.textContent = value
    if (status) {
      const note = document.createElement('small')
      note.className = status === ui.gearMet ? 'gear-met' : 'gear-error'
      note.textContent = status
      total.append(note)
    }
    line.append(label, total)
    summary.append(line)
    const list = document.createElement('ul')
    for (const text of lines) {
      const item = document.createElement('li')
      item.textContent = text
      list.append(item)
    }
    element.append(summary, list)
    content.append(element)
  }

  if (weapons.length) heading(ui.gearWeapons)
  for (const weapon of weapons) {
    const value = weapon.dps === undefined ? ui.noData : `${format(weapon.dps)} DPS`
    detail(weapon.slot, ui.gearSlots[weapon.slot], value, [name(weapon.slot), ...(weapon.error ? [weapon.error] : [])])
  }

  function showTotal (stat: Total, requirement = false) {
    const { id, value, parts } = stat
    const percent = resistances.some(key => key === id)
    const lines = parts.map(part => `${ui.gearSlots[part.slot]} · ${name(part.slot)} · ${format(part.value, percent)}`)
    const input = gear.profile[id as keyof Gear['profile']]
    const available = requirement ? (input ?? 0) + (totals.get(id)?.value ?? 0) : value
    const target = requirement ? value : input
    let status
    if (target !== undefined && input !== undefined) {
      const missing = target - available
      status = missing > 0 ? `${ui.gearShort} ${format(missing, percent)}` : ui.gearMet
    }
    const color = percent ? `var(--${id.replace('Resistance', '')})` : undefined
    detail(`${requirement ? 'req' : 'stat'}-${id}`, labels[id], format(value, percent), lines, color, status)
  }

  for (const id of ['life', 'mana', 'spirit', 'armour', 'evasion', 'energyShield', ...attributes, ...resistances]) {
    const total = totals.get(id)
    if (total) showTotal(total)
    else if (resistances.some(key => key === id) && gear.profile[id as keyof Gear['profile']] !== undefined) {
      showTotal({ id, value: 0, parts: [] })
    }
  }
  if (requirements.size) heading(ui.requirements)
  for (const req of requirements.values()) showTotal(req, true)
  for (const triggered of [false, true]) {
    const entries = effects.filter(({ slot }) => (slot.endsWith('Flask') || slot.startsWith('charm')) === triggered)
    if (!entries.length) continue
    heading(triggered ? ui.gearTriggers : ui.gearEffects)
    for (const { slot, fields } of entries) {
      detail(`effects-${slot}`, ui.gearSlots[slot], '', [name(slot), ...fields.map(field => field.raw)])
    }
  }
  report.replaceChildren(content)
}
