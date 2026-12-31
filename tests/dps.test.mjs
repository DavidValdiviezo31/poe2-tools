import assert from 'node:assert/strict';
import test from 'node:test';
import { calculate, calculateItem } from '../src/lib/dps.ts';
import { readItem } from '../src/lib/item.ts';
import { messages } from '../src/i18n/index.ts';

const weapon = (stats, itemClass = 'Bows') =>
  `Item Class: ${itemClass}\r\nRarity: Rare\r\nStorm Wind\r\nShort Bow\r\n--------\r\n${stats}`;

test('calculates decimal damage ranges without rounding intermediate results', () => {
  const result = calculate(weapon(`Physical Damage: 14.3-24.05
Fire Damage: 7.7-12.95 (fire)
Attacks per Second: 1.65`, 'Traps'));
  assert.ok(Math.abs(result.total - 48.675) < 1e-10);
  assert.ok(Math.abs(result.physical - 31.63875) < 1e-10);
  assert.ok(Math.abs(result.elemental - 17.03625) < 1e-10);
});

test('reads elemental labels in item text and excludes chaos from the elemental subtotal', () => {
  const result = calculate(weapon(`Physical Damage: 170-282 (augmented)
Elemental Damage: 76-146 (fire), 17-311 (lightning)
Cold Damage: 10-16 (cold)
Chaos Damage: 10-16 (chaos)
Attacks per Second: 1.75 (augmented)`, 'Quarterstaves'));
  assert.equal(result.elemental, 504);
  assert.equal(result.total, 922.25);
  assert.deepEqual(result.damage.map(part => part.type).sort(), ['chaos', 'cold', 'fire', 'lightning', 'physical']);
});

test('counts matching elemental ranges once per property, even with equal rolls', () => {
  const result = calculate(weapon(`Fire Damage: 10-20 (fire)
Elemental Damage: 10-20 (fire), 10-20, 3-7
Attacks per Second: 2
--------
Adds 10 to 20 Fire Damage
Adds 10 to 20 Cold Damage`));
  assert.equal(result.total, 70);
  assert.deepEqual(result.damage.map(part => part.type), ['fire', 'cold', 'elemental']);
});

test('rejects non-weapons, incomplete text, repeated properties and malformed numbers', () => {
  const stats = 'Physical Damage: 20-40\nAttacks per Second: 1.5';
  for (const itemClass of ['Rings', 'Quivers', 'Body Armours', 'Bows: Rings']) {
    assert.throws(() => calculate(weapon(stats, itemClass)), /Only weapons/);
  }
  assert.throws(() => calculate(stats), /Item Class/);
  assert.throws(() => calculate(weapon(stats) + '\n' + weapon(stats)), /one weapon/);
  assert.throws(() => calculate(weapon(stats + '\nPhysical Damage: 10-30')), /twice/);
  assert.throws(() => calculate(weapon(stats.replace('20-40', '40-20'))), /Physical Damage/);
  assert.throws(() => calculate(weapon(stats.replace('1.5', '1,5'))), /Attacks per Second/);
});

test('only a legacy entry may omit attack speed', () => {
  const data = weapon('Physical Damage: 20-40');
  assert.throws(() => calculate(data), /Attacks per Second/);
  assert.equal(calculate(data, true).total, 30);
  assert.equal(calculate(data, true).assumedSpeed, true);
});

test('weapon text and interface language are independent', () => {
  for (const ui of Object.values(messages)) {
    const english = calculate(messages.en.sample, false, ui);
    const spanish = calculate(messages.es.sample, false, ui);
    assert.deepEqual(spanish.damage, english.damage);
    assert.equal(spanish.total, english.total);
    assert.equal(spanish.name, 'Triturador de tormentas');
    assert.equal(english.name, 'Storm Crusher');
  }
});

test('Spanish decimal commas, grouped ranges, modifiers and magic rarity', () => {
  const result = calculate(`Clase de objeto: Bastones
Rareza: Mágico
Bastón de hielo
--------
Daño físico: 14,3-24,05 (aumentado)
Daño elemental: 7,7-12,95, 2-6 (fuego), 3-5 (rayo)
Daño de caos: 1-3 (caos)
Ataques por segundo: 1,65 (aumentado)
--------
Agrega de 7,7 a 12,95 de daño de hielo`);
  assert.equal(result.magic, true);
  assert.equal(result.aps, 1.65);
  assert.deepEqual(result.damage.map(part => part.type), ['physical', 'chaos', 'cold', 'fire', 'lightning']);
  assert.ok(Math.abs(result.total - 65.175) < 1e-10);
  assert.ok(Math.abs(result.elemental - 30.23625) < 1e-10);
});

test('Spanish weapon classes and localized validation', () => {
  const stats = 'Daño de hielo: 10-20 (hielo)\nAtaques por segundo: 1.5';
  for (const itemClass of ['Arcos', 'Mazas a una mano', 'Espadas a dos manos', 'Ballestas', 'Garras', 'Lanzas', 'Talismanes']) {
    assert.equal(calculate(`Clase de objeto: ${itemClass}\n${stats}`).total, 22.5);
  }
  assert.throws(() => calculate(`Clase de objeto: Anillos\n${stats}`, false, messages.es), /Solo se admiten armas/);
  assert.throws(() => calculate(weapon('Physical Damage: 20-40'), false, messages.es), /Ataques por segundo/);
  assert.throws(() => calculate(messages.en.sample + '\n' + messages.es.sample), /one weapon/);
});

test('Spanish range separators work with or without spaces', () => {
  for (const ranges of ['10-20,30-40', '10,5-19,5,30,5-39,5', '10,5-19,5, 30,5-39,5', '10-20, 30-40', '10-20,30.5-39.5']) {
    const result = calculate(`Clase de objeto: Arcos\nDaño elemental: ${ranges}\nAtaques por segundo: 1,5`);
    assert.equal(result.total, 75);
  }
});

test('a parsed weapon with a grouped thousands separator can be reused for DPS', () => {
  for (const space of [' ', '\u00a0', '\u202f']) {
    const data = weapon(`Physical Damage: 838-1${space}270 (augmented)
Attacks per Second: 1.90 (augmented)`, 'Quarterstaves');
    const item = readItem(data);
    assert.equal(item.properties[0].raw, `Physical Damage: 838-1${space}270 (augmented)`);
    assert.equal(calculateItem(item).total, 2002.6);
    assert.deepEqual(calculateItem(item), calculate(data));
  }
});

test('explicit elemental tags take precedence over identical unlabelled rolls', () => {
  const result = calculate(weapon(`Elemental Damage: 10-20, 10-20 (fire)
Fire Damage: 10-20 (fire)
Attacks per Second: 2
--------
Adds 10(8-12) to 20(18-22) Cold Damage`));
  assert.deepEqual(result.damage.map(part => part.type), ['fire', 'cold']);
  assert.equal(result.total, 60);
});

test('ambiguous rolls stay elemental and never add modifier damage twice', () => {
  const result = calculate(weapon(`Elemental Damage: 10-20
Attacks per Second: 2
--------
Adds 10 to 20 Fire Damage
Adds 10 to 20 Lightning Damage`));
  assert.equal(result.total, 30);
  assert.equal(result.damage[0].type, 'elemental');
});
