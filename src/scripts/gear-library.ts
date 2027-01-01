import { encodeGear, decodeGear } from '../lib/gear-file'
import { gearSides, type Gear, type GearSide } from '../lib/gear'
import type { Messages } from '../i18n'

const draftKeys = { A: 'poe2_gear', B: 'poe2_gear_b' }
const libraryKey = 'poe2_saved_sets'
const library = document.querySelector<HTMLDialogElement>('#library')!
const list = document.querySelector('#saved-sets')!
const name = document.querySelector<HTMLInputElement>('#set-name')!
const notice = document.querySelector('#library-notice')!
const file = document.querySelector<HTMLInputElement>('#set-file')!

export function restoreGear (side: GearSide) {
  try {
    const value = localStorage.getItem(draftKeys[side])
    if (value) return decodeGear(value)
  } catch {
    // The editor can still start with an empty set.
  }
}

export function persistGear (side: GearSide, gear: Gear) {
  try {
    localStorage.setItem(draftKeys[side], encodeGear(gear))
    return true
  } catch {
    return false
  }
}

export function bindLibrary (current: () => Gear, selected: () => GearSide, replace: (gear: Gear, side: GearSide) => boolean, translations: () => Messages, onSaved: (title: string) => void) {
  let saved = new Map<string, string>()
  let revision = 0

  function read () {
    try {
      const data: unknown = JSON.parse(localStorage.getItem(libraryKey) ?? '[]')
      if (!Array.isArray(data) || !data.every(pair => Array.isArray(pair) && pair.length === 2 &&
        typeof pair[0] === 'string' && typeof pair[1] === 'string')) throw new Error()
      saved = new Map(data)
      return true
    } catch {
      saved.clear()
      notice.textContent = translations().gearStorage
      return false
    }
  }

  function write (next: Map<string, string>) {
    try {
      localStorage.setItem(libraryKey, JSON.stringify([...next]))
      saved = next
      return true
    } catch {
      notice.textContent = translations().gearStorage
      return false
    }
  }

  function stillSaved (title: string, data: string) {
    if (!read()) return false
    if (saved.get(title) === data) return true
    notice.textContent = translations().gearChanged
    render()
    return false
  }

  function render () {
    const ui = translations()
    list.replaceChildren()
    if (!saved.size && !notice.textContent) notice.textContent = ui.gearNoSaved
    for (const [title, data] of saved) {
      const row = document.createElement('li')
      const label = document.createElement('span')
      label.textContent = title
      row.append(label)
      for (const side of gearSides) {
        const load = document.createElement('button')
        load.className = 'quiet'
        load.dataset.load = side
        load.textContent = `${ui.gearLoad} ${side}`
        load.setAttribute('aria-label', `${load.textContent} · ${title}`)
        load.addEventListener('click', () => {
          if (!stillSaved(title, data)) return
          try {
            const gear = decodeGear(data)
            gear.name = title
            if (replace(gear, side)) library.close()
          } catch {
            notice.textContent = ui.gearInvalid
          }
        })
        row.append(load)
      }
      const remove = document.createElement('button')
      remove.className = 'quiet'
      remove.textContent = ui.gearDelete
      remove.addEventListener('click', () => {
        if (!confirm(ui.gearDeleteConfirm) || !stillSaved(title, data)) return
        const next = new Map(saved)
        next.delete(title)
        if (write(next)) {
          notice.textContent = ''
          render()
        }
      })
      row.append(remove)
      list.append(row)
    }
  }

  document.querySelector('#library-button')!.addEventListener('click', () => {
    revision++
    for (const label of library.querySelectorAll('[data-library-side]')) label.textContent = selected()
    name.value = ''
    notice.textContent = ''
    read()
    render()
    library.showModal()
  })
  document.querySelector('#save-set')!.addEventListener('submit', event => {
    event.preventDefault()
    const title = name.value.trim()
    if (!title) {
      notice.textContent = translations().gearNameRequired
      name.focus()
      return
    }
    if (!read()) return
    if (saved.has(title) && !confirm(`${title} · ${translations().gearSaveConfirm}`)) return
    const next = new Map(saved).set(title, encodeGear({ ...current(), name: title }))
    if (!write(next)) return
    onSaved(title)
    name.value = ''
    notice.textContent = translations().gearSavedNotice
    render()
  })
  document.querySelector('#export-set')!.addEventListener('click', () => {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([encodeGear(current())], { type: 'application/json' }))
    link.download = `poe2-gear-${selected()}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  })
  document.querySelector('#import-set')!.addEventListener('click', () => file.click())
  file.addEventListener('change', async () => {
    const source = file.files?.[0]
    if (!source) return
    const request = ++revision
    file.value = ''
    try {
      if (source.size > 4000000) throw new Error()
      const gear = decodeGear(await source.text())
      if (request === revision && library.open && replace(gear, selected())) library.close()
    } catch {
      if (request === revision && library.open) notice.textContent = translations().gearInvalid
    }
  })
}
