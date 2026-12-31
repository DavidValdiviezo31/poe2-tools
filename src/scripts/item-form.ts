import { initializeLanguage, translate } from '../i18n/browser';
import { messages, type Language, type Messages } from '../i18n';
import type { Tool } from '../lib/routes';

type Draft = { data: string; inspected: boolean; name?: string; assumedSpeed?: boolean };

export function saveDraft(tool: Tool, draft: Draft) {
  try {
    sessionStorage.setItem(`poe2_draft_${tool}`, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function readDraft(tool: Tool): Draft | undefined {
  try {
    const draft = JSON.parse(sessionStorage.getItem(`poe2_draft_${tool}`) ?? 'null');
    if (typeof draft?.data !== 'string') return;
    return {
      data: draft.data,
      inspected: draft.inspected === true,
      name: typeof draft.name === 'string' ? draft.name : undefined,
      assumedSpeed: draft.assumedSpeed === true,
    };
  } catch {
    // The form can still be used without session storage.
  }
}

interface FormOptions<T> {
  tool: Tool;
  parse: (data: string, ui: Messages, draft?: Draft) => T;
  display: (result: T) => void;
  reset: () => void;
  languageChanged?: (language: Language, ui: Messages) => void;
}

export function bindItemForm<T>(options: FormOptions<T>) {
  const form = document.querySelector<HTMLFormElement>('#calculator')!;
  const input = document.querySelector<HTMLTextAreaElement>('#weapon')!;
  const error = document.querySelector('#error')!;
  const paste = document.querySelector<HTMLButtonElement>('#paste')!;
  let ui = messages.en;
  let clipboardError: 'clipboardEmpty' | 'clipboardDenied' | undefined;
  let current: T | undefined;
  let revision = 0;

  function reset() {
    revision++;
    current = undefined;
    clipboardError = undefined;
    error.textContent = '';
    input.removeAttribute('aria-invalid');
    options.reset();
  }

  function edit(data: string) {
    reset();
    saveDraft(options.tool, { data, inspected: false });
  }

  function fill(data: string) {
    input.value = data;
    input.setSelectionRange(0, 0);
    input.scrollTop = 0;
  }

  function show(result: T) {
    current = result;
    options.display(result);
  }

  function inspect(draft?: Draft) {
    try {
      show(options.parse(input.value, ui, draft));
    } catch (reason) {
      error.textContent = reason instanceof Error ? reason.message : options.tool === 'dps' ? ui.invalidWeapon : ui.invalidItem;
      input.setAttribute('aria-invalid', 'true');
      if (!draft) input.focus();
    }
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    edit(input.value);
    inspect();
    if (current && matchMedia('(max-width: 767px)').matches) {
      document.querySelector('#result')!.scrollIntoView({ block: 'nearest' });
    }
  });
  form.addEventListener('reset', () => {
    edit('');
    input.focus();
  });
  input.addEventListener('input', () => edit(input.value));
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.isComposing) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
  paste.addEventListener('click', async () => {
    const requestedAt = revision;
    paste.disabled = true;
    try {
      const data = await navigator.clipboard.readText();
      if (revision !== requestedAt) return;
      if (data.trim()) {
        fill(data);
        edit(data);
      } else {
        clipboardError = 'clipboardEmpty';
        error.textContent = ui[clipboardError];
      }
    } catch {
      if (revision !== requestedAt) return;
      clipboardError = 'clipboardDenied';
      error.textContent = ui[clipboardError];
    } finally {
      paste.disabled = false;
    }
    input.focus();
  });
  document.querySelector('#example')!.addEventListener('click', () => {
    const data = options.tool === 'items' ? ui.itemSample : ui.sample;
    fill(data);
    edit(data);
    input.focus();
  });

  initializeLanguage(language => {
    ui = translate(language);
    options.languageChanged?.(language, ui);
    if (current) options.display(current);
    if (clipboardError) error.textContent = ui[clipboardError];
    else if (input.hasAttribute('aria-invalid')) inspect({ data: input.value, inspected: false });
  });

  function restore() {
    const draft = readDraft(options.tool);
    if (!draft) return;
    fill(draft.data);
    reset();
    if (draft.inspected) inspect(draft);
  }
  restore();
  window.addEventListener('pageshow', event => {
    if (event.persisted) restore();
  });

  return {
    get current() {
      return current;
    },
    load(data: string, result: T) {
      fill(data);
      reset();
      show(result);
      input.focus({ preventScroll: true });
      form.scrollIntoView({ block: 'start' });
    },
  };
}
