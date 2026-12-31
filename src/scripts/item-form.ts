import { messages, type Language, type Messages } from '../i18n'
import type { Tool } from '../lib/routes'

type DraftKey = Tool | 'items_b'
type Draft = { data: string; inspected: boolean; name?: string; assumedSpeed?: boolean; pinned?: boolean }

export function saveDraft (tool: DraftKey, draft: Draft) {
  try {
    sessionStorage.setItem(`poe2_draft_${tool}`, JSON.stringify(draft))
    return true
  } catch {
    return false
  }
}

export function readDraft (tool: DraftKey): Draft | undefined {
  try {
    const draft = JSON.parse(sessionStorage.getItem(`poe2_draft_${tool}`) ?? 'null')
    if (typeof draft?.data !== 'string') return
    return {
      data: draft.data,
      inspected: draft.inspected === true,
      name: typeof draft.name === 'string' ? draft.name : undefined,
      assumedSpeed: draft.assumedSpeed === true,
      pinned: draft.pinned === true
    }
  } catch {
    // The form can still be used without session storage.
  }
}

interface FormOptions<T extends { data: string }> {
  tool: DraftKey
  parse: (data: string, ui: Messages, draft?: Draft) => T
  display: (result: T) => void
  reset: () => void
  onInput?: () => void
  languageChanged?: (language: Language, ui: Messages, current?: T) => void
  draftDetails?: (result: T) => Pick<Draft, 'name' | 'assumedSpeed'>
}

export function bindItemForm<T extends { data: string }> (options: FormOptions<T>) {
  const form = document.querySelector<HTMLFormElement>(`[data-tool="${options.tool}"]`)!
  const input = form.querySelector('textarea')!
  const error = form.querySelector('[role="alert"]')!
  const paste = form.querySelector<HTMLButtonElement>('[data-paste]')!
  let ui = messages.en
  let clipboardError: 'clipboardEmpty' | 'clipboardDenied' | undefined
  let current: T | undefined
  let revision = 0
  let pendingDraft: number | undefined

  function persist (draft: Draft) {
    clearTimeout(pendingDraft)
    pendingDraft = undefined
    saveDraft(options.tool, draft)
  }

  function flushDraft () {
    if (pendingDraft !== undefined) persist({ data: input.value, inspected: false })
  }

  window.addEventListener('pagehide', flushDraft)

  function reset () {
    revision++
    const hadResult = !!current
    current = undefined
    if (hadResult) options.reset()
    clipboardError = undefined
    if (error.textContent) error.textContent = ''
    if (input.hasAttribute('aria-invalid')) input.removeAttribute('aria-invalid')
  }

  function edit () {
    reset()
    options.onInput?.()
    clearTimeout(pendingDraft)
    pendingDraft = window.setTimeout(flushDraft, 200)
  }

  function fill (data: string) {
    input.value = data
    input.setSelectionRange(0, 0)
    input.scrollTop = 0
  }

  function show (result: T, restored = false) {
    current = result
    options.display(result)
    if (!restored) persist({ data: result.data, inspected: true, ...options.draftDetails?.(result) })
  }

  function inspect (draft?: Draft) {
    try {
      const result = options.parse(input.value, ui, draft)
      show(result, !!draft)
    } catch (reason) {
      error.textContent = reason instanceof Error ? reason.message : options.tool === 'dps' ? ui.invalidWeapon : ui.invalidItem
      input.setAttribute('aria-invalid', 'true')
      if (!draft) {
        persist({ data: input.value, inspected: false })
        input.focus()
      }
    }
  }

  form.addEventListener('submit', event => {
    event.preventDefault()
    if (input.readOnly) return
    reset()
    inspect()
    if (current && options.tool === 'dps' && matchMedia('(max-width: 767px)').matches) {
      document.querySelector('#result')!.scrollIntoView({ block: 'nearest' })
    }
  })
  form.addEventListener('reset', event => {
    event.preventDefault()
    if (input.readOnly) return
    fill('')
    reset()
    persist({ data: '', inspected: false })
    options.onInput?.()
    input.focus()
  })
  input.addEventListener('input', edit)
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.isComposing) {
      event.preventDefault()
      form.requestSubmit()
    }
  })
  paste.addEventListener('click', async () => {
    const requestedAt = revision
    paste.disabled = true
    try {
      const data = await navigator.clipboard.readText()
      if (revision !== requestedAt) return
      if (data.trim()) {
        fill(data)
        edit()
      } else {
        clipboardError = 'clipboardEmpty'
        error.textContent = ui[clipboardError]
      }
    } catch {
      if (revision !== requestedAt) return
      clipboardError = 'clipboardDenied'
      error.textContent = ui[clipboardError]
    } finally {
      paste.disabled = input.readOnly
    }
    input.focus()
  })
  form.querySelector('[data-example]')!.addEventListener('click', () => {
    const data = options.tool === 'dps' ? ui.sample : options.tool === 'items' ? ui.itemSample : ui.candidateSample
    fill(data)
    edit()
    input.focus()
  })

  function setLanguage (language: Language) {
    ui = messages[language]
    options.languageChanged?.(language, ui, current)
    if (clipboardError) error.textContent = ui[clipboardError]
    else if (input.hasAttribute('aria-invalid')) inspect({ data: input.value, inspected: false })
  }

  function replace (draft: Draft) {
    fill(draft.data)
    reset()
    if (draft.inspected) inspect(draft)
  }

  function restore () {
    const draft = readDraft(options.tool)
    if (draft) replace(draft)
    return draft
  }

  return {
    setLanguage,
    restore,
    get draft () {
      return { data: input.value, inspected: !!current }
    },
    replaceDraft (draft: Draft) {
      replace(draft)
      persist(draft)
    },
    pin (pinned: boolean) {
      revision++
      input.readOnly = pinned
      for (const button of form.querySelectorAll('button')) button.disabled = pinned
      persist({ data: input.value, inspected: !!current, pinned })
    },
    get current () {
      return current
    },
    load (data: string, result: T) {
      fill(data)
      reset()
      show(result)
      input.focus({ preventScroll: true })
      form.scrollIntoView({ block: 'start' })
    }
  }
}
