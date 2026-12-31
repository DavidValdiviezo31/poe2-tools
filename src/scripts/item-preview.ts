import type { Item } from '../lib/item'
import { bindIdentity } from './item-identity'
import { messages, type Language } from '../i18n'

function iconFor (item: Item) {
  if (item.isWeapon) return 'weapon'
  const id = item.classId
  if (id === 'currency') return 'currency'
  if (id?.endsWith('Flasks') || id === 'charms') return 'flask'
  if (id?.endsWith('Gems') || ['jewels', 'rings', 'amulets'].includes(id ?? '')) return 'jewel'
  return id ? 'equipment' : 'other'
}

export function bindPreview (tool: string, onReady: () => void) {
  const form = document.querySelector<HTMLFormElement>(`[data-tool="${tool}"]`)!
  const preview = form.querySelector<HTMLElement>('.item-preview')!
  const actions = form.querySelector<HTMLElement>('.preview-actions')!
  const identity = bindIdentity(preview, onReady)
  const input = form.querySelector('textarea')!
  const edit = form.querySelector<HTMLButtonElement>('[data-edit]')!
  let active: Item | undefined

  function toggle (show: boolean) {
    preview.hidden = !show
    actions.hidden = !show
    form.classList.toggle('show-preview', show)
  }

  edit.addEventListener('click', () => {
    toggle(false)
    input.focus()
    input.select()
  })
  return {
    get pending () { return identity.pending },
    show (item: Item, language: Language) {
      const ui = messages[language]
      const icon = iconFor(item)
      for (const fallback of form.querySelectorAll<HTMLElement>('[data-icon]')) {
        fallback.hidden = fallback.dataset.icon !== icon
      }
      const base = identity.show(item, language)
      if (item !== active || input.readOnly) {
        const focused = form.contains(document.activeElement)
        active = item
        toggle(true)
        if (focused && !input.readOnly) edit.focus({ preventScroll: true })
      }
      form.setAttribute('aria-label', `${ui.itemStats} ${tool === 'items' ? 'A' : 'B'}`)
      return base
    },
    reset () {
      active = undefined
      toggle(false)
      identity.clear()
    }
  }
}
