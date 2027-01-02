import type { en } from './en'
import { gearEs } from './gear.ts'
import { currencyEs } from './currency.ts'

export const es: typeof en = {
  ...gearEs,
  ...currencyEs,
  language: 'Español',
  languageLabel: 'Idioma',
  tools: 'Herramientas',
  footerAbout: 'Herramientas de la comunidad para Path of Exile 2. Proyecto independiente de Grinding Gear Games.',
  homeTitle: 'PoE2 Tools | Path of Exile 2',
  homeDescription: 'Calcula el DPS, compara equipos y convierte monedas de Path of Exile 2 en inglés o español.',
  homeSubtitle: 'Calcula el DPS de armas, compara equipos y convierte monedas.',
  dpsCard: 'Calculadora de DPS',
  dpsTab: 'DPS',
  itemCard: 'Comparador de objetos',
  items: 'Objetos',
  itemTitle: 'Comparador de objetos | Path of Exile 2',
  itemDescription: 'Compara estadísticas, requisitos, modificadores y DPS de armas de Path of Exile 2 en inglés o español.',
  itemHeading: 'objetos',
  itemHeadingBefore: 'Comparador de',
  itemHeadingAfter: '',
  itemSubtitle: 'Compara dos objetos y consulta el DPS de las armas.',
  itemGuideCopy: 'Coloca el cursor sobre un objeto en Path of Exile 2 y pulsa Ctrl + C.',
  itemGuidePaste: 'Pega el texto completo del objeto de referencia en A y el de una alternativa de la misma clase en B. Puedes combinar inglés y español.',
  itemGuideInspect: 'Analiza cada objeto con su botón o con Ctrl + Enter (⌘ + Enter en Mac).',
  itemGuideReference: 'Pulsa Editar para cambiar un objeto. Fija A para probar varias alternativas o envía un arma a A desde DPS.',
  itemGuideDetails: 'El cambio es B menos A. Los porcentajes se comparan en puntos porcentuales. Un requisito más alto exige más de ese atributo.',
  itemStats: 'Objeto',
  itemPlaceholder: 'Pega el texto completo del objeto en inglés o español…',
  inspect: 'Analizar',
  editItem: 'Editar',
  allStats: 'Todo',
  gained: 'Mejoras',
  lost: 'Pérdidas',
  changed: 'Otros cambios',
  onlyA: 'Solo en A',
  onlyB: 'Solo en B',
  same: 'Sin cambios',
  compareExample: 'Probar una comparación',
  noMatches: 'No hay estadísticas que coincidan con este filtro.',
  inspectTitle: 'Analizar objeto (Ctrl o ⌘ + Enter)',
  reference: 'Referencia',
  candidate: 'Alternativa',
  pin: 'Fijar A',
  unpin: 'Soltar A',
  swap: 'Intercambiar A y B',
  changes: 'Solo cambios',
  comparison: 'Comparación',
  classMismatch: (a, b) => `A pertenece a la clase «${a}» y B a «${b}». Elige dos objetos de la misma clase para compararlos.`,
  change: 'Cambio',
  stat: 'Estadística',
  noData: 'Sin dato',
  noChanges: 'No hay diferencias en las estadísticas comparadas.',
  higherRequirement: 'Mayor requisito',
  lowerRequirement: 'Menor requisito',
  points: 'pp',
  dps: 'DPS de armas',
  identity: 'Detalles del objeto',
  upgradeCost: 'Coste de la mejora',
  price: 'Precio de B',
  currency: 'Moneda',
  chaosCurrency: 'Caos',
  invalidPrice: 'Escribe un precio igual o superior a cero.',
  perDps: 'por 10 DPS',
  perResistance: 'por punto de resistencia',
  candidateSample: `Clase de objeto: Anillos
Rareza: Raro
Anillo azur
Anillo de zafiro
--------
Requiere: Nivel 48
--------
Nivel de objeto: 72
--------
+25% a la resistencia al hielo (implícito)
--------
+96 a la vida máxima
+22% a la resistencia al hielo
+15 a la destreza`,
  sendItem: 'Abrir en Objetos',
  transferError: 'El almacenamiento de sesión no está disponible. Copia el texto y pégalo en Objetos.',
  replaceItem: '¿Sustituir el objeto de referencia?',
  replaceWarning: 'El arma actual sustituirá al objeto A y lo desbloqueará. Se conservará el objeto B.',
  replace: 'Sustituir objeto',
  invalidItem: 'Revisa los datos del objeto.',
  itemHint: 'Analiza un objeto para ver sus estadísticas. Analiza ambos para compararlos.',
  itemClass: 'Clase de objeto',
  rarity: 'Rareza',
  loadingItem: 'Cargando objeto…',
  rarities: { normal: 'Normal', magic: 'Mágico', rare: 'Raro', unique: 'Único' },
  properties: 'Propiedades',
  requirements: 'Requisitos',
  modifiers: 'Modificadores',
  other: 'Otros detalles',
  missingItemClass: 'Pega el texto completo, incluida la línea Clase de objeto o Item Class.',
  incompleteItem: 'Faltan los datos del objeto. Copia el texto completo en Path of Exile 2.',
  multipleItems: 'Pega un solo objeto a la vez.',
  itemSample: `Clase de objeto: Anillos
Rareza: Raro
Lazo de tormenta
Anillo de rubí
--------
Requiere: Nivel 45
--------
Nivel de objeto: 68
--------
+25% a la resistencia al fuego (implícito)
--------
+80 a la vida máxima
+32% a la resistencia al hielo
+12 a la fuerza`,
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
    physical: 'Físico', fire: 'Fuego', cold: 'Hielo', lightning: 'Rayo', chaos: 'Caos', elemental: 'Elemental'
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
Agrega de 6 a 40 de daño de rayo`
}
