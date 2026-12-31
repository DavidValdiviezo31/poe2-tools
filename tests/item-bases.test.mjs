import assert from 'node:assert/strict'
import test from 'node:test'
import { findBase } from '../src/lib/item-bases.ts'
import { readItem } from '../src/lib/item.ts'
import { messages } from '../src/i18n/index.ts'

test('English and Spanish bases resolve to the same image and identifier', () => {
  const en = findBase(readItem(messages.en.itemSample))
  const es = findBase(readItem(messages.es.itemSample))
  assert.equal(en.id, 'Ruby Ring')
  assert.equal(en.es, 'Anillo de rubí')
  assert.deepEqual(es, en)
  assert.match(en.image, /^https:\/\/cdn\.poe2db\.tw\/image\/.+\.webp$/)
  assert.notEqual(findBase(readItem(messages.es.candidateSample)).image, en.image)
})

test('resolves a magic item by its longest base name within the correct class', () => {
  const magic = readItem('Item Class: Bows\nRarity: Magic\nVicious Snakewood Shortbow of the Fox')
  assert.equal(findBase(magic).id, 'Snakewood Shortbow')
  assert.equal(findBase(readItem('Item Class: Rings\nRarity: Rare\nRuby Ring')), undefined)
  assert.equal(findBase(readItem('Item Class: Bows\nRarity: Normal\nRuby Ring')), undefined)
  assert.equal(findBase(readItem('Item Class: Unknown\nRarity: Normal\nRuby Ring')), undefined)
})

test('resolves bases beyond equipment without using pasted text as a URL', () => {
  const orb = findBase(readItem('Clase de objeto: Objetos monetarios\nOrbe de caos'))
  assert.equal(orb.id, 'Chaos Orb')
  assert.equal(findBase(readItem('Item Class: Skill Gems\nFireball')).es, 'Bola de fuego')
  assert.equal(findBase(readItem('Item Class: Rings\nhttps://example.org/missing.webp')), undefined)
})
