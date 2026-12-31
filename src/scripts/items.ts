import { readItem, type Item } from '../lib/item'
import { initializeLanguage, translate } from '../i18n/browser'
import { messages, type Language } from '../i18n'
import { bindItemForm } from './item-form'
import { renderComparison } from './comparison-table'
import { bindPreview } from './item-preview'
import type { findBase } from '../lib/item-bases'

const pin = document.querySelector<HTMLButtonElement>('#pin')!
const pinText = pin.querySelector('span')!
const swap = document.querySelector<HTMLButtonElement>('#swap')!
const example = document.querySelector<HTMLButtonElement>('#compare-example')!
const previews = [bindPreview('items'), bindPreview('items_b')]
let lookup: typeof findBase | undefined
let loading = false
let language: Language = 'en'
let pinned = false
let updating = false

function updateExample () {
  example.hidden = !!(a.draft.data || b.draft.data)
}

function refresh () {
  if (updating) return
  const ui = messages[language]
  pin.disabled = !a.current
  pin.setAttribute('aria-pressed', String(pinned))
  pinText.dataset.i18n = pinned ? 'unpin' : 'pin'
  pinText.textContent = pinned ? ui.unpin : ui.pin
  swap.disabled = pinned || !a.current || !b.current
  updateExample()
  pin.hidden = swap.hidden = !a.current && !b.current
  if (!lookup && !loading && (a.current?.classId || b.current?.classId)) {
    loading = true
    import('../lib/item-bases').then(module => {
      lookup = module.findBase
      refresh()
    }).catch(() => {
      // The comparator still works with category icons if the catalog fails to load.
    })
  }
  const items = [a.current, b.current].map((item, index) => {
    if (!item) return undefined
    const base = lookup?.(item)
    previews[index].show(item, language, base)
    return base ? { ...item, base: item.base || base[language], baseId: base.id } : item
  })
  renderComparison(items[0], items[1], language)
}

function bindSide (tool: 'items' | 'items_b') {
  const preview = previews[tool === 'items' ? 0 : 1]
  return bindItemForm<Item>({
    tool,
    onInput: updateExample,
    parse: (data, ui) => readItem(data, ui),
    display: refresh,
    reset () {
      preview.reset()
      refresh()
    }
  })
}

const a = bindSide('items')
const b = bindSide('items_b')

example.addEventListener('click', () => {
  if (a.draft.data || b.draft.data) return
  updating = true
  a.replaceDraft({ data: messages[language].itemSample, inspected: true })
  b.replaceDraft({ data: messages[language].candidateSample, inspected: true })
  updating = false
  refresh()
})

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
