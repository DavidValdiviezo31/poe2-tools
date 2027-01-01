import { messages, type Language, type Messages } from '../i18n'
import { weaponDps, type Gear, type Slot } from '../lib/gear'
import type { Item } from '../lib/item'
import { statAccent } from './stat-accent'

const tooltip = document.querySelector<HTMLElement>('#gear-tooltip')!

function renderItem (item: Item, language: Language) {
  const ui = messages[language]
  const rarity = ui.rarities[item.rarityId as keyof Messages['rarities']] ?? item.rarity
  const header = document.createElement('header')
  const name = document.createElement('strong')
  name.textContent = item.name || ui.unnamed
  header.append([rarity, item.className].filter(Boolean).join(' · '), name)
  if (item.base && item.base !== item.name) header.append(item.base)

  const dps = weaponDps(item, ui)?.dps
  if (dps !== undefined) {
    const value = document.createElement('p')
    value.className = 'tooltip-dps'
    value.textContent = `${ui.totalDps} ${dps.toLocaleString(language, { maximumFractionDigits: 2 })}`
    header.append(value)
  }

  tooltip.dataset.rarity = item.rarityId ?? ''
  tooltip.replaceChildren(header)
  for (const fields of [item.properties, item.requirements, item.modifiers, item.other]) {
    if (!fields.length) continue
    const section = document.createElement('section')
    for (const field of fields) {
      const line = document.createElement('p')
      line.textContent = field.raw
      line.style.color = statAccent(field.id) ?? ''
      section.append(line)
    }
    tooltip.append(section)
  }
}

function position (button: HTMLButtonElement) {
  const slot = button.getBoundingClientRect()
  const { width, height } = tooltip.getBoundingClientRect()
  const margin = 12
  const right = document.documentElement.clientWidth - margin
  const bottom = window.innerHeight - margin
  const center = (slot.left + slot.right - width) / 2
  let left = slot.right + margin
  let top = (slot.top + slot.bottom - height) / 2
  if (left + width > right) {
    left = slot.left - width - margin
    if (left < margin) {
      left = center
      top = bottom - slot.bottom >= slot.top ? slot.bottom + margin : slot.top - height - margin
    }
  }
  tooltip.style.left = `${Math.max(margin, Math.min(left, right - width))}px`
  tooltip.style.top = `${Math.max(margin, Math.min(top, bottom - height))}px`
}

export function bindGearTooltip (buttons: NodeListOf<HTMLButtonElement>, getGear: () => Gear, getLanguage: () => Language) {
  let current: HTMLButtonElement | undefined
  let timer: number | undefined

  function hide () {
    clearTimeout(timer)
    current?.removeAttribute('aria-describedby')
    current = undefined
    tooltip.hidePopover()
  }

  function show (button: HTMLButtonElement) {
    clearTimeout(timer)
    if (current === button) return
    hide()
    const item = getGear().items[button.dataset.slot as Slot]
    if (!item) return
    current = button
    renderItem(item, getLanguage())
    tooltip.showPopover()
    tooltip.scrollTop = 0
    position(button)
    button.setAttribute('aria-describedby', tooltip.id)
  }

  function leave () {
    if (!current?.matches(':focus-visible')) timer = window.setTimeout(hide, 160)
  }

  for (const button of buttons) {
    button.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') show(button)
    })
    button.addEventListener('pointerleave', leave)
    button.addEventListener('focus', () => {
      if (button.matches(':focus-visible')) show(button)
    })
    button.addEventListener('blur', hide)
    button.addEventListener('click', hide)
  }
  tooltip.addEventListener('pointerenter', () => clearTimeout(timer))
  tooltip.addEventListener('pointerleave', leave)
  window.addEventListener('scroll', () => {
    if (current?.matches(':hover, :focus-visible')) position(current)
    else hide()
  })
  window.addEventListener('resize', hide)
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') hide()
  })
  return hide
}
