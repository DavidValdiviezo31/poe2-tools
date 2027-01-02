import { gearEn } from './gear.ts'
import { currencyEn } from './currency.ts'

export const en = {
  ...gearEn,
  ...currencyEn,
  language: 'English',
  languageLabel: 'Language',
  tools: 'Tools',
  footerAbout: 'Community tools for Path of Exile 2. Independent of Grinding Gear Games.',
  homeTitle: 'PoE2 Tools | Path of Exile 2',
  homeDescription: 'Calculate weapon DPS, compare gear and convert Path of Exile 2 currency in English or Spanish.',
  homeSubtitle: 'Calculate weapon DPS, compare gear and convert currency.',
  dpsCard: 'DPS Calculator',
  dpsTab: 'DPS',
  itemCard: 'Item Comparator',
  items: 'Items',
  itemTitle: 'Item Comparator | Path of Exile 2',
  itemDescription: 'Compare Path of Exile 2 item stats, requirements, modifiers and weapon DPS in English or Spanish.',
  itemHeading: 'Item',
  itemHeadingBefore: '',
  itemHeadingAfter: 'Comparator',
  itemSubtitle: 'Compare two items side by side, including DPS for weapons.',
  itemGuideCopy: 'Hover over an item in Path of Exile 2 and press Ctrl + C.',
  itemGuidePaste: 'Paste the full text of your reference item in A and an alternative of the same class in B. You can mix English and Spanish.',
  itemGuideInspect: 'Inspect each item with its button or Ctrl + Enter (⌘ + Enter on Mac).',
  itemGuideReference: 'Select Edit to change an item. Pin A to try several alternatives, or send a weapon to A from DPS.',
  itemGuideDetails: 'Changes are B minus A. Percentage stats use percentage points. A higher requirement means you need more of that attribute.',
  itemStats: 'Item',
  itemPlaceholder: 'Paste the full item text in English or Spanish…',
  inspect: 'Inspect',
  editItem: 'Edit',
  allStats: 'All',
  gained: 'Gains',
  lost: 'Losses',
  changed: 'Other changes',
  onlyA: 'Only in A',
  onlyB: 'Only in B',
  same: 'Unchanged',
  compareExample: 'Try a comparison',
  noMatches: 'No stats match this filter.',
  inspectTitle: 'Inspect item (Ctrl or ⌘ + Enter)',
  reference: 'Reference',
  candidate: 'Alternative',
  pin: 'Pin A',
  unpin: 'Unpin A',
  swap: 'Swap A and B',
  changes: 'Only changes',
  comparison: 'Comparison',
  classMismatch: (a: string, b: string) => `A (${a}) and B (${b}) belong to different classes. Choose two items of the same class to compare them.`,
  change: 'Change',
  stat: 'Stat',
  noData: 'No data',
  noChanges: 'No differences in the compared stats.',
  higherRequirement: 'Higher requirement',
  lowerRequirement: 'Lower requirement',
  points: 'pp',
  dps: 'Weapon DPS',
  identity: 'Item details',
  upgradeCost: 'Upgrade cost',
  price: 'Price of B',
  currency: 'Currency',
  chaosCurrency: 'Chaos',
  invalidPrice: 'Enter a non-negative price.',
  perDps: 'per 10 DPS',
  perResistance: 'per resistance point',
  candidateSample: `Item Class: Rings
Rarity: Rare
Azure Band
Sapphire Ring
--------
Requires: Level 48
--------
Item Level: 72
--------
+25% to Cold Resistance (implicit)
--------
+96 to maximum Life
+22% to Cold Resistance
+15 to Dexterity`,
  sendItem: 'Open in Items',
  transferError: 'Session storage is unavailable. Copy the text and paste it in Items.',
  replaceItem: 'Replace the reference item?',
  replaceWarning: 'This will replace item A with the current weapon and unpin it. Item B will be kept.',
  replace: 'Replace item',
  invalidItem: 'Check the item details.',
  itemHint: 'Inspect one item to see its stats. Inspect both to compare them.',
  itemClass: 'Item class',
  rarity: 'Rarity',
  loadingItem: 'Loading item…',
  rarities: { normal: 'Normal', magic: 'Magic', rare: 'Rare', unique: 'Unique' },
  properties: 'Properties',
  requirements: 'Requirements',
  modifiers: 'Modifiers',
  other: 'Other details',
  missingItemClass: 'Paste the full item text, including the Item Class or Clase de objeto line.',
  incompleteItem: 'The item has no details. Copy the full item text in Path of Exile 2.',
  multipleItems: 'Paste one item at a time.',
  itemSample: `Item Class: Rings
Rarity: Rare
Storm Loop
Ruby Ring
--------
Requires: Level 45
--------
Item Level: 68
--------
+25% to Fire Resistance (implicit)
--------
+80 to maximum Life
+32% to Cold Resistance
+12 to Strength`,
  title: 'Weapon DPS Calculator | Path of Exile 2',
  description: 'Calculate weapon DPS in Path of Exile 2 from copied item stats. See physical, elemental and chaos damage and revisit your recent weapons.',
  headingBefore: '',
  headingAfter: 'Calculator',
  subtitle: 'Calculate your weapon’s damage per second.',
  guide: 'How to use',
  close: 'Close',
  guideCopy: 'Hover over a weapon in Path of Exile 2 and press Ctrl + C.',
  guidePaste: 'Use Paste or Ctrl + V to enter the full weapon text, including Item Class. English and Spanish item text are both supported.',
  guideCalculate: 'Click Calculate DPS or press Ctrl + Enter (⌘ + Enter on Mac).',
  guideHistory: 'History keeps up to 25 distinct weapons in this browser. Select a weapon to load it again.',
  guideFormula: 'For each damage type, we multiply the average damage by the weapon’s attacks per second. When the game groups elemental damage, we use the labels or match each range to a modifier where possible.',
  weaponStats: 'Weapon stats',
  paste: 'Paste',
  example: 'Example',
  placeholder: 'Paste the full weapon text in English or Spanish…',
  calculate: 'Calculate DPS',
  calculateTitle: 'Calculate DPS (Ctrl or ⌘ + Enter)',
  clear: 'Clear',
  results: 'Results',
  noResults: 'No results yet',
  resultsHint: 'Paste your weapon stats and click Calculate DPS.',
  totalDps: 'Total DPS',
  elementalDps: 'Elemental DPS',
  attacks: 'attacks/s',
  estimatedSpeed: '1 attack/s (estimated)',
  unnamed: 'Unnamed Item',
  magic: 'Magic Item',
  damage: {
    physical: 'Physical', fire: 'Fire', cold: 'Cold', lightning: 'Lightning', chaos: 'Chaos', elemental: 'Elemental'
  },
  history: 'History',
  clearHistory: 'Clear history',
  confirmClear: 'Clear history?',
  clearWarning: 'This will delete all calculations saved in this browser.',
  cancel: 'Cancel',
  removed: 'Weapon removed from history.',
  remove: 'Remove from history',
  undo: 'Undo',
  emptyHistory: 'Your calculations will appear here.',
  duplicate: 'This weapon is already in your history.',
  temporary: 'History is only available for this session.',
  storageError: 'Could not update the history saved in this browser.',
  clipboardEmpty: 'Your clipboard is empty. Copy a weapon in Path of Exile 2 first.',
  clipboardDenied: 'Paste manually with Ctrl + V or ⌘ + V.',
  invalidWeapon: 'Check the weapon stats.',
  missingClass: 'Paste the full weapon text, including the Item Class or Clase de objeto line.',
  multipleWeapons: 'Paste one weapon at a time.',
  unsupported: 'Only weapons are supported. Paste a weapon from Path of Exile 2.',
  missingDamage: 'Include at least one weapon damage range.',
  missingSpeed: 'Include the weapon’s Attacks per Second stat with a positive value, such as 1.35.',
  repeatedSpeed: 'The Attacks per Second stat appears twice. Paste one weapon at a time.',
  invalidValues: 'Check the weapon’s damage values.',
  invalidRange: (type: string) => `Check the ${type} Damage range. Use a minimum and maximum, such as 12-24.`,
  repeatedDamage: (type: string) => `The ${type} Damage stat appears twice. Paste one weapon at a time.`,
  sample: `Item Class: Two Hand Maces
Rarity: Rare
Storm Crusher
Greatmace
--------
Physical Damage: 85-142 (augmented)
Elemental Damage: 12-24, 6-40 (augmented)
Attacks per Second: 1.35
--------
Adds 12 to 24 Fire Damage
Adds 6 to 40 Lightning Damage`
}
