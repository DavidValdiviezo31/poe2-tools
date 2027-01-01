import { accepts, maxItemLength, type Slot, type Gear, type GearSide } from '../lib/gear'
import { readItem, type Item } from '../lib/item'
import type { Messages } from '../i18n'

const dialog = document.querySelector<HTMLDialogElement>('#slot-editor')!
const heading = document.querySelector('#slot-heading')!
const select = document.querySelector<HTMLSelectElement>('#slot-choice')!
const choice = document.querySelector<HTMLElement>('#choose-slot')!
const current = document.querySelector('#slot-current')!
const input = document.querySelector<HTMLTextAreaElement>('#slot-text')!
const error = document.querySelector('#slot-error')!
const paste = document.querySelector<HTMLButtonElement>('#slot-paste')!
const remove = document.querySelector<HTMLButtonElement>('#unequip')!
const label = document.querySelector<HTMLElement>('#equip-label')!

export function bindEditor (gear: () => Gear, update: (slot: Slot, item?: Item) => void, translations: () => Messages, selected: () => GearSide) {
  let slot: Slot
  let revision = 0
  let transfer = false

  function refresh () {
    const ui = translations()
    const existing = gear().items[slot]
    heading.textContent = `${ui.gearSet} ${selected()} · ${transfer ? ui.gearEquip : ui.gearSlots[slot]}`
    current.textContent = existing ? existing.name || existing.className : ''
    remove.hidden = !existing || transfer
    label.dataset.i18n = existing ? 'gearReplace' : 'gearEquip'
    label.textContent = existing ? ui.gearReplace : ui.gearEquip
    error.textContent = ''
  }

  function open (target: Slot, data?: string, options?: Slot[]) {
    revision++
    transfer = !!options
    slot = target
    choice.hidden = !transfer
    select.replaceChildren()
    if (options) {
      for (const key of options) {
        const current = gear().items[key]
        const caption = translations().gearSlots[key]
        select.add(new Option(current ? `${caption} · ${current.name || current.className}` : caption, key))
      }
      select.value = target
    }
    input.value = data ?? gear().items[slot]?.data ?? ''
    refresh()
    dialog.showModal()
    if (transfer) select.focus()
    else {
      input.focus()
      if (!data) input.select()
    }
  }

  select.addEventListener('change', () => {
    slot = select.value as Slot
    refresh()
  })
  dialog.addEventListener('close', () => { revision++ })
  input.addEventListener('input', () => {
    revision++
    error.textContent = ''
  })
  paste.addEventListener('click', async () => {
    const requested = revision
    paste.disabled = true
    try {
      const data = await navigator.clipboard.readText()
      if (revision !== requested || !dialog.open) return
      if (!data.trim()) error.textContent = translations().clipboardEmpty
      else {
        input.value = data
        error.textContent = ''
        input.focus()
      }
    } catch {
      if (revision === requested && dialog.open) error.textContent = translations().clipboardDenied
    } finally {
      paste.disabled = false
    }
  })
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.isComposing) {
      event.preventDefault()
      input.form!.requestSubmit()
    }
  })
  input.form!.addEventListener('submit', event => {
    event.preventDefault()
    const ui = translations()
    try {
      if (input.value.length > maxItemLength) {
        error.textContent = ui.invalidItem
        return
      }
      const item = readItem(input.value, ui)
      if (!accepts(slot, item)) {
        error.textContent = ui.gearWrongSlot
        return
      }
      if (item.data !== gear().items[slot]?.data) update(slot, item)
      dialog.close()
    } catch (reason) {
      error.textContent = reason instanceof Error ? reason.message : ui.invalidItem
    }
  })
  remove.addEventListener('click', () => {
    update(slot)
    dialog.close()
  })
  return open
}
