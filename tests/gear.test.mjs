import test from 'node:test'
import assert from 'node:assert/strict'
import { accepts, emptyGear, simulateGear, slots } from '../src/lib/gear.ts'
import { decodeGear, encodeGear } from '../src/lib/gear-file.ts'
import { exampleGear } from '../src/lib/gear-example.ts'
import { readItem } from '../src/lib/item.ts'

const item = (category, stats) => readItem(`Item Class: ${category}\n--------\n${stats}`)
const weapon = (category, damage = '10-20') => item(category, `Physical Damage: ${damage}\nAttacks per Second: 2`)

test('all slots accept the bilingual examples, with separate weapon pairs and shared gear', () => {
  const gear = exampleGear()
  assert.equal(slots.length, 17)
  for (const [slot, piece] of Object.entries(gear.items)) assert.ok(accepts(slot, piece))
  assert.equal(accepts('ring1', readItem('Clase de objeto: Anillos\n+80 a la vida máxima')), true)
  assert.equal(accepts('ring2', gear.items.ring1), true)
  assert.equal(accepts('boots', gear.items.ring1), false)
  assert.equal(accepts('off1', gear.items.main1), false)
  assert.equal(accepts('main2', gear.items.off2), false)
  const first = simulateGear(gear)
  assert.equal(first.weapons[0].dps, 175)
  assert.equal(first.totals.get('fireResistance').value, 60)
  gear.active = 2
  const second = simulateGear(gear)
  assert.equal(second.weapons[0].dps, 261.9)
  assert.equal(second.totals.get('fireResistance').value, 40)
  assert.equal(second.totals.get('life').value, first.totals.get('life').value)
  assert.equal(second.requirements.has('level'), false)
})

test('incompatible off-hand items remain in place but stop contributing until the conflict is resolved', () => {
  const gear = exampleGear()
  const quiver = gear.items.off1
  gear.items.main1 = weapon('Two Hand Maces')
  const result = simulateGear(gear)
  assert.equal(result.conflicts.off1, 'needsBow')
  assert.equal(result.totals.get('fireResistance').value, 40)
  assert.equal(gear.items.off1, quiver)
  gear.items.main1 = weapon('Bows')
  assert.equal(simulateGear(gear).totals.get('fireResistance').value, 60)
  gear.items.off1 = item('Shields', 'Armour: 50')
  assert.equal(simulateGear(gear).conflicts.off1, 'twoHands')
  gear.items.main1 = weapon('Daggers')
  gear.items.off1 = weapon('One Hand Maces', '30-40')
  assert.deepEqual(simulateGear(gear).weapons.map(w => w.dps), [30, 70])
  gear.items.main1 = weapon('Spears')
  assert.equal(simulateGear(gear).conflicts.off1, 'noDual')
})

test('belt changes limit charms and activation effects never become permanent stats', () => {
  const gear = emptyGear()
  gear.items.charm1 = item('Charms', '+100 to maximum Life')
  gear.items.charm2 = item('Charms', '+50% to Fire Resistance')
  gear.items.charm3 = item('Charms', 'Used when you are Frozen')
  assert.equal(simulateGear(gear).effects.length, 0)
  gear.items.belt = readItem('Clase de objeto: Cinturones\nTiene 2 espacios para viales')
  assert.equal(simulateGear(gear).conflicts.charm3, 'noCharmSlot')
  gear.items.belt = item('Belts', 'Has 2(1-2) Charm Slots (implicit)\n+1 to Charm Slots')
  const result = simulateGear(gear)
  assert.equal(result.capacity, 3)
  assert.equal(result.effects.length, 3)
  assert.equal(result.totals.size, 0)
  delete gear.items.belt
  assert.equal(simulateGear(gear).capacity, 0)
})

test('flat values are additive, requirements use the maximum and local modifiers are not reapplied', () => {
  const gear = emptyGear()
  gear.items.ring1 = item('Rings', '+60 to maximum Life\n+10% to all Elemental Resistances\n+5 to all Attributes')
  gear.items.ring2 = item('Rings', '+90 to maximum Life\n+10% to Chaos Resistance')
  gear.items.boots = item('Boots', 'Armour: 120 (augmented)\n--------\nRequires: Level 35, 30 Str\n--------\n+20 to Armour\n+40 to maximum Life')
  gear.items.body = item('Body Armours', 'Armour: 450\n--------\nRequires: Level 40, 25 Str\n--------\n20% increased Armour')
  const { totals, requirements, effects } = simulateGear(gear)
  assert.equal(totals.get('armour').value, 570)
  assert.equal(totals.get('life').value, 190)
  assert.equal(totals.get('life').parts.length, 3)
  assert.equal(totals.get('fireResistance').value, 10)
  assert.equal(totals.get('chaosResistance').value, 10)
  assert.equal(totals.get('dexterity').value, 5)
  assert.equal(requirements.get('level').value, 40)
  assert.equal(requirements.get('strength').value, 30)
  assert.equal(effects.find(row => row.slot === 'body').fields[0].raw, '20% increased Armour')
})

test('versioned exports reconstruct both pairs, inputs and raw text and reject invalid files', () => {
  const gear = exampleGear()
  gear.profile = { level: 50, fireResistance: 75 }
  gear.active = 2
  const json = encodeGear(gear)
  assert.deepEqual(decodeGear(json), gear)
  for (const patch of [
    { version: 2 }, { active: 3 }, { items: { ring1: gear.items.boots.data } },
    { items: { unknown: 'invalid' } }, { profile: { level: -1 } }, { profile: { strength: '1' } }
  ]) assert.throws(() => decodeGear(JSON.stringify({ ...JSON.parse(json), ...patch })))
})
