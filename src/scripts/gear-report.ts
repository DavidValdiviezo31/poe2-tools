import type { Gear, Slot, Total, simulateGear } from '../lib/gear'
import { attributes, checkProfile, isTriggered, resistances } from '../lib/gear'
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
  claws: 'gearClaws',
  twoSceptres: 'gearTwoSceptres',
  noCharmSlot: 'gearNoCharmSlot'
} as const

export function renderReport (gear: Gear, result: ReturnType<typeof simulateGear>, language: Language, open: (slot: Slot) => void) {
  const ui = messages[language]
  const labels = statLabels[language]
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 2 })
  const { equipped, totals, requirements, weapons, effects } = result
  const checks = checkProfile(gear.profile, result)
  const expanded = new Set([...report.querySelectorAll('details[open]')].map(el => el.getAttribute('data-key')))
  const content = document.createDocumentFragment()
  const name = (slot: Slot) => gear.items[slot]?.name || ui.gearSlots[slot]
  const format = (value: number, percent = false) => number.format(value) + (percent ? '%' : '')
  capacity.textContent = `${equipped.filter(slot => slot.startsWith('charm')).length}/${result.capacity}`
  activePair.textContent = gear.active === 1 ? 'I' : 'II'
  conflicts.replaceChildren()
  for (const [slot, issue] of Object.entries(result.conflicts)) {
    const line = document.createElement('li')
    const button = document.createElement('button')
    button.textContent = ui.gearSlots[slot as Slot]
    button.addEventListener('click', () => open(slot as Slot))
    line.append(button, ` · ${ui[issueKeys[issue as keyof typeof issueKeys]]} ${ui.gearConflict}.`)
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
    const check = checks.get(id)
    let status
    if (check && (requirement || percent)) {
      const missing = check.target - check.available
      status = missing > 0 ? `${ui.gearShort} ${format(missing, percent)}` : ui.gearMet
      lines.unshift(`${ui.gearAvailable} ${format(check.available, percent)} · ${ui.gearTarget} ${format(check.target, percent)}`)
    }
    const color = percent ? `var(--${id.replace('Resistance', '')})` : undefined
    detail(`${requirement ? 'req' : 'stat'}-${id}`, labels[id], format(value, percent), lines, color, status)
  }

  for (const id of ['life', 'mana', 'spirit', 'armour', 'evasion', 'energyShield', ...attributes, ...resistances]) {
    const total = totals.get(id)
    if (total) showTotal(total)
    else if (resistances.some(key => key === id) && checks.has(id)) showTotal({ id, value: 0, parts: [] })
  }
  if (requirements.size) heading(ui.requirements)
  for (const req of requirements.values()) showTotal(req, true)
  for (const triggered of [false, true]) {
    const entries = effects.filter(({ slot }) => isTriggered(slot) === triggered)
    if (!entries.length) continue
    heading(triggered ? ui.gearTriggers : ui.gearEffects)
    for (const { slot, fields } of entries) {
      detail(`effects-${slot}`, ui.gearSlots[slot], '', [name(slot), ...fields.map(field => field.raw)])
    }
  }
  empty.hidden = !!content.childElementCount
  if (!empty.hidden) {
    if (equipped.length) empty.textContent = ui.gearNoStats
    else if (Object.keys(result.conflicts).length) empty.textContent = ui.gearResolve
    else empty.textContent = Object.keys(gear.items).length ? ui.gearInactivePair : ui.gearEmpty
  }
  report.replaceChildren(content)
}
