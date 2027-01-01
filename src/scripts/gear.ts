import { accepts, emptyGear, gearSides, hasContent, hasItems, slots, simulateGear, transferKey, weaponSet, type Gear, type GearSide, type Slot, type WeaponSet } from '../lib/gear'
import { readItem, type Item } from '../lib/item'
import { exampleGear } from '../lib/gear-example'
import { messages, type Language } from '../i18n'
import { initializeLanguage, translate } from '../i18n/browser'
import { statLabels } from '../i18n/stats'
import { bindEditor } from './gear-editor'
import { bindLibrary, persistGear, restoreGear } from './gear-library'
import { renderReport } from './gear-report'
import { bindGearTooltip } from './gear-tooltip'
import { renderGearComparison } from './gear-comparison'

const sets = { A: restoreGear('A') ?? emptyGear(), B: restoreGear('B') ?? emptyGear() }
const sideKey = 'poe2_gear_side'
let side: GearSide = 'A'
try {
  if (sessionStorage.getItem(sideKey) === 'B') side = 'B'
} catch {
  // The default editor is available without session storage.
}
let gear = sets[side]
let results: Record<GearSide, ReturnType<typeof simulateGear>>
let language: Language = 'en'
const ui = () => messages[language]
const notice = document.querySelector('#gear-notice')!
const example = document.querySelector<HTMLButtonElement>('#example-set')!
const reset = document.querySelector<HTMLButtonElement>('#clear-set')!
const profileError = document.querySelector<HTMLElement>('#profile-error')!
const inputs = document.querySelectorAll<HTMLInputElement>('[data-profile]')
const pairs = document.querySelectorAll<HTMLButtonElement>('[data-set]')
const buttons = document.querySelectorAll<HTMLButtonElement>('[data-slot]')
const sideButtons = document.querySelectorAll<HTMLButtonElement>('[data-gear-side]')
const copy = document.querySelector<HTMLButtonElement>('#copy-gear')!
const hideTooltip = bindGearTooltip(buttons, () => gear, () => language)
const artwork = new WeakMap<HTMLImageElement, Item>()

function showArt (img: HTMLImageElement, item?: Item) {
  if (artwork.get(img) === item) return
  if (item && artwork.get(img)?.data === item.data && !img.hidden) {
    artwork.set(img, item)
    return
  }
  img.hidden = true
  img.removeAttribute('src')
  if (!item) {
    artwork.delete(img)
    return
  }
  artwork.set(img, item)
  import('../lib/item-bases').then(async ({ findBase }) => {
    const base = findBase(item)
    if (!base || artwork.get(img) !== item) return
    img.src = base.image
    await img.decode()
    if (artwork.get(img) === item) img.hidden = false
  }).catch(() => {
    // The slot icon remains available when its artwork is missing.
  })
}

function refreshReport (compare = true) {
  reset.hidden = !hasContent(gear)
  renderReport(gear, results[side], language, open)
  if (compare) renderGearComparison(sets, language, results)
}

function render (compare = true) {
  const result = results[side]
  refreshReport(compare)
  hideTooltip()
  copy.disabled = !hasItems(sets.A)
  for (const button of sideButtons) {
    const key = button.dataset.gearSide as GearSide
    const current = sets[key]
    button.setAttribute('aria-pressed', String(key === side))
    const label = current.name || (hasItems(current) ? `${Object.keys(current.items).length} / ${slots.length}` : ui().gearEmptySlot)
    button.querySelector('.gear-side-name')!.textContent = label
  }
  for (const id of ['editing-side', 'clear-side', 'back-side']) document.getElementById(id)!.textContent = side
  for (const button of pairs) {
    const pressed = String(Number(button.dataset.set) === gear.active)
    if (button.getAttribute('aria-pressed') !== pressed) button.setAttribute('aria-pressed', pressed)
  }
  for (const button of buttons) {
    const slot = button.dataset.slot as Slot
    const item = gear.items[slot]
    const pair = weaponSet(slot)
    const conflict = result.conflicts[slot]
    const caption = ui().gearSlots[slot]
    const inactive = !!pair && pair !== gear.active
    const unavailable = slot.startsWith('charm') && Number(slot.at(-1)) > result.capacity
    button.toggleAttribute('data-filled', !!item)
    button.toggleAttribute('data-inactive', inactive)
    button.toggleAttribute('data-unavailable', unavailable)
    button.toggleAttribute('data-conflict', !!conflict)
    const rarity = item?.rarityId ?? ''
    if (button.dataset.rarity !== rarity) button.dataset.rarity = rarity
    button.querySelector('.slot-alert')!.toggleAttribute('hidden', !conflict)
    const captionNode = button.querySelector('.slot-caption')!
    if (captionNode.textContent !== caption) captionNode.textContent = caption
    const label = [caption, item?.name || item?.className, inactive && ui().gearInactive, conflict && ui().gearConflict].filter(Boolean).join(' · ')
    const title = item ? '' : label
    if (button.title !== title) button.title = title
    if (button.getAttribute('aria-label') !== label) button.setAttribute('aria-label', label)
    showArt(button.querySelector('img')!, item)
  }
  example.hidden = hasItems(gear)
}

function save () {
  notice.textContent = persistGear(side, gear) ? '' : ui().gearStorage
}

function syncProfile () {
  for (const input of inputs) {
    const id = input.dataset.profile as keyof Gear['profile']
    input.value = String(gear.profile[id] ?? '')
    input.removeAttribute('aria-invalid')
  }
  profileError.hidden = true
}

function selectSide (target: GearSide, compare = false) {
  side = target
  try {
    sessionStorage.setItem(sideKey, side)
  } catch {
    // Keep the selection in memory for this visit.
  }
  gear = sets[side]
  syncProfile()
  render(compare)
}

function replace (next: Gear, target: GearSide = side, prompt = ui().gearConfirm) {
  if (hasContent(sets[target]) && !confirm(`${ui().gearSet} ${target} · ${prompt}`)) return false
  sets[target] = next
  results[target] = simulateGear(next, ui())
  selectSide(target, true)
  save()
  return true
}

function updateDraft () {
  delete gear.name
  save()
  render()
}

const open = bindEditor(() => gear, (slot, item) => {
  if (item) gear.items[slot] = item
  else delete gear.items[slot]
  results[side] = simulateGear(gear, ui())
  updateDraft()
}, ui, () => side)
bindLibrary(() => gear, () => side, replace, ui, title => {
  gear.name = title
  save()
  render()
})

for (const button of sideButtons) {
  button.addEventListener('click', () => {
    const target = button.dataset.gearSide as GearSide
    if (side !== target) selectSide(target)
  })
}
copy.addEventListener('click', () => {
  if (!hasItems(sets.A)) return
  const next = structuredClone(sets.A)
  delete next.name
  replace(next, 'B', ui().gearCopyConfirm)
})
document.querySelector('#compare-gear')!.addEventListener('click', () => {
  const target = document.querySelector<HTMLElement>('#gear-comparison')!
  target.focus({ preventScroll: true })
  target.scrollIntoView({ block: 'start' })
})
document.querySelector('#back-to-gear')!.addEventListener('click', () => {
  const target = document.querySelector<HTMLButtonElement>(`[data-gear-side="${side}"]`)!
  target.focus({ preventScroll: true })
  target.scrollIntoView({ block: 'start' })
})

document.querySelector('#gear-differences')!.addEventListener('click', event => {
  const button = (event.target as Element).closest<HTMLButtonElement>('[data-edit-side]')
  if (!button) return
  const target = button.dataset.editSide as GearSide
  const previous = side
  if (target !== side) selectSide(target)
  const slot = button.dataset.editSlot as Slot
  const original = gear.items[slot]
  const dialog = document.querySelector<HTMLDialogElement>('#slot-editor')!
  const top = button.getBoundingClientRect().top
  dialog.addEventListener('close', () => {
    if (previous !== target && gear.items[slot] === original) selectSide(previous)
    const edited = document.querySelector<HTMLElement>(`[data-edit-side="${target}"][data-edit-slot="${slot}"]`)
    if (edited?.offsetParent) {
      edited.focus({ preventScroll: true })
      const { top: next, height } = edited.getBoundingClientRect()
      const header = document.querySelector<HTMLElement>('.gear-headings')!
      const visibleTop = Math.max(header.offsetHeight + 12, Math.min(top, window.innerHeight - height - 12))
      window.scrollBy({ top: next - visibleTop, behavior: 'instant' })
    } else {
      const fallback = hasItems(sets.A) && hasItems(sets.B) ? '#gear-changes' : '#gear-comparison'
      document.querySelector<HTMLElement>(fallback)!.focus()
    }
  }, { once: true })
  open(slot)
})

for (const button of buttons) {
  const slot = button.dataset.slot as Slot
  button.addEventListener('click', () => open(slot))
  button.addEventListener('paste', event => {
    const data = event.clipboardData?.getData('text/plain')
    if (!data?.trim()) return
    event.preventDefault()
    open(slot, data)
  })
}
for (const button of pairs) {
  button.addEventListener('click', () => {
    const next = Number(button.dataset.set) as WeaponSet
    if (next === gear.active) return
    gear.active = next
    results[side] = simulateGear(gear, ui())
    updateDraft()
  })
}
for (const input of inputs) {
  const id = input.dataset.profile as keyof Gear['profile']
  input.addEventListener('input', () => {
    profileError.hidden = Array.from(inputs).every(field => field.validity.valid)
    const valid = input.validity.valid
    if (valid) input.removeAttribute('aria-invalid')
    else input.setAttribute('aria-invalid', 'true')
    const next = valid && input.value ? input.valueAsNumber : undefined
    if (next === gear.profile[id]) return
    if (next !== undefined) gear.profile[id] = next
    else delete gear.profile[id]
    if (gear.name) updateDraft()
    else {
      save()
      refreshReport()
    }
  })
}
for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => button.closest('dialog')!.close())
}
example.addEventListener('click', () => replace(exampleGear()))
reset.addEventListener('click', () => replace(emptyGear()))

initializeLanguage(next => {
  language = next
  translate(language)
  for (const label of document.querySelectorAll<HTMLElement>('[data-stat-label]')) {
    label.textContent = statLabels[language][label.dataset.statLabel!]
  }
  results = { A: simulateGear(sets.A, ui()), B: simulateGear(sets.B, ui()) }
  render()
})
syncProfile()

function receiveItem () {
  let data: string | null
  try {
    data = sessionStorage.getItem(transferKey)
    if (!data) return
    sessionStorage.removeItem(transferKey)
  } catch {
    notice.textContent = ui().gearStorage
    return
  }
  try {
    const item = readItem(data, ui())
    const options = slots.filter(slot => accepts(slot, item))
    const preferred = options.filter(slot => !weaponSet(slot) || weaponSet(slot) === gear.active)
    const slot = preferred.find(key => !gear.items[key]) ?? preferred[0] ?? options[0]
    if (slot) open(slot, item.data, options)
    else notice.textContent = ui().gearUnsupported
  } catch {
    notice.textContent = ui().invalidItem
  }
}

receiveItem()
window.addEventListener('pageshow', event => {
  if (!event.persisted) return
  for (const key of gearSides) {
    sets[key] = restoreGear(key) ?? sets[key]
    results[key] = simulateGear(sets[key], ui())
  }
  selectSide(side, true)
  receiveItem()
})
