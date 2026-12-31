import { compareItems, costPerGain, groups, type ComparisonRow } from '../lib/comparison'
import type { Item } from '../lib/item'
import { statLabels } from '../i18n/stats'
import { messages, type Language } from '../i18n'

const table = document.querySelector<HTMLTableElement>('#comparison')!
const hint = document.querySelector<HTMLElement>('#item-hint')!
const noChanges = document.querySelector<HTMLElement>('#no-changes')!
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
  let visible = false
  for (const group of table.tBodies) {
    group.hidden = filter.checked && !group.querySelector('[data-changed]')
    if (!group.hidden) visible = true
  }
  table.classList.toggle('changes-only', filter.checked)
  noChanges.hidden = visible || filter.disabled
  table.hidden = !visible
}

filter.addEventListener('change', applyFilter)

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
  const comparing = !!a && !!b
  const { rows, errors: problems } = compareItems(a, b, ui)
  locale = language
  if (candidate?.data !== b?.data) price.value = ''
  candidate = b
  gains = rows.filter(row => costPerGain(row, 1) !== undefined)
  upgrade.hidden = !gains.length
  renderCosts()
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 6 })
  const dps = new Intl.NumberFormat(language, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const signed = new Intl.NumberFormat(language, { signDisplay: 'exceptZero', maximumFractionDigits: 2 })
  const columns = [!!a, !!b, comparing]
  hint.hidden = !!a || !!b
  errors.textContent = Object.entries(problems).map(([side, message]) => `${side} · ${message}`).join(' ')
  if (comparing && filter.disabled) filter.checked = true
  filter.disabled = !comparing
  filter.parentElement!.hidden = !comparing
  if (!comparing) filter.checked = false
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
      if (row.different) tr.dataset.changed = ''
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
          cell.textContent = format.format(field.value) + (field.percent ? '%' : '')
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
      if (row.change === undefined) {
        delta.textContent = row.different ? (row.a && row.b ? '≠' : ui.noData) : '='
        continue
      }
      delta.textContent = signed.format(row.change) + (row.a?.percent ? ` ${ui.points}` : '')
      if (row.change === 0) continue
      const requirement = group === 'requirements'
      delta.className = (row.change > 0) !== requirement ? 'gain' : 'loss'
      const detail = document.createElement('small')
      const relative = row.relative === undefined ? '' : `${signed.format(row.relative)}%`
      const note = requirement ? (row.change > 0 ? ui.higherRequirement : ui.lowerRequirement) : ''
      detail.textContent = [relative, note].filter(Boolean).join(' · ')
      if (detail.textContent) delta.append(detail)
    }
    bodies.append(body)
  }
  table.replaceChildren(table.tHead!, bodies)
  applyFilter()
}
