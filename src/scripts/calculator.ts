import { calculate, type Calculation } from '../lib/dps'
import { messages } from '../i18n'
import { addCalculation, decodeHistory, encodeHistory, historyKey, historyLimit } from '../lib/history'
import { bindItemForm, readDraft, saveDraft } from './item-form'
import { initializeLanguage, translate } from '../i18n/browser'

let ui = messages.en
let storageError: 'temporary' | 'storageError' | undefined

let format: Intl.NumberFormat
let rangeFormat: Intl.NumberFormat
const empty = document.querySelector<HTMLElement>('#empty-result')!
const breakdown = document.querySelector<HTMLElement>('#breakdown')!
const damage = document.querySelector('#damage')!
const resultName = document.querySelector('#weapon-name')!
const resultType = document.querySelector('#weapon-type')!
const art = document.querySelector<HTMLImageElement>('#weapon-art')!
const speed = document.querySelector('#speed')!
const total = document.querySelector('#total')!
const elemental = document.querySelector('#elemental')!
const entries = document.querySelector('#entries')!
const count = document.querySelector('#history-count')!
const emptyHistory = document.querySelector<HTMLElement>('#empty-history')!
const clear = document.querySelector<HTMLButtonElement>('#clear-history')!
const confirmClear = document.querySelector<HTMLDialogElement>('#confirm-clear')!
const confirmTransfer = document.querySelector<HTMLDialogElement>('#confirm-transfer')!
const sendItem = document.querySelector<HTMLButtonElement>('#send-item')!
const transferError = document.querySelector('#transfer-error')!
const notice = document.querySelector('#storage-notice')!
const duplicateNotice = document.querySelector('#duplicate-notice')!
const resultStatus = document.querySelector('#result-status')!
const undoRow = document.querySelector<HTMLElement>('#undo-row')!
const undo = document.querySelector<HTMLButtonElement>('#undo')!
const damageTemplate = document.querySelector<HTMLTemplateElement>('#damage-row')!
const entryTemplate = document.querySelector<HTMLTemplateElement>('#history-row')!

function weaponName (result: Calculation) {
  return result.name || ui.unnamed
}

function setText (element: Element, text: string) {
  if (element.textContent !== text) element.textContent = text
}

function formatResult (result: Calculation) {
  setText(resultName, weaponName(result))
  setText(resultType, result.magic ? ui.magic : result.type)
  speed.textContent = result.assumedSpeed
    ? ui.estimatedSpeed
    : `${format.format(result.aps)} ${ui.attacks}`
  total.textContent = format.format(result.total)
  elemental.textContent = format.format(result.elemental)
  result.damage.forEach((part, index) => {
    const [label, range, value] = damage.children[index].querySelectorAll('span')
    label.textContent = ui.damage[part.type]
    range.textContent = `${rangeFormat.format(part.min)}–${rangeFormat.format(part.max)}`
    value.textContent = format.format(part.dps)
  })
  resultStatus.textContent = `${weaponName(result)}, ${total.textContent} ${ui.totalDps}. ${duplicateNotice.textContent}`
}

function showResult (result: Calculation) {
  empty.hidden = true
  breakdown.hidden = false
  if (result.classId) {
    import('../lib/item-bases').then(({ findBase }) => {
      if (form.current !== result) return
      const base = findBase(result)
      if (base) art.src = base.image
    }).catch(() => { art.hidden = true })
  }
  const rows = document.createDocumentFragment()
  for (const part of result.damage) {
    const row = damageTemplate.content.cloneNode(true) as DocumentFragment
    const bar = row.querySelector<HTMLElement>('.bar')!
    row.querySelector<HTMLElement>('.damage-label')!.style.color = `var(--${part.type})`
    bar.style.width = `${result.total ? part.dps / result.total * 100 : 0}%`
    bar.style.backgroundColor = `var(--${part.type})`
    rows.append(row)
  }
  damage.replaceChildren(rows)
  formatResult(result)
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    breakdown.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }],
      { duration: 300, easing: 'ease-out' })
  }
}

art.addEventListener('load', () => { art.hidden = false })
art.addEventListener('error', () => { art.hidden = true })

function resetResult () {
  art.hidden = true
  art.removeAttribute('src')
  transferError.textContent = ''
  duplicateNotice.textContent = ''
  resultStatus.textContent = ''
  empty.hidden = false
  breakdown.hidden = true
  speed.textContent = ''
}

function createEntry (result: Calculation) {
  const row = entryTemplate.content.firstElementChild!.cloneNode(true) as HTMLElement
  const button = row.querySelector<HTMLButtonElement>('.entry')!
  const remove = row.querySelector<HTMLButtonElement>('.remove-entry')!
  button.addEventListener('click', () => form.load(result.data, result))
  remove.addEventListener('click', () => {
    const index = history.indexOf(result)
    const previous = history.slice()
    history.splice(index, 1)
    saveHistory()
    undoRow.hidden = false
    undo.focus()
    undo.onclick = () => {
      history = previous
      saveHistory()
      entries.querySelectorAll<HTMLButtonElement>('.remove-entry')[index].focus()
    }
  })

  function update () {
    const [name, type] = button.querySelectorAll('span span')
    setText(name, weaponName(result))
    setText(type, result.magic ? ui.magic : result.type)
    const parts = [`${ui.damage.physical} ${format.format(result.physical)}`, `${ui.damage.elemental} ${format.format(result.elemental)}`]
    const chaos = result.damage.find(part => part.type === 'chaos')
    if (chaos) parts.push(`${ui.damage.chaos} ${format.format(chaos.dps)}`)
    button.querySelector('.summary')!.textContent = parts.join(' · ')
    button.querySelector('.total')!.textContent = `${format.format(result.total)} DPS`
    remove.title = ui.remove
    remove.setAttribute('aria-label', `${ui.remove} · ${weaponName(result)}`)
  }
  update()
  return { row, update }
}

let history: Calculation[] = []
let storedHistory: string | null | undefined
const historyRows = new Map<Calculation, ReturnType<typeof createEntry>>()

function renderHistory () {
  notice.textContent = storageError ? ui[storageError] : ''
  clear.disabled = !history.length
  count.textContent = history.length ? `${history.length}/${historyLimit}` : ''
  emptyHistory.hidden = !!history.length
  for (const [result, entry] of historyRows) {
    if (history.includes(result)) continue
    entry.row.remove()
    historyRows.delete(result)
  }
  history.forEach((result, index) => {
    if (historyRows.has(result)) return
    const entry = createEntry(result)
    historyRows.set(result, entry)
    entries.insertBefore(entry.row, entries.children[index] ?? null)
  })
}

function loadHistory () {
  undoRow.hidden = true
  undo.onclick = null
  try {
    const saved = localStorage.getItem(historyKey)
    if (saved === storedHistory && !storageError) return
    history = decodeHistory(saved)
    storedHistory = saved
    storageError = undefined
  } catch {
    storageError = 'temporary'
  }
  renderHistory()
}

function saveHistory () {
  undoRow.hidden = true
  undo.onclick = null
  try {
    const saved = history.length ? encodeHistory(history) : null
    if (saved) {
      localStorage.setItem(historyKey, saved)
    } else {
      localStorage.removeItem(historyKey)
    }
    storedHistory = saved
    storageError = undefined
  } catch {
    storageError = 'storageError'
  }
  renderHistory()
}

function recordCalculation (result: Calculation) {
  const next = addCalculation(history, result)
  if (next.duplicate) {
    duplicateNotice.textContent = ui.duplicate
  } else {
    history = next.history
    saveHistory()
  }
  return next.result
}

function transferItem () {
  if (!form.current) return
  const previous = readDraft('items')
  const pinned = previous?.data === form.current.data && previous.pinned
  if (!saveDraft('items', { data: form.current.data, inspected: true, pinned })) {
    transferError.textContent = ui.transferError
    return
  }
  window.location.assign(sendItem.dataset.destination!)
}

sendItem.addEventListener('click', () => {
  const previous = readDraft('items')?.data
  if (previous?.trim() && previous !== form.current?.data) {
    confirmTransfer.returnValue = ''
    confirmTransfer.showModal()
  } else {
    transferItem()
  }
})
confirmTransfer.addEventListener('close', () => {
  if (confirmTransfer.returnValue === 'replace') transferItem()
})

clear.addEventListener('click', () => {
  confirmClear.returnValue = ''
  confirmClear.showModal()
})
confirmClear.addEventListener('close', () => {
  if (confirmClear.returnValue !== 'clear') return
  history = []
  saveHistory()
})
window.addEventListener('storage', event => {
  if (event.key === historyKey || event.key === null) loadHistory()
})
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    form.restore()
    loadHistory()
  }
})
const form = bindItemForm<Calculation>({
  tool: 'dps',
  parse (data, language, draft) {
    const result = calculate(data, draft?.assumedSpeed, language)
    if (!draft) return recordCalculation(result)
    if (typeof draft.name === 'string') result.name = draft.name
    return result
  },
  display: showResult,
  draftDetails: ({ name, assumedSpeed }) => ({ name, assumedSpeed }),
  reset: resetResult,
  languageChanged (language, translations, current) {
    ui = translations
    format = new Intl.NumberFormat(language, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    rangeFormat = new Intl.NumberFormat(language, { maximumFractionDigits: 6 })
    if (duplicateNotice.textContent) duplicateNotice.textContent = ui.duplicate
    if (transferError.textContent) transferError.textContent = ui.transferError
    if (storageError) notice.textContent = ui[storageError]
    for (const entry of historyRows.values()) entry.update()
    if (current) formatResult(current)
  }
})
initializeLanguage(language => {
  translate(language)
  form.setLanguage(language)
})
form.restore()
loadHistory()
