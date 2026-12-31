import type { Item } from '../lib/item'
import type { findBase } from '../lib/item-bases'
import { statLabels } from '../i18n/stats'
import { messages, type Language } from '../i18n'

type Base = ReturnType<typeof findBase>

function iconFor (item: Item) {
  if (item.isWeapon) return 'weapon'
  const id = item.classId
  if (id === 'currency') return 'currency'
  if (id?.endsWith('Flasks') || id === 'charms') return 'flask'
  if (id?.endsWith('Gems') || ['jewels', 'rings', 'amulets'].includes(id ?? '')) return 'jewel'
  return id ? 'equipment' : 'other'
}

export function bindPreview (tool: string) {
  const form = document.querySelector<HTMLFormElement>(`[data-tool="${tool}"]`)!
  const preview = form.querySelector<HTMLElement>('.item-preview')!
  const actions = form.querySelector<HTMLElement>('.preview-actions')!
  const name = form.querySelector('.item-name')!
  const type = form.querySelector('.item-type')!
  const baseLine = form.querySelector('.item-base')!
  const level = form.querySelector('.item-level')!
  const art = form.querySelector('img')!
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
  art.addEventListener('load', () => { art.hidden = false })
  art.addEventListener('error', () => { art.hidden = true })

  return {
    show (item: Item, language: Language, base?: Base) {
      const ui = messages[language]
      const icon = iconFor(item)
      for (const fallback of form.querySelectorAll<HTMLElement>('[data-icon]')) {
        fallback.hidden = fallback.dataset.icon !== icon
      }
      preview.dataset.rarity = item.rarityId ?? 'normal'
      name.textContent = item.name || item.className
      type.textContent = [item.rarity, item.className].filter(Boolean).join(' · ')
      const baseName = item.base || base?.[language]
      baseLine.textContent = baseName && baseName !== item.name ? baseName : ''
      const itemLevel = item.properties.find(field => field.id === 'itemLevel')?.value
      level.textContent = itemLevel === undefined ? '' : `${statLabels[language].itemLevel} ${itemLevel}`
      if (base?.image !== art.getAttribute('src')) {
        art.hidden = true
        if (base) art.src = base.image
        else art.removeAttribute('src')
      }
      if (item !== active || input.readOnly) {
        const focused = form.contains(document.activeElement)
        active = item
        toggle(true)
        if (focused && !input.readOnly) edit.focus({ preventScroll: true })
      }
      form.setAttribute('aria-label', `${ui.itemStats} ${tool === 'items' ? 'A' : 'B'}`)
    },
    reset () {
      active = undefined
      toggle(false)
      art.hidden = true
      art.removeAttribute('src')
    }
  }
}
