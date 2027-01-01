import assert from 'node:assert/strict'
import test from 'node:test'
import { compareItems, costPerGain } from '../src/lib/comparison.ts'
import { readItem } from '../src/lib/item.ts'
import { messages } from '../src/i18n/index.ts'

const compare = (a, b) => compareItems(readItem(a), readItem(b))
const bow = stats => `Item Class: Bows\n--------\n${stats}`
const ring = stats => `Item Class: Rings\n--------\n${stats}`

test('paired modifiers retain units and scope when compared across languages', () => {
  const a = ring('+12% to Fire and Cold Resistances (implicit)\n+8 to Strength and Dexterity')
  const b = 'Clase de objeto: Anillos\n+16% a las resistencias al fuego y al hielo (implícito)\n+10 a la fuerza y a la destreza'
  const { rows } = compare(a, b)
  const mods = rows.filter(row => row.group === 'modifiers')
  assert.deepEqual(mods.map(row => [row.id, row.change, row.a.percent]), [
    ['fireResistance', 4, true], ['coldResistance', 4, true], ['strength', 2, false], ['dexterity', 2, false]
  ])
})

test('compares DPS and damage ranges across languages in both directions', () => {
  const a = bow('Physical Damage: 100-300\nAttacks per Second: 1')
  const b = 'Clase de objeto: Arcos\n--------\nDaño físico: 100-320\nDaño de fuego: 10-30\nAtaques por segundo: 1'
  const { rows } = compare(a, b)
  const total = rows.find(row => row.id === 'totalDps')
  assert.deepEqual([total.a.value, total.b.value, total.change, total.relative], [200, 230, 30, 15])
  assert.equal(compare(b, a).rows.find(row => row.id === 'totalDps').change, -30)
  assert.equal(rows.find(row => row.id === 'fire').change, 20)
  assert.equal(rows.find(row => row.id === 'fire').relative, undefined)
  assert.deepEqual(rows.find(row => row.id === 'damage.physical').rangeChange, [0, 20])
})

test('aligns reordered stats and requirements, compares percentage points and preserves exclusive effects', () => {
  const a = ring('Requires: Level 45, 30 Str\n--------\n+35% to Fire Resistance\n+80 to maximum Life')
  const b = 'Clase de objeto: Anillos\n--------\nRequisitos:\nFue: 30\nNivel: 50\n--------\n+96 a la vida máxima\n+22% a la resistencia al fuego\nEfecto exclusivo'
  const { rows } = compare(a, b)
  const resistance = rows.find(row => row.id === 'fireResistance')
  assert.equal(resistance.change, -13)
  assert.equal(resistance.a.percent, true)
  assert.equal(resistance.relative, undefined)
  assert.equal(rows.find(row => row.id === 'life').relative, 20)
  assert.equal(rows.find(row => row.id === 'strength').different, false)
  assert.equal(rows.find(row => row.id === 'level').change, 5)
  assert.equal(rows.find(row => row.id === 'itemClass').different, false)
  const exclusive = rows.find(row => row.b?.raw === 'Efecto exclusivo')
  assert.equal(exclusive.a, undefined)
  assert.equal(exclusive.different, true)
  assert.ok(!rows.some(row => row.group === 'dps'))
})

test('zero, missing values and unknown text stay distinct within the same class', () => {
  const { rows } = compare('Item Class: Helmets\nArmour: 0\nEvasion Rating: 7', 'Item Class: Helmets\nArmour: 35\nNew property: 25')
  const armour = rows.find(row => row.id === 'armour')
  assert.equal(armour.change, 35)
  assert.equal(armour.relative, undefined)
  const evasion = rows.find(row => row.id === 'evasion')
  assert.equal(evasion.b, undefined)
  assert.equal(evasion.change, undefined)
  assert.ok(rows.some(row => row.b?.raw === 'New property: 25'))
})

test('different classes block comparisons only when both items are present', () => {
  const dagger = readItem('Item Class: Daggers\nPhysical Damage: 10-20\nAttacks per Second: 2')
  const boots = readItem('Clase de objeto: Botas\nArmadura: 50')
  for (const [a, b] of [[dagger, boots], [boots, dagger], [dagger, readItem(bow('Physical Damage: 10-20'))]]) {
    const result = compareItems(a, b)
    assert.equal(result.incompatible, true)
    assert.deepEqual(result.rows, [])
    assert.deepEqual(result.errors, {})
  }
  assert.equal(compareItems(dagger).rows.find(row => row.id === 'totalDps').a.value, 30)
  assert.equal(compareItems(undefined, boots).rows.find(row => row.id === 'armour').b.value, 50)
})

test('translated classes and aliases match, while unknown classes require the same normalized name', () => {
  assert.equal(compare('Item Class: Helmets\nArmour: 30', 'Clase de objeto: Cascos\nArmadura: 50').incompatible, false)
  assert.equal(compare('Item Class: Focus\nEnergy Shield: 30', 'Item Class: Foci\nEnergy Shield: 50').incompatible, false)
  assert.equal(compare('Item Class: New Class\nValue: 10', 'Item Class: NEW   CLASS\nValue: 20').incompatible, false)
  assert.equal(compare('Item Class: New Class\nValue: 10', 'Item Class: Other Class\nValue: 20').incompatible, true)
})

test('repeated rolls are matched by value first and modifiers with different scopes stay separate', () => {
  const a = ring('+12 to Strength\n+20 to Strength\n+8% increased Attack Speed (local)')
  const b = ring('+20 to Strength\n+12 to Strength\n+8% increased Attack Speed (global)\nAdds 3 to 7 Fire Damage if you have a Shield')
  const { rows } = compare(a, b)
  assert.ok(rows.filter(row => row.id === 'strength').every(row => !row.different))
  assert.equal(rows.filter(row => row.id === 'attackSpeed').length, 2)
  assert.ok(rows.some(row => !row.id && row.b?.raw.includes('Shield')))
})

test('compares labelled elemental ranges without adding modifier damage twice', () => {
  const a = bow('Elemental Damage: 10-20 (fire), 5-15 (cold)\nAttacks per Second: 2\n--------\nAdds 10 to 20 Fire Damage')
  const b = bow('Cold Damage: 5-15\nFire Damage: 10-20\nAttacks per Second: 2')
  const { rows } = compare(a, b)
  assert.equal(rows.find(row => row.id === 'totalDps').a.value, 50)
  assert.equal(rows.find(row => row.id === 'damage.fire').different, false)
  assert.equal(rows.find(row => row.id === 'damage.cold').different, false)
})

test('retains readable fields if a weapon lacks speed and never compares DPS with a non-weapon', () => {
  const a = readItem(bow('Physical Damage: 10-20'))
  const b = readItem(bow('Physical Damage: 20-40\nAttacks per Second: 1'))
  const { rows, errors } = compareItems(a, b, messages.es)
  assert.equal(errors.A, messages.es.missingSpeed)
  assert.equal(rows.find(row => row.id === 'totalDps').change, undefined)
  assert.deepEqual(rows.find(row => row.id === 'damage.physical').rangeChange, [10, 20])
  assert.ok(!compareItems(b, readItem(ring('+20 to Strength'))).rows.some(row => row.group === 'dps'))
})

test('manual price applies only to positive gains in total DPS and resistance', () => {
  const { rows } = compare(
    bow('Physical Damage: 100-300\nAttacks per Second: 1\n--------\n+22% to Fire Resistance\n+30% to Cold Resistance'),
    bow('Physical Damage: 100-360\nAttacks per Second: 1\n--------\n+35% to Fire Resistance\n+28% to Cold Resistance')
  )
  const cost = (id, price) => costPerGain(rows.find(row => row.id === id), price)
  assert.equal(cost('totalDps', 30), 10)
  assert.equal(cost('fireResistance', 26), 2)
  assert.equal(cost('coldResistance', 20), undefined)
  assert.equal(cost('physical', 20), undefined)
  assert.equal(cost('totalDps', -5), undefined)
  assert.equal(cost('totalDps', 0), 0)
})

test('global modifiers never assign an element to an unidentified roll', () => {
  const weapon = bow('Elemental Damage: 10-20\nAttacks per Second: 2\n--------\nAdds 10 to 20 Fire Damage (global)')
  const { rows } = compare(weapon, weapon)
  assert.equal(rows.find(row => row.id === 'elemental').a.value, 30)
  assert.equal(rows.find(row => row.id === 'fire'), undefined)
  assert.equal(rows.find(row => row.id === 'addedDamage.fire').a.scope, 'global')
  assert.equal(rows.find(row => row.id === 'damage.elemental').different, false)
})

test('an inferred elemental roll matches its labelled equivalent without counting it twice', () => {
  const a = bow('Elemental Damage: 10-20\nAttacks per Second: 2\n--------\nAdds 10 to 20 Fire Damage')
  const b = bow('Fire Damage: 10-20\nAttacks per Second: 2')
  const { rows } = compare(a, b)
  assert.equal(rows.find(row => row.id === 'damage.fire').different, false)
  assert.equal(rows.find(row => row.id === 'totalDps').a.value, 30)
  assert.equal(rows.find(row => row.id === 'totalDps').change, 0)
})

test('an invalid damage line does not hide other damage properties', () => {
  const a = bow('Physical Damage: unknown\nFire Damage: 10-20\nAttacks per Second: 2')
  const b = bow('Physical Damage: 20-40\nFire Damage: 10-20\nAttacks per Second: 2')
  const { rows, errors } = compare(a, b)
  assert.ok(errors.A)
  assert.equal(rows.find(row => row.id === 'damage.physical').a.raw, 'Physical Damage: unknown')
  assert.equal(rows.find(row => row.id === 'damage.fire').different, false)
})
