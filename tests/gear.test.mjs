import test from 'node:test'
import assert from 'node:assert/strict'
import { accepts, checkProfile, emptyGear, simulateGear, slots } from '../src/lib/gear.ts'
import { decodeGear, encodeGear } from '../src/lib/gear-file.ts'
import { exampleGear } from '../src/lib/gear-example.ts'
import { compareGear } from '../src/lib/gear-comparison.ts'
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

test('paired rolls contribute once per stat and contextual bonuses stay separate', () => {
  const gear = emptyGear()
  gear.items.ring1 = item('Rings', '+12(10-15)% to Fire and Cold Resistances (implicit)\n+8 to Strength and Dexterity\n+5% to Fire and Cold Resistances per Equipped Item')
  gear.items.ring2 = readItem('Clase de objeto: Anillos\n+10% a las resistencias al hielo y al rayo\n+7 a la fuerza y a la inteligencia')
  gear.items.amulet = item('Amulets', '+4 to all Attributes\n-5% to all Elemental Resistances\nRequires: Level 35, 50 Str')
  gear.profile = { level: 30, strength: 25, chaosResistance: 75 }
  const result = simulateGear(gear)
  const value = id => result.totals.get(id)?.value
  assert.deepEqual(['fireResistance', 'coldResistance', 'lightningResistance'].map(value), [7, 17, 5])
  assert.deepEqual(['strength', 'dexterity', 'intelligence'].map(value), [19, 12, 11])
  assert.equal(result.effects[0].fields[0].raw, '+5% to Fire and Cold Resistances per Equipped Item')
  const checks = checkProfile(gear.profile, result)
  assert.deepEqual(checks.get('strength'), { available: 44, target: 50 })
  assert.deepEqual(checks.get('chaosResistance'), { available: 0, target: 75 })
  assert.equal(result.totals.has('chaosResistance'), false)
  assert.deepEqual(checks.get('level'), { available: 30, target: 35 })
})

test('extra charm slots use active equipment, respect the cap and exclude triggered bonuses', () => {
  const gear = emptyGear()
  gear.items.belt = item('Belts', 'Has 1 Charm Slot\nHas +1 Charm Slot')
  gear.items.body = item('Body Armours', '+2 Charm Slots')
  gear.items.charm3 = item('Charms', '+1 to Charm Slots')
  assert.equal(simulateGear(gear).capacity, 3)
  delete gear.items.body
  assert.equal(simulateGear(gear).capacity, 2)
  assert.equal(simulateGear(gear).conflicts.charm3, 'noCharmSlot')
  gear.items.helmet = readItem('Clase de objeto: Cascos\n+1 a las ranuras de viales')
  assert.equal(simulateGear(gear).capacity, 3)
  delete gear.items.belt
  assert.equal(simulateGear(gear).capacity, 0)
})

test('weapon restrictions and spirit apply independently to each pair', () => {
  const gear = emptyGear()
  gear.items.main1 = weapon('Claws')
  gear.items.off1 = item('Shields', 'Armour: 50')
  gear.items.main2 = weapon('Flails')
  gear.items.off2 = weapon('Daggers')
  const invalid = simulateGear(gear)
  assert.deepEqual(invalid.conflicts, { off1: 'claws', off2: 'noDual' })
  assert.equal(invalid.totals.has('armour'), false)
  gear.items.off1 = weapon('Claws')
  gear.items.off2 = item('Sceptres', 'Spirit: 100')
  assert.equal(simulateGear(gear).weapons.length, 2)
  assert.equal(simulateGear(gear).totals.has('spirit'), false)
  gear.active = 2
  assert.equal(simulateGear(gear).totals.get('spirit').value, 100)
  assert.equal(simulateGear(gear).weapons.length, 1)
})

test('cloned sets start equal and changes in B leave the original equipment and profile intact', () => {
  const a = exampleGear()
  a.profile = { level: 45, fireResistance: 75 }
  const b = structuredClone(a)
  const same = compareGear(a, b)
  assert.ok(same.rows.every(row => !row.different && row.delta === 0))
  assert.ok([...same.effects, ...same.pieces].every(row => !row.different))
  b.items.ring1 = item('Rings', '+90 to maximum Life')
  b.items.boots = readItem('Clase de objeto: Botas\n+25 a la vida máxima')
  b.profile.fireResistance = 80
  const result = compareGear(a, b)
  const life = result.rows.find(row => row.id === 'life')
  assert.equal(life.delta, 15)
  assert.deepEqual(life.a.parts.filter(part => part.slot === 'ring1' || part.slot === 'boots').map(part => part.value), [40, 60])
  assert.deepEqual(life.b.parts.filter(part => part.slot === 'ring1' || part.slot === 'boots').map(part => part.value), [25, 90])
  assert.equal(a.profile.fireResistance, 75)
  assert.deepEqual(result.pieces.filter(piece => piece.different).map(piece => piece.slot), ['boots', 'ring1'])
  const fire = result.rows.find(row => row.id === 'fireResistance')
  assert.equal(fire.delta, -28)
  assert.equal(fire.a.check.target, 75)
  assert.equal(fire.b.check.target, 80)
})

test('set comparison matches active hands across pairs and excludes conflicting gear', () => {
  const a = exampleGear()
  const b = structuredClone(a)
  b.active = 2
  b.items.off2 = weapon('One Hand Maces')
  b.items.belt = item('Belts', 'Has 1 Charm Slot')
  b.items.charm2 = item('Charms', '+20% to Cold Resistance')
  const result = compareGear(a, b)
  const main = result.rows.find(row => row.id === 'main')
  assert.equal(main.a.weaponSlot, 'main1')
  assert.equal(main.b.weaponSlot, 'main2')
  assert.equal(main.delta, 86.9)
  const off = result.rows.find(row => row.id === 'off')
  assert.equal(off.a.value, undefined)
  assert.equal(off.b.value, 30)
  assert.equal(off.delta, undefined)
  assert.equal(result.rows.find(row => row.id === 'charmSlots').delta, -1)
  assert.equal(result.rows.find(row => row.id === 'coldResistance').delta, 0)
  assert.equal(result.conflicts.B.charm2, 'noCharmSlot')
  assert.equal(result.rows.find(row => row.id === 'level').b.value, undefined)
  b.items.main2 = item('Bows', 'Physical Damage: 15-30')
  const invalid = compareGear(a, b)
  assert.equal(invalid.conflicts.B.off2, 'twoHands')
  assert.equal(invalid.rows.find(row => row.id === 'main').delta, undefined)
  assert.ok(invalid.rows.find(row => row.id === 'main').b.error)
  assert.equal(invalid.rows.some(row => row.id === 'off'), false)
})

test('equal totals retain per-slot changes and repeated rolls are summed only within their slot', () => {
  const a = emptyGear()
  a.items.ring1 = item('Rings', '+10 to maximum Life\n+40 to maximum Life\nRequires: Level 40, 20 Str')
  a.items.boots = item('Boots', '+30 to maximum Life\nRequires: Level 40, 15 Str')
  const b = structuredClone(a)
  b.items.ring1 = item('Rings', '+70 to maximum Life\nRequires: Level 40, 20 Str')
  b.items.boots = item('Boots', '+10 to maximum Life\nRequires: Level 35, 15 Str')
  b.profile.intelligence = 20
  const result = compareGear(a, b)
  const life = result.rows.find(row => row.id === 'life')
  assert.equal(life.delta, 0)
  assert.equal(life.different, true)
  assert.deepEqual(life.sources.map(({ slot, a, b }) => [slot, a, b]), [['boots', 30, 10], ['ring1', 50, 70]])
  const level = result.rows.find(row => row.id === 'level' && row.group === 'requirements')
  assert.equal(level.delta, 0)
  assert.equal(level.different, true)
  assert.equal(result.rows.find(row => row.id === 'intelligence').b.value, 20)
})

test('effects align by active hand, roll and language, keeping conditional values separate', () => {
  const a = emptyGear()
  a.items.lifeFlask = item('Life Flasks', 'Recovers 300 Life over 3 Seconds\nCurrently has 4 Charges\n+20% to Fire Resistance')
  a.items.main1 = item('Daggers', 'Physical Damage: 10-20\nAttacks per Second: 2\nCritical Hit Chance: 8%')
  const b = emptyGear()
  b.active = 2
  b.items.main2 = item('Daggers', 'Physical Damage: 10-20\nAttacks per Second: 2\nCritical Hit Chance: 9%')
  b.items.lifeFlask = readItem('Clase de objeto: Frascos de vida\n+20% a la resistencia al fuego\nActualmente tiene 4 cargas\nRecupera 350 de vida en 3 segundos')
  const result = compareGear(a, b)
  const flask = result.effects.find(row => row.slot === 'lifeFlask')
  assert.deepEqual(flask.fields.filter(field => field.different).map(field => [field.id, field.change]), [['lifeRecovered', 50]])
  assert.equal(result.effects.find(row => row.hand === 'main').fields[0].change, 1)
  assert.equal(result.rows.some(row => row.id === 'fireResistance'), false)
  assert.equal(result.rows.find(row => row.id === 'main').delta, 0)
  b.items.lifeFlask = item('Life Flasks', 'Currently has 4 Charges\n+20% to Fire Resistance\nRecovers 300 Life over 3 Seconds')
  assert.equal(compareGear(a, b).effects.find(row => row.slot === 'lifeFlask').different, false)
})

test('charm capacity reports its sources even when the cap hides the difference', () => {
  const a = emptyGear()
  a.items.belt = item('Belts', 'Has 2 Charm Slots\nHas +1 Charm Slot')
  const b = structuredClone(a)
  b.items.body = item('Body Armours', '+2 Charm Slots')
  const slots = compareGear(a, b).rows.find(row => row.id === 'charmSlots')
  assert.equal(slots.delta, 0)
  assert.equal(slots.different, true)
  assert.equal(slots.sources.find(source => source.slot === 'belt').a, 3)
  assert.equal(slots.sources.find(source => source.slot === 'body').b, 2)
})

test('missing weapon data stays distinct from a missing hand and never implies equal DPS', () => {
  const a = emptyGear()
  a.items.main1 = item('Daggers', 'Physical Damage: 10-20')
  const b = structuredClone(a)
  const same = compareGear(a, b)
  assert.equal(same.incomplete, true)
  assert.equal(same.rows[0].delta, undefined)
  assert.equal(same.rows[0].different, false)
  delete b.items.main1
  b.items.ring1 = item('Rings', '+20 to maximum Life')
  const missing = compareGear(a, b)
  assert.equal(missing.rows[0].different, true)
  assert.equal(missing.rows[0].delta, undefined)
})

test('versioned exports reconstruct both pairs, inputs and raw text and reject invalid files', () => {
  const gear = exampleGear()
  gear.name = 'Build A'
  gear.profile = { level: 50, fireResistance: 75 }
  gear.active = 2
  const json = encodeGear(gear)
  assert.deepEqual(decodeGear(json), gear)
  for (const patch of [
    { version: 2 }, { active: 3 }, { items: { ring1: gear.items.boots.data } },
    { items: { unknown: 'invalid' } }, { profile: { level: -1 } }, { profile: { strength: '1' } }
  ]) assert.throws(() => decodeGear(JSON.stringify({ ...JSON.parse(json), ...patch })))
})
