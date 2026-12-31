import { mkdir, writeFile } from 'node:fs/promises'
import { setTimeout as pause } from 'node:timers/promises'
import { english } from '../src/lib/item-text/en.ts'

// PoE2DB uses the same item link in both locales. Join by that link, not by row order.
const categories = Object.entries(english.classes).filter(([name]) => !['focus', 'shields'].includes(name))
const output = new URL('../src/data/', import.meta.url)

async function load (language, page) {
  const url = `https://poe2db.tw/${language}/${page}`
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) })
  if (!response.ok) throw new Error(`${url}: ${response.status}`)
  const html = await response.text()
  const items = new Map()
  const paths = new Map()
  for (const [, attrs, href, body] of html.matchAll(/<a ([^>]*?)href="([^"]+)"[^>]*>(.*?)<\/a>/g)) {
    const key = href.replace(/^\/(us|es|sp)\//, '')
    const image = body.match(/src="https:\/\/cdn\.poe2db\.tw\/image\/((?:Art\/2DItems|art\/2dart\/skillicons)\/[\w./-]+\.webp)"/)
    if (image) paths.set(key, image[1])
    const isGem = page.endsWith('_Gems') && /class="gem(?:item|_\w+)"/.test(attrs)
    const isCurrency = page === 'Stackable_Currency' && attrs.includes('item_currency StackableCurrency')
    if (!isGem && !isCurrency && !attrs.includes('class="whiteitem ')) continue
    const name = body.replace(/<[^>]+>/g, '').trim()
      .replaceAll('&amp;', '&').replaceAll('&#039;', "'").replaceAll('&quot;', '"')
    if (name) items.set(key, name)
  }
  return { items, paths }
}

const catalog = {}
for (const [name, id] of categories) {
  const page = name.split(' ').map(word => word[0].toUpperCase() + word.slice(1)).join('_')
  const [en, es] = await Promise.all([load('us', page), load('es', page)])
  const rows = []
  for (const [key, base] of en.items) {
    const path = en.paths.get(key)
    if (!path || path.includes('..')) continue
    if (id !== 'currency' && path.startsWith('Art/2DItems/Currency/')) continue
    const translated = es.items.get(key)
    rows.push([base, translated && translated !== base ? translated : '', path])
  }
  if (!rows.length) throw new Error(`No item images for ${page}`)
  catalog[id] = rows
  console.log(id, rows.length)
  await pause(300)
}
await mkdir(output, { recursive: true })
await writeFile(new URL('item-bases.json', output), JSON.stringify(catalog, null, 2) + '\n')
