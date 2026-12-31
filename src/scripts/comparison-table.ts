import { compareItems, costPerGain, groups, type ComparisonRow } from '../lib/comparison'
import type { Item } from '../lib/item'
import { statLabels } from '../i18n/stats'
import { messages, type Language } from '../i18n'

const table = document.querySelector<HTMLTableElement>('#comparison')!
const hint = document.querySelector<HTMLElement>('#item-hint')!
const mismatch = document.querySelector<HTMLElement>('#class-mismatch')!
const noChanges = document.querySelector<HTMLElement>('#no-changes')!
const noMatches = document.querySelector<HTMLElement>('#no-matches')!
const filters = document.querySelector<HTMLElement>('.stat-filters')!
const filterButtons = Array.from(filters.querySelectorAll('button'))
const errors = document.querySelector('#dps-errors')!
const filter = document.querySelector<HTMLInputElement>('#changes')!
const upgrade = document.querySelector<HTMLDetailsElement>('#upgrade-cost')!
const price = document.querySelector<HTMLInputElement>('#price')!
const currency = document.querySelector<HTMLInputElement>('#currency')!
const priceError = document.querySelector<HTMLElement>('#price-error')!
const costs = document.querySelector('#costs')!
let candidate: Item | undefined
let gains: ComparisonRow[] = []
let locale: Language = 'en'
let selected = 'allStats'

const accentColors: Record<string, string> = {
  fire: 'var(--fire)',
  cold: 'var(--cold)',
  lightning: 'var(--lightning)',
  chaos: 'var(--chaos)',
  elemental: 'var(--elemental)',
  physical: 'var(--physical)',
  life: '#f48a89',
  lifeRecovered: '#f48a89',
  strength: '#e89a80',
  dexterity: '#96c88c',
  intelligence: '#8cbbf5',
  mana: '#8caaff',
  manaRecovered: '#8caaff',
  energyShield: '#9fc7db',
  armour: '#ccab87',
  evasion: '#98c6aa',
  spirit: '#dbc98d',
  criticalChance: '#dcacdb',
  attacksPerSecond: '#dabf90',
  attackSpeed: '#dabf90',
  castSpeed: '#dabf90',
  movementSpeed: '#b4d6c8'
}

function accentFor (row: ComparisonRow) {
  const type = row.id?.split('.').at(-1)?.replace(/Resistance$/, '')
  return type && Object.hasOwn(accentColors, type) ? accentColors[type] : undefined
}

function changeType (row: ComparisonRow) {
  if (!row.different) return 'same'
  if (!row.change || ['itemLevel', 'currentCharges', 'recoveryDuration'].includes(row.id ?? '')) return 'changed'
  const lowerIsBetter = row.group === 'requirements' || row.id === 'chargesPerUse'
  const gain = (row.change > 0) !== lowerIsBetter
  return gain ? 'gained' : 'lost'
}

function renderCosts () {
  const ui = messages[locale]
  const text = price.value.trim()
  const amount = Number(text.replace(',', '.'))
  const valid = /^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(text) && Number.isFinite(amount)
  priceError.hidden = !text || valid
  price.setAttribute('aria-invalid', String(!priceError.hidden))
  costs.replaceChildren()
  if (!valid) return
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 4 })
  const unit = currency.value.trim() || ui.chaosCurrency
  for (const row of gains) {
    const cost = costPerGain(row, amount)
    if (cost === undefined) continue
    const line = document.createElement('li')
    const basis = row.id === 'totalDps' ? ui.perDps : ui.perResistance
    line.textContent = `${rowLabel(row, locale)} · ${format.format(cost)} ${unit} ${basis}`
    costs.append(line)
  }
}

price.addEventListener('input', renderCosts)
currency.addEventListener('input', renderCosts)

function applyFilter () {
  const counts: Record<string, number> = { allStats: 0, gained: 0, lost: 0, changed: 0 }
  let visible = 0
  for (const group of table.tBodies) {
    let groupCount = 0
    for (const row of group.querySelectorAll<HTMLElement>('tr[data-stat]')) {
      const kind = row.dataset.change!
      if (kind !== 'same') counts[kind]++
      const included = !filter.checked || kind !== 'same'
      if (included) counts.allStats++
      row.hidden = !included || (selected !== 'allStats' && selected !== kind)
      if (!row.hidden) groupCount++
    }
    group.hidden = groupCount === 0
    visible += groupCount
  }
  for (const button of filterButtons) {
    const key = button.dataset.filter!
    button.querySelector('strong')!.textContent = String(counts[key])
    button.setAttribute('aria-pressed', String(selected === key))
    button.disabled = counts[key] === 0 && selected !== key
  }
  noChanges.hidden = filter.disabled || counts.allStats !== 0
  noMatches.hidden = filter.disabled || visible > 0 || counts.allStats === 0
  table.hidden = visible === 0
}

for (const button of filterButtons) {
  button.addEventListener('click', () => {
    selected = button.dataset.filter!
    applyFilter()
  })
}

filter.addEventListener('change', () => {
  selected = 'allStats'
  applyFilter()
})

function rowLabel (row: ComparisonRow, language: Language) {
  const ui = messages[language]
  const labels = statLabels[language]
  const id = row.id
  if (!id) return labels.effect
  if (id === 'totalDps' || id === 'rarity' || id === 'itemClass') return ui[id]
  if (row.group === 'dps') {
    const type = ui.damage[id as keyof typeof ui.damage]
    return language === 'es' ? `DPS ${type.toLowerCase()}` : `${type} DPS`
  }
  const [key, element] = id.split('.')
  const label = element ? `${labels[key]} · ${ui.damage[element as keyof typeof ui.damage]}` : labels[key] ?? id
  const field = row.a ?? row.b
  const tags = [label]
  if (field?.implicit) tags.push(labels.implicit)
  if (field?.scope) tags.push(labels[field.scope])
  return tags.join(' · ')
}

export function renderComparison (a: Item | undefined, b: Item | undefined, language: Language) {
  const ui = messages[language]
  const { rows, errors: problems, incompatible } = compareItems(a, b, ui)
  const comparing = !!a && !!b && !incompatible
  mismatch.hidden = !incompatible
  mismatch.textContent = incompatible && a && b ? ui.classMismatch(a.className, b.className) : ''
  locale = language
  if (candidate?.data !== b?.data) price.value = ''
  candidate = b
  gains = rows.filter(row => costPerGain(row, 1) !== undefined)
  upgrade.hidden = !gains.length
  renderCosts()
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 6 })
  const dps = new Intl.NumberFormat(language, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const signed = new Intl.NumberFormat(language, { signDisplay: 'exceptZero', maximumFractionDigits: 6 })
  const percentage = new Intl.NumberFormat(language, { signDisplay: 'exceptZero', maximumFractionDigits: 2 })
  const columns = [!!a, !!b, comparing]
  hint.hidden = !!a || !!b
  errors.textContent = Object.entries(problems).map(([side, message]) => `${side} · ${message}`).join(' ')
  if (comparing && filter.disabled) filter.checked = true
  filter.disabled = !comparing
  filter.parentElement!.hidden = !comparing
  filters.hidden = !comparing
  if (!comparing) {
    filter.checked = false
    selected = 'allStats'
  }
  table.querySelectorAll<HTMLElement>('thead [data-side]').forEach((cell, index) => {
    cell.hidden = !columns[index]
  })

  const bodies = document.createDocumentFragment()
  for (const group of groups) {
    const fields = rows.filter(row => row.group === group)
    if (!fields.length) continue
    const body = document.createElement('tbody')
    const heading = document.createElement('th')
    heading.scope = 'rowgroup'
    heading.className = 'group-heading'
    heading.colSpan = comparing ? 4 : 2
    heading.textContent = ui[group]
    body.insertRow().append(heading)
    for (const row of fields) {
      const tr = body.insertRow()
      tr.dataset.stat = row.id ?? 'effect'
      tr.dataset.change = changeType(row)
      const accent = accentFor(row)
      if (accent) {
        tr.dataset.accent = ''
        tr.style.setProperty('--accent', accent)
      }
      if (row.id === 'totalDps') tr.className = 'total-dps'
      const label = document.createElement('th')
      label.scope = 'row'
      label.textContent = rowLabel(row, language)
      tr.append(label)
      for (const [index, field] of [row.a, row.b].entries()) {
        if (!columns[index]) continue
        const cell = tr.insertCell()
        if (!field) {
          cell.textContent = ui.noData
          cell.className = 'missing'
        } else if (field.value !== undefined) {
          const format = group === 'dps' ? dps : number
          const unit = field.percent ? '%' : row.id === 'recoveryDuration' ? ' s' : ''
          cell.textContent = format.format(field.value) + unit
          if (field.raw) cell.title = field.raw
        } else if (field.ranges) {
          cell.textContent = field.ranges.map(range => `${number.format(range.min)}–${number.format(range.max)}`).join(', ')
          cell.title = field.raw
        } else {
          cell.textContent = field.raw
        }
      }
      if (!comparing) continue
      const delta = tr.insertCell()
      if (row.rangeChange) {
        delta.textContent = row.rangeChange.map(value => signed.format(value)).join(' / ')
        continue
      }
      if (row.rollChanges) {
        delta.textContent = row.rollChanges.map(roll => signed.format(roll.value) + (roll.percent ? ` ${ui.points}` : '')).join(' / ')
        continue
      }
      if (!row.a || !row.b) {
        delta.textContent = row.a ? ui.onlyA : ui.onlyB
        delta.className = 'exclusive'
        continue
      }
      if (row.change === undefined) {
        delta.textContent = row.different ? '≠' : '='
        delta.title = row.different ? ui.changed : ui.same
        continue
      }
      const unit = row.a?.percent ? ` ${ui.points}` : row.id === 'recoveryDuration' ? ' s' : ''
      delta.textContent = signed.format(row.change) + unit
      if (row.change === 0) continue
      const requirement = group === 'requirements'
      if (tr.dataset.change !== 'changed') delta.className = tr.dataset.change === 'gained' ? 'gain' : 'loss'
      const detail = document.createElement('small')
      const relative = row.relative === undefined ? '' : `${percentage.format(row.relative)}%`
      const note = requirement ? (row.change > 0 ? ui.higherRequirement : ui.lowerRequirement) : ''
      detail.textContent = [relative, note].filter(Boolean).join(' · ')
      if (detail.textContent) delta.append(detail)
    }
    bodies.append(body)
  }
  table.replaceChildren(table.tHead!, bodies)
  applyFilter()
}
