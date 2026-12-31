import { calculate, type Calculation } from '../lib/dps';

const example = `Item Class: Two Hand Maces
Rarity: Rare
Storm Crusher
Great Mace
--------
Physical Damage: 85-142 (augmented)
Elemental Damage: 12-24, 6-40 (augmented)
Attacks per Second: 1.35
--------
Adds 12 to 24 Fire Damage
Adds 6 to 40 Lightning Damage`;

const key = 'poe2_dps_calculations';
const format = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const form = document.querySelector<HTMLFormElement>('#calculator')!;
const input = document.querySelector<HTMLTextAreaElement>('#weapon')!;
const error = document.querySelector('#error')!;
const empty = document.querySelector<HTMLElement>('#empty-result')!;
const breakdown = document.querySelector<HTMLElement>('#breakdown')!;
const damage = document.querySelector('#damage')!;
const entries = document.querySelector('#entries')!;
const clear = document.querySelector<HTMLButtonElement>('#clear-history')!;
const confirmClear = document.querySelector<HTMLDialogElement>('#confirm-clear')!;
const notice = document.querySelector('#storage-notice')!;
const duplicateNotice = document.querySelector('#duplicate-notice')!;
const resultStatus = document.querySelector('#result-status')!;
const undoRow = document.querySelector<HTMLElement>('#undo-row')!;
const undo = document.querySelector<HTMLButtonElement>('#undo')!;
const paste = document.querySelector<HTMLButtonElement>('#paste')!;
const damageTemplate = document.querySelector<HTMLTemplateElement>('#damage-row')!;
const entryTemplate = document.querySelector<HTMLTemplateElement>('#history-row')!;

function showResult(result: Calculation) {
  empty.hidden = true;
  breakdown.hidden = false;
  document.querySelector('#weapon-name')!.textContent = result.name;
  document.querySelector('#weapon-type')!.textContent = result.type;
  document.querySelector('#speed')!.textContent = result.assumedSpeed
    ? '1 attack/s (estimated)'
    : `${format.format(result.aps)} attacks/s`;
  document.querySelector('#total')!.textContent = format.format(result.total);
  document.querySelector('#elemental')!.textContent = format.format(result.elemental);
  damage.replaceChildren();
  for (const part of result.damage) {
    const row = damageTemplate.content.cloneNode(true) as DocumentFragment;
    const [label, range, value] = row.querySelectorAll('span');
    label.textContent = part.label;
    range.textContent = `${part.min}–${part.max}`;
    value.textContent = format.format(part.dps);
    const bar = row.querySelector<HTMLElement>('.bar')!;
    bar.style.width = `${result.total ? part.dps / result.total * 100 : 0}%`;
    bar.style.backgroundColor = `var(--${part.type})`;
    damage.append(row);
  }
  resultStatus.textContent = `${result.name}, ${format.format(result.total)} total DPS. ${duplicateNotice.textContent}`;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    breakdown.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }],
      { duration: 300, easing: 'ease-out' });
  }
}

function resetResult() {
  error.textContent = '';
  duplicateNotice.textContent = '';
  resultStatus.textContent = '';
  input.removeAttribute('aria-invalid');
  empty.hidden = false;
  breakdown.hidden = true;
  document.querySelector('#speed')!.textContent = '';
}

function fillInput(data: string) {
  resetResult();
  input.value = data;
  input.setSelectionRange(0, 0);
  input.scrollTop = 0;
}

function weaponKey(data: string) {
  return data.toLowerCase().split(/\r?\n/)
    .map(line => line.trim().replace(/\s+/g, ' ').replace(/ *([:,-]) */g, '$1'))
    .filter(Boolean)
    .join('\n');
}

function readHistory(): Calculation[] {
  const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
  if (!Array.isArray(saved)) return [];
  const results: Calculation[] = [];
  const seen = new Set<string>();
  for (const item of saved) {
    if (typeof item?.data !== 'string') continue;
    const identity = weaponKey(item.data);
    if (seen.has(identity)) continue;
    try {
      // Recalculate legacy entries from the copied text, never from saved HTML.
      const result = calculate(item.data, item.assumedSpeed || typeof item.results === 'string');
      if (typeof item.name === 'string') result.name = item.name;
      results.push(result);
      seen.add(identity);
      if (results.length === 25) break;
    } catch {
      // An invalid entry should not prevent the rest of the history from loading.
    }
  }
  return results;
}

function renderHistory() {
  clear.disabled = !history.length;
  document.querySelector('#history-count')!.textContent = history.length ? `${history.length}/25` : '';
  document.querySelector<HTMLElement>('#empty-history')!.hidden = !!history.length;
  entries.replaceChildren();
  for (const [index, result] of history.entries()) {
    const row = entryTemplate.content.cloneNode(true) as DocumentFragment;
    const button = row.querySelector<HTMLButtonElement>('.entry')!;
    const [name, type] = button.querySelectorAll('span span');
    name.textContent = result.name;
    type.textContent = result.type;
    const parts = [`Physical ${format.format(result.physical)}`, `Elemental ${format.format(result.elemental)}`];
    const chaos = result.damage.find(part => part.type === 'chaos');
    if (chaos) parts.push(`Chaos ${format.format(chaos.dps)}`);
    button.querySelector('.summary')!.textContent = parts.join(' · ');
    button.querySelector('.total')!.textContent = `${format.format(result.total)} DPS`;
    button.addEventListener('click', () => {
      fillInput(result.data);
      showResult(result);
      input.focus({ preventScroll: true });
      form.scrollIntoView({ block: 'start' });
    });
    const remove = row.querySelector<HTMLButtonElement>('.remove-entry')!;
    remove.setAttribute('aria-label', `Remove ${result.name} from history`);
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
    history = readHistory();
    notice.textContent = '';
  } catch {
    notice.textContent = 'History is only available for this session.';
  }
  renderHistory();
}

function saveHistory() {
  undoRow.hidden = true;
  undo.onclick = null;
  try {
    if (history.length) {
      const saved = history.map(({ name, data, assumedSpeed }) => ({ name, data, assumedSpeed }));
      localStorage.setItem(key, JSON.stringify(saved));
    } else {
      localStorage.removeItem(key);
    }
    notice.textContent = '';
  } catch {
    notice.textContent = 'Could not update the history saved in this browser.';
  }
  renderHistory();
}

function recordCalculation(result: Calculation) {
  const identity = weaponKey(result.data);
  const existing = history.find(item => weaponKey(item.data) === identity);
  if (existing) {
    result.name = existing.name;
    duplicateNotice.textContent = 'This weapon is already in your history.';
    return;
  }

  const names = new Set(history.map(item => item.name));
  const base = result.name;
  for (let n = 1; names.has(result.name); n++) result.name = `${base} ${n}`;
  history = [result, ...history].slice(0, 25);
  saveHistory();
}

form.addEventListener('submit', event => {
  event.preventDefault();
  resetResult();
  let result: Calculation;
  try {
    result = calculate(input.value);
  } catch (reason) {
    error.textContent = reason instanceof Error ? reason.message : 'Check the weapon stats.';
    input.setAttribute('aria-invalid', 'true');
    input.focus();
    return;
  }
  recordCalculation(result);
  showResult(result);
  if (window.matchMedia('(max-width: 767px)').matches) {
    document.querySelector('#result')!.scrollIntoView({ block: 'nearest' });
  }
});

form.addEventListener('reset', () => {
  resetResult();
  input.focus();
});
input.addEventListener('input', resetResult);
input.addEventListener('keydown', event => {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.isComposing) {
    event.preventDefault();
    form.requestSubmit();
  }
});
paste.addEventListener('click', async () => {
  paste.disabled = true;
  try {
    const text = await navigator.clipboard.readText();
    if (text.trim()) {
      fillInput(text);
    } else {
      error.textContent = 'Your clipboard is empty. Copy a weapon in Path of Exile 2 first.';
    }
  } catch {
    error.textContent = 'Paste manually with Ctrl + V or ⌘ + V.';
  } finally {
    paste.disabled = false;
    input.focus();
  }
});
document.querySelector('#example')!.addEventListener('click', () => {
  fillInput(example);
  input.focus();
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
  if (event.key === key || event.key === null) loadHistory();
});
loadHistory();
