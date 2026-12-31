import type { en } from './en';

export const es: typeof en = {
  language: 'Español',
  languageLabel: 'Idioma',
  title: 'Calculadora de DPS de armas | Path of Exile 2',
  description: 'Calcula el DPS de tu arma en Path of Exile 2. Consulta el daño físico, elemental y de caos y recupera tus armas recientes.',
  headingBefore: 'Calculadora de',
  headingAfter: '',
  subtitle: 'Calcula el daño por segundo de tu arma.',
  guide: 'Guía de uso',
  close: 'Cerrar',
  guideCopy: 'Coloca el cursor sobre un arma en Path of Exile 2 y pulsa Ctrl + C.',
  guidePaste: 'Usa Pegar o Ctrl + V para introducir el texto completo del arma, incluida la clase de objeto. Puedes pegarlo en inglés o en español.',
  guideCalculate: 'Pulsa Calcular DPS o usa Ctrl + Enter (⌘ + Enter en Mac).',
  guideHistory: 'El historial guarda hasta 25 armas distintas en este navegador. Selecciona un arma para volver a cargarla.',
  guideFormula: 'Multiplicamos el daño medio de cada tipo por los ataques por segundo del arma. Si el juego agrupa el daño elemental, identificamos cada rango por su etiqueta o por un modificador que coincida.',
  weaponStats: 'Datos del arma',
  paste: 'Pegar',
  example: 'Ejemplo',
  placeholder: 'Pega el texto completo del arma en inglés o español…',
  calculate: 'Calcular DPS',
  calculateTitle: 'Calcular DPS (Ctrl o ⌘ + Enter)',
  clear: 'Limpiar',
  results: 'Resultados',
  noResults: 'Sin resultados',
  resultsHint: 'Pega los datos de tu arma y pulsa Calcular DPS.',
  totalDps: 'DPS total',
  elementalDps: 'DPS elemental',
  attacks: 'ataques/s',
  estimatedSpeed: '1 ataque/s (estimado)',
  unnamed: 'Arma sin nombre',
  magic: 'Objeto mágico',
  damage: {
    physical: 'Físico', fire: 'Fuego', cold: 'Hielo', lightning: 'Rayo', chaos: 'Caos', elemental: 'Elemental',
  },
  history: 'Historial',
  clearHistory: 'Borrar historial',
  confirmClear: '¿Borrar el historial?',
  clearWarning: 'Se eliminarán todos los cálculos guardados en este navegador.',
  cancel: 'Cancelar',
  removed: 'Arma eliminada del historial.',
  remove: 'Eliminar del historial',
  undo: 'Deshacer',
  emptyHistory: 'Tus cálculos aparecerán aquí.',
  duplicate: 'Esta arma ya está en tu historial.',
  temporary: 'El historial solo estará disponible durante esta sesión.',
  storageError: 'No se pudo actualizar el historial guardado en este navegador.',
  clipboardEmpty: 'El portapapeles está vacío. Copia un arma en Path of Exile 2 primero.',
  clipboardDenied: 'Pega el texto manualmente con Ctrl + V o ⌘ + V.',
  invalidWeapon: 'Revisa los datos del arma.',
  missingClass: 'Pega el texto completo del arma, incluida la línea Clase de objeto o Item Class.',
  multipleWeapons: 'Pega una sola arma a la vez.',
  unsupported: 'Solo se admiten armas. Pega un arma de Path of Exile 2.',
  missingDamage: 'Incluye al menos un rango de daño del arma.',
  missingSpeed: 'Incluye un valor positivo de Ataques por segundo, por ejemplo, 1,35.',
  repeatedSpeed: 'La estadística Ataques por segundo aparece dos veces. Pega una sola arma a la vez.',
  invalidValues: 'Revisa los valores de daño del arma.',
  invalidRange: type => `Revisa el rango de daño (${type}). Usa un mínimo y un máximo, por ejemplo, 12-24.`,
  repeatedDamage: type => `El daño (${type}) aparece dos veces. Pega una sola arma a la vez.`,
  sample: `Clase de objeto: Mazas a dos manos
Rareza: Raro
Triturador de tormentas
Gran maza
--------
Daño físico: 85-142 (aumentado)
Daño elemental: 12-24 (fuego), 6-40 (rayo)
Ataques por segundo: 1,35
--------
Agrega de 12 a 24 de daño de fuego
Agrega de 6 a 40 de daño de rayo`,
};
