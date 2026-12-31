import { messages, type Language, type Messages } from './index';

const key = 'poe2_language';
const selector = document.querySelector<HTMLSelectElement>('#language')!;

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
  document.documentElement.lang = language;
  document.title = ui.title;
  document.querySelector<HTMLMetaElement>('meta[name="description"]')!.content = ui.description;
  selector.value = language;
  for (const element of document.querySelectorAll<HTMLElement>('[data-i18n]')) {
    element.textContent = ui[element.dataset.i18n as keyof Messages] as string;
  }
  for (const [field, attribute] of [['label', 'aria-label'], ['placeholder', 'placeholder'], ['title', 'title']]) {
    for (const element of document.querySelectorAll<HTMLElement>(`[data-i18n-${field}]`)) {
      const name = element.getAttribute(`data-i18n-${field}`) as keyof Messages;
      element.setAttribute(attribute, ui[name] as string);
    }
  }
  return ui;
}

export function initializeLanguage(onChange: (language: Language) => void) {
  selector.addEventListener('change', () => {
    const language = selector.value as Language;
    onChange(language);
    try {
      localStorage.setItem(key, language);
    } catch {
      // The selected language remains active until the next reload.
    }
  });
  onChange(preferredLanguage());
}
