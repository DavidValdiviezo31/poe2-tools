import assert from 'node:assert/strict'
import test from 'node:test'
import { readItem } from '../src/lib/item.ts'
import { compareItems } from '../src/lib/comparison.ts'

const compare = (a, b) => compareItems(readItem(a), readItem(b)).rows
const ring = stats => `Item Class: Rings\n--------\n${stats}`

test('flask rolls from the report align by meaning instead of full text', () => {
  const a = `Item Class: Life Flasks
--------
Recovers 1281 (augmented) Life over 5 Seconds
Currently has 0 Charges
--------
64(61-65)% increased Amount Recovered`
  const b = `Item Class: Life Flasks
--------
Recovers 1555 (augmented) Life over 3 Seconds
Currently has 75 Charges
--------
69(66-70)% increased Amount Recovered`
  const rows = compare(a, b).filter(row => row.different)
  assert.deepEqual(rows.map(row => [row.id, row.a.value, row.b.value, row.change]), [
    ['lifeRecovered', 1281, 1555, 274],
    ['recoveryDuration', 5, 3, -2],
    ['currentCharges', 0, 75, 75],
    ['amountRecovered', 64, 69, 5]
  ])
  assert.equal(rows[2].relative, undefined)
  assert.equal(rows[3].a.percent, true)
  assert.equal(rows[3].a.raw, '64(61-65)% increased Amount Recovered')
})

test('mana flasks match across languages, including charge capacity, use cost and decimal duration', () => {
  const a = `Item Class: Mana Flasks
--------
Recovers 1 200 Mana over 3.5 Seconds
Consumes 10 of 75 Charges on use
Currently has 0 Charges
--------
50% increased Amount Recovered
15% reduced Charges per use`
  const b = `Clase de objeto: Frascos de maná
--------
Actualmente tiene 40 cargas
Consume 8 de 80 cargas cuando lo usas
Recupera 1 400 (aumentado) de maná en 2,5 segundos
--------
Cargas reducidas un 20% por cada uso
Cantidad recuperada aumentada un 60(55-65)%`
  const rows = compare(a, b).filter(row => row.different)
  assert.deepEqual(rows.map(row => [row.id, row.change]), [
    ['manaRecovered', 200], ['recoveryDuration', -1], ['chargesPerUse', -2],
    ['maxCharges', 5], ['currentCharges', 40], ['amountRecovered', 10], ['chargesPerUse', -5]
  ])
  assert.equal(rows[2].a.percent, undefined)
  assert.equal(rows[6].a.percent, true)
})

test('unknown effects compare each numeric slot without discarding the original wording', () => {
  const a = ring('Adds 2-5 Damage to Spells\n10% chance to gain 2 Spirit for 3 seconds\nUnknown stat: 10')
  const b = ring('Unknown stat: 25\n15% chance to gain 3 Spirit for 2 seconds\nAdds 3–9 Damage to Spells')
  const changes = compare(a, b).filter(row => row.different)
  assert.deepEqual(changes.map(row => row.rollChanges.map(roll => roll.value)), [[1, 4], [5, 1, -1], [15]])
  assert.equal(changes[1].rollChanges[0].percent, true)
  assert.equal(changes[1].a.raw, '10% chance to gain 2 Spirit for 3 seconds')
})

test('scope, conditions, units and different effects are never matched just because numbers agree', () => {
  const a = ring('10% increased Damage while Moving\n+3 to Maximum Charges (implicit)\n+5% to an Unknown Stat')
  const b = ring('10% increased Damage while Stationary\n+3 to Maximum Charges\n+5 to an Unknown Stat')
  const changes = compare(a, b).filter(row => row.different)
  assert.equal(changes.length, 6)
  assert.ok(changes.every(row => !row.a || !row.b))
})

test('identical values ignore advanced roll bounds and repeated effects match by value first', () => {
  const a = ring('25(20-30)% chance to Bleed\n15% chance to Bleed\n10% chance to Bleed')
  const b = ring('10% chance to Bleed\n25(21-28)% chance to Bleed\n20% chance to Bleed')
  const changes = compare(a, b).filter(row => row.different)
  assert.equal(changes.length, 1)
  assert.deepEqual(changes[0].rollChanges, [{ value: 5, percent: true }])
})

test('translated stat modifiers and fractional quantities align on other item classes', () => {
  const rows = compare(
    'Item Class: Boots\nArmour: 100\n20% increased Armour\n25% increased Movement Speed',
    'Clase de objeto: Botas\nArmadura: 120\nArmadura aumentada un 24%\nVelocidad de movimiento aumentada un 30%'
  )
  assert.deepEqual(rows.filter(row => row.different).map(row => row.change), [20, 4, 5])
  const stack = compare('Item Class: Stackable Currency\nStack Size: 2/10', 'Item Class: Stackable Currency\nStack Size: 6/10')
  assert.deepEqual(stack.find(row => row.id === 'stackSize').rollChanges.map(roll => roll.value), [4, 0])
})

test('singular and plural quantities match without merging different conditions', () => {
  const a = ring('Gain 1 Charge every 2 Seconds while Moving\nGain 2 Charges while Stationary')
  const b = ring('Gain 3 Charges every 1 Second while Moving\nGain 3 Charges while Stationary')
  const rows = compare(a, b).filter(row => row.different)
  assert.deepEqual(rows.map(row => row.rollChanges.map(roll => roll.value)), [[2, -1], [1]])
})
