export const en = {
  language: 'English',
  languageLabel: 'Language',
  tools: 'Tools',
  homeTitle: 'PoE2 Tools | Path of Exile 2',
  homeDescription: 'Calculate weapon DPS and inspect item stats in Path of Exile 2 using copied text in English or Spanish.',
  homeSubtitle: 'Copy an item in game with Ctrl + C, then paste it into a tool.',
  dpsCard: 'DPS Calculator',
  dpsTab: 'DPS',
  itemCard: 'Item Reader',
  items: 'Items',
  itemTitle: 'Item Reader | Path of Exile 2',
  itemDescription: 'Inspect the properties, requirements and modifiers of a Path of Exile 2 item in English or Spanish.',
  itemHeading: 'Item',
  itemHeadingBefore: '',
  itemHeadingAfter: 'Reader',
  itemSubtitle: 'Inspect the stats and modifiers of any item.',
  itemGuideCopy: 'Hover over an item in Path of Exile 2 and press Ctrl + C.',
  itemGuidePaste: 'Paste the full item text, including Item Class, in English or Spanish.',
  itemGuideInspect: 'Click Inspect item or press Ctrl + Enter (⌘ + Enter on Mac).',
  itemGuideReference: 'This item is your reference. You can also send a weapon here from DPS.',
  itemGuideDetails: 'The reader groups properties, requirements and modifiers. It preserves the original wording of the game.',
  itemStats: 'Item stats',
  itemPlaceholder: 'Paste the full item text in English or Spanish…',
  inspect: 'Inspect item',
  inspectTitle: 'Inspect item (Ctrl or ⌘ + Enter)',
  reference: 'Reference item',
  sendItem: 'Open in Items',
  transferError: 'Session storage is unavailable. Copy the text and paste it in Items.',
  replaceItem: 'Replace the reference item?',
  replaceWarning: 'This will replace the text in Items with the current weapon.',
  replace: 'Replace item',
  invalidItem: 'Check the item details.',
  itemHint: 'Paste an item to see its details here.',
  itemClass: 'Item class',
  rarity: 'Rarity',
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
    physical: 'Physical', fire: 'Fire', cold: 'Cold', lightning: 'Lightning', chaos: 'Chaos', elemental: 'Elemental',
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
Great Mace
--------
Physical Damage: 85-142 (augmented)
Elemental Damage: 12-24, 6-40 (augmented)
Attacks per Second: 1.35
--------
Adds 12 to 24 Fire Damage
Adds 6 to 40 Lightning Damage`,
};
