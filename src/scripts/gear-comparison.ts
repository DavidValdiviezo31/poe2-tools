import { messages, type Language } from '../i18n'
import { statLabels } from '../i18n/stats'
import { gearSides, hasItems, type Gear, type GearSide, type Slot, type simulateGear } from '../lib/gear'
import { compareGear, type GearRow, type GearValue } from '../lib/gear-comparison'
import { issueKeys } from './gear-report'
import { statAccent } from './stat-accent'
import type { ComparisonRow } from '../lib/comparison'

const hint = document.querySelector<HTMLElement>('#gear-compare-hint')!
const panel = document.querySelector<HTMLElement>('#gear-comparison-content')!
const filter = document.querySelector<HTMLInputElement>('#gear-changes')!
const status = document.querySelector('#gear-compare-status')!
const report = document.querySelector<HTMLElement>('#gear-differences')!

function text (value: string, className = '') {
  const element = document.createElement('span')
  element.className = className
  element.textContent = value
  return element
}

function applyFilter () {
  for (const row of report.querySelectorAll<HTMLElement>('[data-different]')) {
    row.hidden = filter.checked && row.dataset.different === 'false' && !row.hasAttribute('data-incomplete')
  }
  for (const source of report.querySelectorAll<HTMLElement>('[data-source]')) {
    source.hidden = filter.checked && source.dataset.source === 'false'
  }
  for (const group of report.querySelectorAll<HTMLElement>('section')) {
    group.hidden = !group.querySelector('[data-different]:not([hidden])')
  }
  report.hidden = !report.querySelector('section:not([hidden])')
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
  const hands = { main: ui.gearMain, off: ui.gearOff }
  const { rows, pieces, effects, conflicts, incomplete } = compareGear(sets.A, sets.B, ui, results)
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 6 })
  const signed = new Intl.NumberFormat(language, { signDisplay: 'exceptZero', maximumFractionDigits: 6 })
  const expanded = new Set([...report.querySelectorAll<HTMLDetailsElement>('details[open]')].map(row => row.dataset.key))
  const content = document.createDocumentFragment()
  const changed = [...rows, ...pieces, ...effects].some(row => row.different)
  status.textContent = incomplete ? ui.gearIncomplete : changed ? ui.gearDelta : ui.noChanges
  const headings = document.createElement('div')
  headings.className = 'gear-columns gear-headings'
  headings.append(text(ui.stat))
  for (const side of gearSides) {
    const { name, active } = sets[side]
    const title = text(`${ui.gearSet} ${side}`)
    const caption = text([name, active === 1 ? 'I' : 'II'].filter(Boolean).join(' · '), 'gear-caption')
    caption.title = caption.textContent!
    title.append(caption)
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

  function effectValue (field: ComparisonRow['a']) {
    if (!field) return text('—')
    if (field.value === undefined || !field.id || !labels[field.id]) return text(field.raw)
    const unit = field.percent ? '%' : field.id === 'recoveryDuration' ? ' s' : ''
    const cell = text(number.format(field.value) + unit)
    cell.title = field.raw
    return cell
  }

  function effectChange (row: ComparisonRow) {
    if (!row.a || !row.b) return text(row.a ? ui.onlyA : ui.onlyB, 'text-gold')
    if (!row.different) return text(ui.same, 'gear-caption')
    if (row.rollChanges) {
      return text(row.rollChanges.map(roll => signed.format(roll.value) + (roll.percent ? ` ${ui.points}` : '')).join(' / '), 'text-gold')
    }
    if (row.rangeChange) return text(row.rangeChange.map(value => signed.format(value)).join(' / '), 'text-gold')
    if (row.change !== undefined) {
      const unit = row.a.percent ? ` ${ui.points}` : row.id === 'recoveryDuration' ? ' s' : ''
      return text(signed.format(row.change) + unit, 'text-gold')
    }
    return text(ui.gearChangedPiece, 'text-gold')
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
    if (!entry.weaponSlot && !entry.check) block.append(text(ui.noData))
    return block
  }

  function breakdown (row: GearRow, unit: string) {
    const block = document.createElement('div')
    block.className = 'gear-sources'
    if (row.a.check || row.b.check || row.group === 'gearWeapons') {
      const checks = document.createElement('div')
      checks.className = 'gear-checks'
      checks.append(sources('A', row.a, unit), sources('B', row.b, unit))
      block.append(checks)
    }
    for (const source of row.sources) {
      const line = document.createElement('div')
      line.className = 'gear-columns gear-source'
      line.dataset.source = String(source.different)
      line.append(text(ui.gearSlots[source.slot]))
      for (const side of gearSides) {
        const amount = side === 'A' ? source.a : source.b
        const cell = text(amount === undefined ? '—' : number.format(amount) + unit)
        if (amount !== undefined) cell.append(text(itemName(side, source.slot), 'gear-caption'))
        line.append(cell)
      }
      const change = (source.b ?? 0) - (source.a ?? 0)
      const delta = row.group === 'requirements' && (source.a === undefined || source.b === undefined)
        ? source.a === undefined ? ui.onlyB : ui.onlyA
        : signed.format(change) + (unit === '%' ? ` ${ui.points}` : '')
      line.append(text(delta, source.different ? 'text-gold' : 'gear-caption'))
      block.append(line)
    }
    if (row.id === 'charmSlots') block.append(text(ui.gearCharmCap, 'gear-caption'))
    return block
  }

  function stat (row: GearRow) {
    const { id, group, a, b, delta, different } = row
    const percent = id.endsWith('Resistance')
    const unit = percent ? '%' : group === 'gearWeapons' ? ' DPS' : ''
    const title = text(id === 'main' || id === 'off' ? hands[id] : labels[id])
    title.style.color = statAccent(id) ?? ''
    const change = text(delta === undefined ? '—' : signed.format(delta) + (percent ? ` ${ui.points}` : ''))
    if (delta === undefined && !a.error && !b.error) change.textContent = a.value === undefined ? ui.onlyB : ui.onlyA
    if (delta === 0 && row.sources.some(source => source.different)) change.append(text(ui.gearSourceChange, 'gear-caption'))
    if (delta && group === 'requirements') change.append(text(delta > 0 ? ui.higherRequirement : ui.lowerRequirement, 'gear-caption'))
    if (delta && group !== 'gearBase') {
      const positive = group === 'requirements' ? delta < 0 : delta > 0
      change.className = positive ? 'gear-met' : 'gear-error'
    }
    const line = document.createElement('div')
    line.className = 'gear-columns'
    line.append(title, value(a, unit), value(b, unit), change)
    const expandable = row.sources.length || a.check || b.check || group === 'gearWeapons'
    const detail = document.createElement(expandable ? 'details' : 'div')
    detail.dataset.key = `${group}-${id}`
    detail.dataset.different = String(different)
    detail.toggleAttribute('data-incomplete', !!(a.error || b.error))
    if (!(detail instanceof HTMLDetailsElement)) {
      detail.append(line)
      return detail
    }
    detail.open = expanded.has(detail.dataset.key)
    const summary = document.createElement('summary')
    summary.append(line)
    detail.append(summary, breakdown(row, unit))
    return detail
  }

  for (const key of ['gearWeapons', 'gearTotals', 'requirements', 'gearBase'] as const) {
    const stats = rows.filter(row => row.group === key)
    if (stats.length) group(ui[key]).append(...stats.map(stat))
  }
  for (const triggered of [false, true]) {
    const entries = effects.filter(row => row.triggered === triggered)
    if (!entries.length) continue
    const section = group(triggered ? ui.gearTriggers : ui.gearEffects)
    for (const { slot, hand, fields } of entries) {
      for (const field of fields) {
        const line = document.createElement('div')
        line.className = 'gear-columns gear-effects'
        line.dataset.different = String(field.different)
        const title = text(hand ? hands[hand] : ui.gearSlots[slot])
        if (field.id && labels[field.id]) title.append(text(labels[field.id], 'gear-caption'))
        line.append(title, effectValue(field.a), effectValue(field.b), effectChange(field))
        section.append(line)
      }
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
      const cell = document.createElement('button')
      cell.dataset.editSide = side
      cell.dataset.editSlot = slot
      cell.textContent = itemName(side, slot)
      cell.setAttribute('aria-label', `${ui.gearEdit} ${side} · ${ui.gearSlots[slot]} · ${cell.textContent}`)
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
