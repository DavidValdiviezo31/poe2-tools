import { accepts, emptyGear, slots, simulateGear, transferKey, weaponSet, type Gear, type Slot, type WeaponSet } from '../lib/gear'
import { readItem, type Item } from '../lib/item'
import { exampleGear } from '../lib/gear-example'
import { messages, type Language } from '../i18n'
import { initializeLanguage, translate } from '../i18n/browser'
import { statLabels } from '../i18n/stats'
import { bindEditor } from './gear-editor'
import { bindLibrary, persistGear, restoreGear } from './gear-library'
import { renderReport } from './gear-report'
import { bindGearTooltip } from './gear-tooltip'

let gear = restoreGear() ?? emptyGear()
let result: ReturnType<typeof simulateGear>
let language: Language = 'en'
const ui = () => messages[language]
const notice = document.querySelector('#gear-notice')!
const example = document.querySelector<HTMLButtonElement>('#example-set')!
const reset = document.querySelector<HTMLButtonElement>('#clear-set')!
const profileError = document.querySelector<HTMLElement>('#profile-error')!
const inputs = document.querySelectorAll<HTMLInputElement>('[data-profile]')
const pairs = document.querySelectorAll<HTMLButtonElement>('[data-set]')
const buttons = document.querySelectorAll<HTMLButtonElement>('[data-slot]')
const hideTooltip = bindGearTooltip(buttons, () => gear, () => language)
const artwork = new WeakMap<HTMLImageElement, Item>()

function showArt (img: HTMLImageElement, item?: Item) {
  if (artwork.get(img) === item) return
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

function refreshReport () {
  reset.hidden = !Object.keys(gear.items).length && !Object.keys(gear.profile).length
  renderReport(gear, result, language, open)
}

function render () {
  result = simulateGear(gear, ui())
  refreshReport()
  hideTooltip()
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
  example.hidden = !!Object.keys(gear.items).length
}

function save () {
  notice.textContent = persistGear(gear) ? '' : ui().gearStorage
}

function syncProfile () {
  for (const input of inputs) {
    const id = input.dataset.profile as keyof Gear['profile']
    input.value = String(gear.profile[id] ?? '')
    input.removeAttribute('aria-invalid')
  }
  profileError.hidden = true
}

function replace (next: Gear) {
  if ((Object.keys(gear.items).length || Object.keys(gear.profile).length) && !confirm(ui().gearConfirm)) return false
  gear = next
  syncProfile()
  save()
  render()
  return true
}

const open = bindEditor(() => gear, (slot, item) => {
  if (item) gear.items[slot] = item
  else delete gear.items[slot]
  save()
  render()
}, ui)
bindLibrary(() => gear, replace, ui)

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
    save()
    render()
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
    save()
    refreshReport()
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
  gear = restoreGear() ?? gear
  syncProfile()
  render()
  receiveItem()
})
