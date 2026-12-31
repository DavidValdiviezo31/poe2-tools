import assert from 'node:assert/strict';
import test from 'node:test';
import { calculate } from '../src/lib/dps.ts';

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
