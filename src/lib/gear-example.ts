import { readItem } from './item.ts'
import { emptyGear, type Slot } from './gear.ts'

const sample: Partial<Record<Slot, string>> = {
  main1: 'Bows\nRare\nDusk Reach\nWarden Bow\n--------\nPhysical Damage: 90-160\nAttacks per Second: 1.4\n--------\nRequires: Level 45, 80 Dex',
  off1: 'Quivers\nNormal\nSacral Quiver\n--------\n+15 to Dexterity\n+20% to Fire Resistance',
  main2: 'Daggers\nMagic\nMail Breaker\n--------\nPhysical Damage: 76-138\nLightning Damage: 2-75\nAttacks per Second: 1.8',
  off2: 'Bucklers\nNormal\nPlated Buckler\n--------\nEvasion Rating: 80\nChance to Block: 25%',
  helmet: 'Helmets\nNormal\nRusted Greathelm\n--------\nArmour: 125\n--------\n+65 to maximum Life',
  body: 'Body Armours\nNormal\nFur Plate\n--------\nArmour: 320\n--------\n+90 to maximum Life\n+18% to Cold Resistance',
  gloves: 'Gloves\nNormal\nRiveted Mitts\n--------\nArmour: 80\n--------\n+22 to Strength',
  boots: 'Boots\nNormal\nIron Greaves\n--------\nArmour: 90\n--------\n+40 to maximum Life\n25% increased Movement Speed',
  amulet: 'Amulets\nNormal\nAmber Amulet\n--------\n+12 to all Attributes\n+35 to maximum Mana',
  ring1: 'Rings\nUnique\nEmber Loop\nRuby Ring\n--------\n+60 to maximum Life\n+28% to Fire Resistance',
  ring2: 'Rings\nRare\nFrost Knot\nSapphire Ring\n--------\n+32% to Cold Resistance\n+12% to all Elemental Resistances',
  belt: 'Belts\nNormal\nLinen Belt\n--------\nHas 2 Charm Slots\n--------\n+40 to maximum Life',
  charm1: 'Charms\nNormal\nAntidote Charm\n--------\nUsed when you become Poisoned',
  lifeFlask: 'Life Flasks\nMagic\nGreater Life Flask\n--------\nRecovers 340 Life over 4 Seconds',
  manaFlask: 'Mana Flasks\nNormal\nGreater Mana Flask\n--------\nRecovers 150 Mana over 3 Seconds'
}

export function exampleGear () {
  const gear = emptyGear()
  for (const [id, text] of Object.entries(sample)) {
    const [category, rarity, ...lines] = text.split('\n')
    gear.items[id as Slot] = readItem(`Item Class: ${category}\nRarity: ${rarity}\n${lines.join('\n')}`)
  }
  return gear
}
