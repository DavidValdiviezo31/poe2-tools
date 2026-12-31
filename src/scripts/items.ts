import { readItem, type Item } from '../lib/item';
import { bindItemForm, saveDraft } from './item-form';

const details = document.querySelector<HTMLElement>('#item-details')!;
const empty = document.querySelector<HTMLElement>('#empty-item')!;
const status = document.querySelector('#item-status')!;

function showItem(item: Item) {
  empty.hidden = true;
  details.hidden = false;
  document.querySelector('#item-name')!.textContent = item.name || item.className;
  document.querySelector('#item-base')!.textContent = item.base === item.name ? '' : item.base;
  document.querySelector('#item-class')!.textContent = item.className;
  document.querySelector('#item-rarity')!.textContent = item.rarity;
  document.querySelector<HTMLElement>('#item-rarity-row')!.hidden = !item.rarity;
  for (const group of ['properties', 'requirements', 'modifiers', 'other'] as const) {
    const section = document.querySelector<HTMLElement>(`#${group}`)!;
    const list = section.querySelector('ul')!;
    section.hidden = !item[group].length;
    list.replaceChildren();
    for (const field of item[group]) {
      const line = document.createElement('li');
      line.textContent = field.raw;
      list.append(line);
    }
  }
  status.textContent = item.name || item.className;
  saveDraft('items', { data: item.data, inspected: true });
}

bindItemForm({
  tool: 'items',
  parse: (data, ui) => readItem(data, ui),
  display: showItem,
  reset() {
    details.hidden = true;
    empty.hidden = false;
    status.textContent = '';
  },
});
