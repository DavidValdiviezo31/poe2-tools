import { messages, type Language } from '../i18n'
import { statLabels } from '../i18n/stats'
import { gearSides, hasItems, type Gear, type GearSide, type Slot, type simulateGear } from '../lib/gear'
import { compareGear, type GearRow, type GearValue } from '../lib/gear-comparison'
import { issueKeys } from './gear-report'
import { statAccent } from './stat-accent'

const hint = document.querySelector<HTMLElement>('#gear-compare-hint')!
const panel = document.querySelector<HTMLElement>('#gear-comparison-content')!
const filter = document.querySelector<HTMLInputElement>('#gear-changes')!
const status = document.querySelector('#gear-compare-status')!
const report = document.querySelector('#gear-differences')!

function text (value: string, className = '') {
  const element = document.createElement('span')
  element.className = className
  element.textContent = value
  return element
}

function applyFilter () {
  for (const row of report.querySelectorAll<HTMLElement>('[data-different]')) {
    row.hidden = filter.checked && row.dataset.different === 'false'
  }
  for (const group of report.querySelectorAll<HTMLElement>('section')) {
    group.hidden = !group.querySelector('[data-different]:not([hidden])')
  }
}

filter.addEventListener('change', applyFilter)

export function renderGearComparison (sets: Record<GearSide, Gear>, language: Language, results: Record<GearSide, ReturnType<typeof simulateGear>>) {
  const ready = hasItems(sets.A) && hasItems(sets.B)
  hint.hidden = ready
  panel.hidden = !ready
  if (!ready) {
    report.replaceChildren()
    filter.checked = false
    return
  }

  const ui = messages[language]
  const labels = statLabels[language]
  const { rows, pieces, effects, conflicts } = compareGear(sets.A, sets.B, ui, results)
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 2 })
  const signed = new Intl.NumberFormat(language, { signDisplay: 'exceptZero', maximumFractionDigits: 2 })
  const expanded = new Set([...report.querySelectorAll<HTMLDetailsElement>('details[open]')].map(row => row.dataset.key))
  const content = document.createDocumentFragment()
  const changed = [...rows, ...pieces, ...effects].some(row => row.different)
  status.textContent = changed ? ui.gearDelta : ui.noChanges
  const headings = document.createElement('div')
  headings.className = 'gear-columns gear-headings'
  headings.append(text(ui.stat))
  for (const side of gearSides) {
    const { name, active } = sets[side]
    const title = text(`${ui.gearSet} ${side}`)
    title.append(text([name, active === 1 ? 'I' : 'II'].filter(Boolean).join(' · '), 'gear-caption'))
    headings.append(title)
  }
  headings.append(text('B − A'))
  content.append(headings)

  function group (title: string) {
    const section = document.createElement('section')
    const heading = document.createElement('h3')
    heading.textContent = title
    section.append(heading)
    content.append(section)
    return section
  }

  function itemName (side: GearSide, slot: Slot) {
    const item = sets[side].items[slot]
    return item?.name || item?.className || ui.gearEmptySlot
  }

  function value (entry: GearValue, unit: string) {
    const cell = text(entry.value === undefined ? '—' : number.format(entry.value) + unit)
    if (entry.error) cell.append(text(ui.noData, 'gear-error'))
    if (entry.check) {
      const { available, target } = entry.check
      const missing = target - available
      cell.append(text(missing > 0 ? `${ui.gearShort} ${number.format(missing)}${unit}` : ui.gearMet,
        missing > 0 ? 'gear-error' : 'gear-met'))
    }
    return cell
  }

  function sources (side: GearSide, entry: GearValue, unit: string) {
    const block = document.createElement('div')
    block.append(text(`${ui.gearSet} ${side}`, 'text-gold'))
    if (entry.check) {
      const { available, target } = entry.check
      block.append(text(`${ui.gearAvailable} ${number.format(available)}${unit} · ${ui.gearTarget} ${number.format(target)}${unit}`))
    }
    if (entry.weaponSlot) {
      const slot = entry.weaponSlot
      block.append(text(`${ui.gearSlots[slot]} · ${itemName(side, slot)}`))
      if (entry.error) block.append(text(entry.error))
    }
    for (const part of entry.parts ?? []) {
      block.append(text(`${ui.gearSlots[part.slot]} · ${itemName(side, part.slot)} · ${number.format(part.value)}${unit}`))
    }
    if (!entry.weaponSlot && !entry.parts?.length && !entry.check) block.append(text(ui.noData))
    return block
  }

  function stat (row: GearRow) {
    const { id, group, a, b, delta, different } = row
    const percent = id.endsWith('Resistance')
    const unit = percent ? '%' : group === 'gearWeapons' ? ' DPS' : ''
    const title = text(id === 'main' ? ui.gearMain : id === 'off' ? ui.gearOff : labels[id])
    title.style.color = statAccent(id) ?? ''
    const change = text(delta === undefined ? '—' : signed.format(delta) + (percent ? ` ${ui.points}` : ''))
    if (delta === undefined && !a.error && !b.error) change.textContent = a.value === undefined ? ui.onlyB : ui.onlyA
    if (delta) {
      const positive = group === 'requirements' ? delta < 0 : delta > 0
      change.className = positive ? 'gear-met' : 'gear-error'
    }
    const line = document.createElement('div')
    line.className = 'gear-columns'
    line.append(title, value(a, unit), value(b, unit), change)
    const detail = document.createElement('details')
    detail.dataset.key = `${group}-${id}`
    detail.dataset.different = String(different)
    detail.open = expanded.has(detail.dataset.key)
    const summary = document.createElement('summary')
    summary.append(line)
    const breakdown = document.createElement('div')
    breakdown.className = 'gear-sources'
    breakdown.append(sources('A', a, unit), sources('B', b, unit))
    detail.append(summary, breakdown)
    return detail
  }

  for (const key of ['gearWeapons', 'gearTotals', 'requirements'] as const) {
    const stats = rows.filter(row => row.group === key)
    if (stats.length) group(ui[key]).append(...stats.map(stat))
  }
  for (const triggered of [false, true]) {
    const entries = effects.filter(row => row.triggered === triggered)
    if (!entries.length) continue
    const section = group(triggered ? ui.gearTriggers : ui.gearEffects)
    for (const { slot, first, second, different } of entries) {
      const line = document.createElement('div')
      line.className = 'gear-columns gear-effects'
      line.dataset.different = String(different)
      line.append(text(ui.gearSlots[slot]), text(first.join('\n') || '—'), text(second.join('\n') || '—'))
      section.append(line)
    }
  }
  const equipment = group(ui.gearPieces)
  for (const { slot, first, second, activeA, activeB, different } of pieces) {
    const line = document.createElement('div')
    line.className = 'gear-columns'
    line.dataset.different = String(different)
    line.append(text(ui.gearSlots[slot]))
    for (const side of gearSides) {
      const item = sets[side].items[slot]
      const cell = text(itemName(side, slot))
      cell.dataset.rarity = item?.rarityId ?? ''
      const issue = conflicts[side][slot]
      if (issue) cell.append(text(ui[issueKeys[issue as keyof typeof issueKeys]], 'gear-error'))
      else if (item && !(side === 'A' ? activeA : activeB)) cell.append(text(ui.gearInactive, 'gear-caption'))
      line.append(cell)
    }
    const change = !first ? ui.onlyB : !second ? ui.onlyA : different ? ui.gearChangedPiece : ui.same
    line.append(text(change, different ? 'text-gold' : 'gear-caption'))
    equipment.append(line)
  }
  report.replaceChildren(content)
  applyFilter()
}
