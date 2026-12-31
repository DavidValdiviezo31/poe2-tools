import assert from 'node:assert/strict';
import test from 'node:test';
import { readItem } from '../src/lib/item.ts';
import { messages } from '../src/i18n/index.ts';

test('English and Spanish items share identifiers while keeping original lines', () => {
  const en = readItem(messages.en.itemSample, messages.es);
  const es = readItem(messages.es.itemSample, messages.en);
  assert.equal(en.classId, 'rings');
  assert.equal(es.classId, en.classId);
  assert.equal(en.isWeapon, false);
  assert.equal(es.rarityId, 'rare');
  assert.equal(es.base, 'Anillo de rubí');
  assert.equal(en.name, 'Storm Loop');
  assert.deepEqual(es.properties, [{ raw: 'Nivel de objeto: 68', id: 'itemLevel', value: 68 }]);
  assert.deepEqual(es.requirements.map(field => field.raw), ['Requiere: Nivel 45']);
  for (const item of [en, es]) {
    assert.deepEqual(item.modifiers.map(({ id, value }) => [id, value]), [
      ['fireResistance', 25], ['life', 80], ['coldResistance', 32], ['strength', 12],
    ]);
  }
});

test('keeps unknown properties and effects, distinguishes zero from absent', () => {
  const item = readItem(`Item Class: New item class
Rarity: Normal
New base
--------
Armour: 0
Unknown property: 70
--------
An unfamiliar effect
--------
Corrupted`);
  assert.equal(item.classId, undefined);
  assert.equal(item.base, 'New base');
  assert.equal(item.isWeapon, false);
  assert.equal(item.properties.find(field => field.id === 'armour').value, 0);
  assert.equal(item.properties.find(field => field.id === 'energyShield'), undefined);
  assert.deepEqual(item.other.map(field => field.raw), ['Unknown property: 70', 'Corrupted']);
  assert.deepEqual(item.modifiers, [{ raw: 'An unfamiliar effect' }]);
});

test('keeps requirements separate from properties in multiline blocks', () => {
  const item = readItem(`Clase de objeto: Armaduras corporales
Rareza: Raro
Manto de tormenta
Coraza
--------
Armadura: 225 (aumentada)
Escudo de energía: 30
--------
Requisitos:
Nivel: 44
Fue: 56
--------
Nivel de objeto: 67`);
  assert.equal(item.classId, 'bodyArmours');
  assert.deepEqual(item.requirements.map(field => field.raw), ['Requisitos:', 'Nivel: 44', 'Fue: 56']);
  assert.deepEqual(item.properties.map(field => field.value), [225, 30, 67]);
});

test('weapon stats keep raw values and identifiers without requiring DPS', () => {
  const item = readItem(`Clase de objeto: Arcos
Rareza: Mágico
Arco de hielo
--------
Daño físico: 20-40
Ataques por segundo: 1,5 (aumentado)`);
  assert.equal(item.isWeapon, true);
  assert.equal(item.base, '');
  assert.equal(item.properties[0].id, 'damage.physical');
  assert.equal(item.properties[1].value, 1.5);
  assert.equal(item.properties[1].raw, 'Ataques por segundo: 1,5 (aumentado)');
  assert.equal(readItem('Item Class: Wands\nRarity: Normal\nWand').isWeapon, true);
});

test('accepts one item only, with localized feedback', () => {
  assert.throws(() => readItem('Item Class:'), /Item Class/);
  assert.throws(() => readItem('Item Class: Rings\nRarity: Rare'), /no details/);
  assert.throws(() => readItem('Invalid text', messages.es), /Clase de objeto/);
  assert.throws(() => readItem(messages.en.sample + '\n' + messages.es.itemSample), /one item/);
});

test('inline requirements, shield families and advanced rolls retain equivalent values', () => {
  const en = readItem(`Item Class: Tower Shields
Rarity: Rare
Wall
Tower Shield
--------
Requires: Level 44, 50 Str, 35 Dex
--------
+75(70-80) to maximum Life
+32(30-34)% to Fire Resistance`);
  const es = readItem(`Clase de objeto: Escudos torre
Rareza: Raro
Muro
Escudo torre
--------
Requiere: Nivel 44, 50 Fue, 35 Des
--------
+75(70-80) a la vida máxima
+32(30-34)% a la resistencia al fuego`);
  for (const item of [en, es]) {
    assert.equal(item.classId, 'towerShields');
    assert.deepEqual(item.requirements[0].values, { level: 44, strength: 50, dexterity: 35 });
    assert.deepEqual(item.modifiers.map(({ id, value }) => [id, value]), [['life', 75], ['fireResistance', 32]]);
  }
});
