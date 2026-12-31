import { readItem, type Item } from '../lib/item'
import { initializeLanguage, translate } from '../i18n/browser'
import { messages, type Language } from '../i18n'
import { bindItemForm } from './item-form'
import { renderComparison } from './comparison-table'

const pin = document.querySelector<HTMLButtonElement>('#pin')!
const pinText = pin.querySelector('span')!
const swap = document.querySelector<HTMLButtonElement>('#swap')!
let language: Language = 'en'
let pinned = false
let updating = false

function refresh () {
  if (updating) return
  const ui = messages[language]
  pin.disabled = !a.current
  pin.setAttribute('aria-pressed', String(pinned))
  pinText.dataset.i18n = pinned ? 'unpin' : 'pin'
  pinText.textContent = pinned ? ui.unpin : ui.pin
  swap.disabled = pinned || !a.current || !b.current
  renderComparison(a.current, b.current, language)
}

function bindSide (tool: 'items' | 'items_b') {
  const name = document.querySelector(`[data-tool="${tool}"] .item-name`)!
  return bindItemForm<Item>({
    tool,
    parse: (data, ui) => readItem(data, ui),
    display (item) {
      name.textContent = item.name || item.className
      refresh()
    },
    reset () {
      name.textContent = ''
      refresh()
    }
  })
}

const a = bindSide('items')
const b = bindSide('items_b')

pin.addEventListener('click', () => {
  pinned = !pinned
  a.pin(pinned)
  refresh()
})

swap.addEventListener('click', () => {
  const left = a.draft
  updating = true
  a.replaceDraft(b.draft)
  b.replaceDraft(left)
  updating = false
  refresh()
})

initializeLanguage(next => {
  language = next
  translate(language)
  a.setLanguage(language)
  b.setLanguage(language)
  refresh()
})

function restore () {
  updating = true
  const reference = a.restore()
  b.restore()
  const locked = !!a.current && !!reference?.pinned
  if (locked !== pinned) a.pin(locked)
  pinned = locked
  updating = false
  refresh()
}

restore()
window.addEventListener('pageshow', event => {
  if (event.persisted) restore()
})
