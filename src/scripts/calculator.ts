import { calculate, type Calculation } from '../lib/dps';
import { messages } from '../i18n';
import { addCalculation, decodeHistory, encodeHistory, historyKey, historyLimit } from '../lib/history';
import { bindItemForm, readDraft, saveDraft } from './item-form';

let ui = messages.en;
let storageError: 'temporary' | 'storageError' | undefined;

let format: Intl.NumberFormat;
let rangeFormat: Intl.NumberFormat;
const empty = document.querySelector<HTMLElement>('#empty-result')!;
const breakdown = document.querySelector<HTMLElement>('#breakdown')!;
const damage = document.querySelector('#damage')!;
const entries = document.querySelector('#entries')!;
const clear = document.querySelector<HTMLButtonElement>('#clear-history')!;
const confirmClear = document.querySelector<HTMLDialogElement>('#confirm-clear')!;
const confirmTransfer = document.querySelector<HTMLDialogElement>('#confirm-transfer')!;
const sendItem = document.querySelector<HTMLButtonElement>('#send-item')!;
const transferError = document.querySelector('#transfer-error')!;
const notice = document.querySelector('#storage-notice')!;
const duplicateNotice = document.querySelector('#duplicate-notice')!;
const resultStatus = document.querySelector('#result-status')!;
const undoRow = document.querySelector<HTMLElement>('#undo-row')!;
const undo = document.querySelector<HTMLButtonElement>('#undo')!;
const damageTemplate = document.querySelector<HTMLTemplateElement>('#damage-row')!;
const entryTemplate = document.querySelector<HTMLTemplateElement>('#history-row')!;

function weaponName(result: Calculation) {
  return result.name || ui.unnamed;
}

function showResult(result: Calculation) {
  saveDraft('dps', { data: result.data, inspected: true, name: result.name, assumedSpeed: result.assumedSpeed });
  empty.hidden = true;
  breakdown.hidden = false;
  document.querySelector('#weapon-name')!.textContent = weaponName(result);
  document.querySelector('#weapon-type')!.textContent = result.magic ? ui.magic : result.type;
  document.querySelector('#speed')!.textContent = result.assumedSpeed
    ? ui.estimatedSpeed
    : `${format.format(result.aps)} ${ui.attacks}`;
  document.querySelector('#total')!.textContent = format.format(result.total);
  document.querySelector('#elemental')!.textContent = format.format(result.elemental);
  damage.replaceChildren();
  for (const part of result.damage) {
    const row = damageTemplate.content.cloneNode(true) as DocumentFragment;
    const [label, range, value] = row.querySelectorAll('span');
    label.textContent = ui.damage[part.type];
    range.textContent = `${rangeFormat.format(part.min)}–${rangeFormat.format(part.max)}`;
    value.textContent = format.format(part.dps);
    const bar = row.querySelector<HTMLElement>('.bar')!;
    bar.style.width = `${result.total ? part.dps / result.total * 100 : 0}%`;
    bar.style.backgroundColor = `var(--${part.type})`;
    damage.append(row);
  }
  resultStatus.textContent = `${weaponName(result)}, ${format.format(result.total)} ${ui.totalDps}. ${duplicateNotice.textContent}`;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    breakdown.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }],
      { duration: 300, easing: 'ease-out' });
  }
}

function resetResult() {
  transferError.textContent = '';
  duplicateNotice.textContent = '';
  resultStatus.textContent = '';
  empty.hidden = false;
  breakdown.hidden = true;
  document.querySelector('#speed')!.textContent = '';
}

function renderHistory() {
  notice.textContent = storageError ? ui[storageError] : '';
  clear.disabled = !history.length;
  document.querySelector('#history-count')!.textContent = history.length ? `${history.length}/${historyLimit}` : '';
  document.querySelector<HTMLElement>('#empty-history')!.hidden = !!history.length;
  entries.replaceChildren();
  for (const [index, result] of history.entries()) {
    const row = entryTemplate.content.cloneNode(true) as DocumentFragment;
    const button = row.querySelector<HTMLButtonElement>('.entry')!;
    const [name, type] = button.querySelectorAll('span span');
    name.textContent = weaponName(result);
    type.textContent = result.magic ? ui.magic : result.type;
    const parts = [`${ui.damage.physical} ${format.format(result.physical)}`, `${ui.damage.elemental} ${format.format(result.elemental)}`];
    const chaos = result.damage.find(part => part.type === 'chaos');
    if (chaos) parts.push(`${ui.damage.chaos} ${format.format(chaos.dps)}`);
    button.querySelector('.summary')!.textContent = parts.join(' · ');
    button.querySelector('.total')!.textContent = `${format.format(result.total)} DPS`;
    button.addEventListener('click', () => {
      form.load(result.data, result);
    });
    const remove = row.querySelector<HTMLButtonElement>('.remove-entry')!;
    remove.title = ui.remove;
    remove.setAttribute('aria-label', `${ui.remove} · ${weaponName(result)}`);
    remove.addEventListener('click', () => {
      const previous = history.slice();
      history.splice(index, 1);
      saveHistory();
      undoRow.hidden = false;
      undo.focus();
      undo.onclick = () => {
        history = previous;
        saveHistory();
        entries.querySelectorAll<HTMLButtonElement>('.remove-entry')[index].focus();
      };
    });
    entries.append(row);
  }
}

let history: Calculation[] = [];
function loadHistory() {
  undoRow.hidden = true;
  undo.onclick = null;
  try {
    history = decodeHistory(localStorage.getItem(historyKey));
    storageError = undefined;
  } catch {
    storageError = 'temporary';
  }
  renderHistory();
}

function saveHistory() {
  undoRow.hidden = true;
  undo.onclick = null;
  try {
    if (history.length) {
      localStorage.setItem(historyKey, encodeHistory(history));
    } else {
      localStorage.removeItem(historyKey);
    }
    storageError = undefined;
  } catch {
    storageError = 'storageError';
  }
  renderHistory();
}

function recordCalculation(result: Calculation) {
  const next = addCalculation(history, result);
  if (next.duplicate) {
    duplicateNotice.textContent = ui.duplicate;
  } else {
    history = next.history;
    saveHistory();
  }
  return next.result;
}

function transferItem() {
  if (!form.current) return;
  if (!saveDraft('items', { data: form.current.data, inspected: true })) {
    transferError.textContent = ui.transferError;
    return;
  }
  window.location.assign(sendItem.dataset.destination!);
}

sendItem.addEventListener('click', () => {
  const previous = readDraft('items')?.data;
  if (previous?.trim() && previous !== form.current?.data) {
    confirmTransfer.returnValue = '';
    confirmTransfer.showModal();
  } else {
    transferItem();
  }
});
confirmTransfer.addEventListener('close', () => {
  if (confirmTransfer.returnValue === 'replace') transferItem();
});

clear.addEventListener('click', () => {
  confirmClear.returnValue = '';
  confirmClear.showModal();
});
confirmClear.addEventListener('close', () => {
  if (confirmClear.returnValue !== 'clear') return;
  history = [];
  saveHistory();
});
window.addEventListener('storage', event => {
  if (event.key === historyKey || event.key === null) loadHistory();
});
window.addEventListener('pageshow', event => {
  if (event.persisted) loadHistory();
});
const form = bindItemForm<Calculation>({
  tool: 'dps',
  parse(data, language, draft) {
    const result = calculate(data, draft?.assumedSpeed, language);
    if (!draft) return recordCalculation(result);
    if (typeof draft.name === 'string') result.name = draft.name;
    return result;
  },
  display: showResult,
  reset: resetResult,
  languageChanged(language, translations) {
    ui = translations;
    format = new Intl.NumberFormat(language, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    rangeFormat = new Intl.NumberFormat(language, { maximumFractionDigits: 6 });
    if (duplicateNotice.textContent) duplicateNotice.textContent = ui.duplicate;
    if (transferError.textContent) transferError.textContent = ui.transferError;
    renderHistory();
  },
});
loadHistory();
