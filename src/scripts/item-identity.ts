import type { Item } from '../lib/item'
import type { findBase } from '../lib/item-bases'
import { statLabels } from '../i18n/stats'
import { messages, type Language } from '../i18n'

type Identity = Pick<Item, 'name' | 'classId' | 'className' | 'base' | 'magic' | 'rarity' | 'rarityId' | 'properties'>
type Base = ReturnType<typeof findBase>

export function setLoading (panel: HTMLElement, loading: boolean) {
  panel.setAttribute('aria-busy', String(loading))
  panel.querySelector<HTMLElement>('.skeleton')!.hidden = !loading
}

export function bindIdentity (panel: HTMLElement, onReady: () => void) {
  const identity = panel.querySelector<HTMLElement>('.item-identity')!
  const art = identity.querySelector('img')!
  const badge = identity.querySelector<HTMLElement>('.rarity-badge')!
  let current: Identity | undefined
  let base: Base
  let pending = false
  let timer: number | undefined
  let revision = 0

  function clear () {
    revision++
    clearTimeout(timer)
    current = undefined
    base = undefined
    pending = false
    art.hidden = true
    art.removeAttribute('src')
    panel.classList.remove('revealed')
    setLoading(panel, false)
  }

  function load (item: Identity) {
    clear()
    current = item
    if (!item.classId || (!item.base && !item.magic)) return
    pending = true
    setLoading(panel, true)
    const request = revision
    function finish (loaded: boolean) {
      if (request !== revision || !pending) return
      clearTimeout(timer)
      pending = false
      art.hidden = !loaded
      if (!loaded) art.removeAttribute('src')
      setLoading(panel, false)
      onReady()
    }
    timer = window.setTimeout(() => finish(false), 4000)
    import('../lib/item-bases').then(({ findBase }) => {
      if (request !== revision || !pending) return
      base = findBase(item)
      if (!base) return finish(false)
      art.src = base.image
      return art.decode().then(() => finish(true))
    }).catch(() => finish(false))
  }

  function show (item: Identity, language: Language) {
    if (item !== current) load(item)
    const ui = messages[language]
    const labels = statLabels[language]
    const rarity = item.rarityId
    identity.dataset.rarity = rarity ?? 'unknown'
    badge.textContent = rarity && Object.hasOwn(ui.rarities, rarity)
      ? ui.rarities[rarity as keyof typeof ui.rarities]
      : item.rarity
    badge.hidden = !badge.textContent
    identity.querySelector('.item-class')!.textContent = item.className
    identity.querySelector('.item-name')!.textContent = item.name || ui.unnamed
    const baseName = item.base || base?.[language]
    identity.querySelector('.item-base')!.textContent = baseName && baseName !== item.name ? baseName : ''
    const level = item.properties.find(field => field.id === 'itemLevel')?.value
    const quality = item.properties.find(field => field.id === 'quality')?.value
    const details = []
    if (level !== undefined) details.push(`${labels.itemLevel} ${level}`)
    if (quality !== undefined) details.push(`${labels.quality} ${quality > 0 ? '+' : ''}${quality}%`)
    identity.querySelector('.item-level')!.textContent = details.join(' · ')
    if (!pending) panel.classList.add('revealed')
    return base
  }

  return { show, clear, get pending () { return pending } }
}
