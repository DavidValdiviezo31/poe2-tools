const accentColors: Record<string, string> = {
  fire: 'var(--fire)',
  cold: 'var(--cold)',
  lightning: 'var(--lightning)',
  chaos: 'var(--chaos)',
  elemental: 'var(--elemental)',
  physical: 'var(--physical)',
  life: '#f48a89',
  lifeRecovered: '#f48a89',
  strength: '#e89a80',
  dexterity: '#96c88c',
  intelligence: '#8cbbf5',
  mana: '#8caaff',
  manaRecovered: '#8caaff',
  energyShield: '#9fc7db',
  armour: '#ccab87',
  evasion: '#98c6aa',
  spirit: '#dbc98d',
  criticalChance: '#dcacdb',
  attacksPerSecond: '#dabf90',
  attackSpeed: '#dabf90',
  castSpeed: '#dabf90',
  movementSpeed: '#b4d6c8'
}

export function statAccent (id?: string) {
  const type = id?.split('.').at(-1)?.replace(/Resistance$/, '')
  return type && Object.hasOwn(accentColors, type) ? accentColors[type] : undefined
}
