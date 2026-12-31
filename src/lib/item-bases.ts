import catalog from '../data/item-bases.json' with { type: 'json' }
import type { Item } from './item.ts'

const entries: Record<string, string[][]> = catalog
const normalize = (name: string) => name.normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ')

export function findBase (item: Pick<Item, 'classId' | 'base' | 'magic' | 'name'>) {
  if (!item.classId) return
  const families = item.classId === 'shields' ? ['towerShields', 'crestShields', 'targes', 'bucklers'] : [item.classId]
  const bases = families.flatMap(id => entries[id] ?? [])
  const name = normalize(item.base || (item.magic ? item.name : ''))
  if (!name) return
  let match: string[] | undefined
  let length = 0
  for (const entry of bases) {
    for (const label of entry.slice(0, 2)) {
      if (!label) continue
      const key = normalize(label)
      if (name === key) return baseInfo(entry)
      // Magic items can include an affix before or after the base name.
      if (!item.magic || item.base || !` ${name} `.includes(` ${key} `)) continue
      if (key.length > length) {
        length = key.length
        match = entry
      } else if (key.length === length && match !== entry) {
        match = undefined
      }
    }
  }
  if (match) return baseInfo(match)
}

function baseInfo ([en, es, path]: string[]) {
  return { id: en, en, es: es || en, image: `https://cdn.poe2db.tw/image/${path}` }
}
