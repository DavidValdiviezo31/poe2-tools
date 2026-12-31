import { messages, type Language, type Messages } from './index';

const key = 'poe2_language';
const selector = document.querySelector<HTMLButtonElement>('#language')!;
const menu = document.querySelector<HTMLElement>('#language-menu')!;
const options = Array.from(menu.querySelectorAll('button'));

function preferredLanguage(): Language {
  try {
    const value = localStorage.getItem(key);
    if (value && Object.hasOwn(messages, value)) return value as Language;
  } catch {
    // A blocked localStorage still allows switching languages during the visit.
  }
  return 'en';
}

export function translate(language: Language) {
  const ui = messages[language];
  if (document.documentElement.lang === language) return ui;
  document.documentElement.lang = language;
  for (const option of options) {
    option.setAttribute('aria-checked', String(option.lang === language));
  }
  for (const element of document.querySelectorAll<HTMLElement>('[data-i18n]')) {
    element.textContent = ui[element.dataset.i18n as keyof Messages] as string;
  }
  for (const [field, attribute] of [['label', 'aria-label'], ['placeholder', 'placeholder'], ['title', 'title'], ['content', 'content']]) {
    for (const element of document.querySelectorAll<HTMLElement>(`[data-i18n-${field}]`)) {
      const name = element.getAttribute(`data-i18n-${field}`) as keyof Messages;
      element.setAttribute(attribute, ui[name] as string);
    }
  }
  return ui;
}

export function initializeLanguage(onChange: (language: Language) => void) {
  function closeMenu(restoreFocus = false) {
    if (menu.hidden) return;
    menu.hidden = true;
    selector.setAttribute('aria-expanded', 'false');
    if (restoreFocus) selector.focus();
  }

  function openMenu() {
    menu.hidden = false;
    selector.setAttribute('aria-expanded', 'true');
    options.find(option => option.getAttribute('aria-checked') === 'true')?.focus();
  }

  selector.addEventListener('click', () => {
    if (menu.hidden) openMenu();
    else closeMenu();
  });
  selector.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      openMenu();
    }
  });
  menu.addEventListener('keydown', event => {
    const index = options.findIndex(option => option === document.activeElement);
    if (event.key === 'Escape' || event.key === 'Tab') {
      closeMenu(true);
      return;
    }
    const target = {
      ArrowDown: (index + 1) % options.length,
      ArrowUp: (index + options.length - 1) % options.length,
      Home: 0,
      End: options.length - 1,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    options[target].focus();
  });
  document.addEventListener('pointerdown', event => {
    if (!selector.parentElement!.contains(event.target as Node)) closeMenu();
  });
  document.addEventListener('focusin', event => {
    if (!selector.parentElement!.contains(event.target as Node)) closeMenu();
  });
  for (const option of options) {
    option.addEventListener('click', () => {
      closeMenu(true);
      const language = option.lang as Language;
      if (language === document.documentElement.lang) return;
      onChange(language);
      try {
        localStorage.setItem(key, language);
      } catch {
        // The current page still works if browser storage is unavailable.
      }
    });
  }
  function syncLanguage() {
    const language = preferredLanguage();
    if (language !== document.documentElement.lang) onChange(language);
  }
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) syncLanguage();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) syncLanguage();
  });
  onChange(preferredLanguage());
}
