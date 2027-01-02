export const economyUrl = 'https://poe2economy.com/data/v1/'
export const minimumInterval = 5 * 60_000
export const primaryCurrencies = [
  { id: 'divine-orb', name: 'Divine Orb' },
  { id: 'exalted-orb', name: 'Exalted Orb' },
  { id: 'chaos-orb', name: 'Chaos Orb' }
]

export interface League {
  name: string
  slug: string
  current: boolean
  interval: number
}

export interface Currency {
  id: string
  name: string
  divine?: number
  updatedAt?: number
  volume?: number
  thinMarket?: boolean
}

function record (value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function validId (value: unknown): value is string {
  return typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
}

export function readLeagues (data: unknown) {
  if (!record(data) || !Array.isArray(data.leagues)) throw new Error('Invalid league list')
  const leagues = new Map<string, League>()
  for (const entry of data.leagues) {
    if (!record(entry) || !validId(entry.slug) || typeof entry.name !== 'string' || !entry.name.trim()) continue
    const path = `${economyUrl}${entry.slug}/prices.json`
    if (!record(entry.files) || entry.files.prices !== path) continue
    const interval = entry.updates === 'daily' ? 86_400_000 : entry.updates === 'ended' ? 0 : 900_000
    leagues.set(entry.slug, { name: entry.name, slug: entry.slug, current: entry.current === true, interval })
  }
  if (!leagues.size) throw new Error('Empty league list')
  return [...leagues.values()].sort((a, b) => Number(b.current) - Number(a.current))
}

function timestamp (value: unknown, now: number) {
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(value)) return
  const time = Date.parse(value)
  if (!Number.isFinite(time) || time > now + minimumInterval) return
  if (new Date(time).toISOString().slice(0, 19) === value.slice(0, 19)) return time
}

export function readPrices (data: unknown, league: League, now = Date.now()) {
  if (!record(data) || data.league !== league.name || !Array.isArray(data.items)) throw new Error('Invalid price list')
  const currencies = new Map<string, Currency>()
  for (const entry of data.items) {
    if (!record(entry) || entry.category !== 'currency' || !validId(entry.id) || typeof entry.name !== 'string' || !entry.name.trim()) continue
    const updatedAt = timestamp(entry.updatedAt ?? data.updatedAt, now)
    const volume = typeof entry.volume === 'number' && Number.isFinite(entry.volume) && entry.volume > 0 ? entry.volume : undefined
    const divine = typeof entry.divine === 'number' && Number.isFinite(entry.divine) && entry.divine > 0 ? entry.divine : undefined
    const currency: Currency = { id: entry.id, name: entry.name }
    if (divine && volume && updatedAt !== undefined) {
      currency.divine = divine
      currency.volume = volume
      currency.updatedAt = updatedAt
      currency.thinMarket = entry.thinMarket === true
    }
    currencies.set(currency.id, currency)
  }
  if (!currencies.size) throw new Error('Empty price list')
  return [...currencies.values()]
}

export function exchangeRate (from: Currency, to: Currency) {
  if (!from.divine || !to.divine || from.id === to.id) return
  const rate = from.divine / to.divine
  if (Number.isFinite(rate) && rate > 0) return rate
}

export function parseAmount (input: string) {
  const normalized = input.trim().replace(',', '.')
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(normalized)) return
  const value = Number(normalized)
  if (Number.isFinite(value) && value > 0) return value
}

export function convert (amount: number | undefined, rate: number | undefined) {
  if (!amount || !rate) return
  const value = amount * rate
  if (Number.isFinite(value) && value > 0) return value
}

export function formatQuote (value: number, locale: string, rate = false) {
  if (value < 0.000001 || value >= 1e12) {
    return value.toLocaleString(locale, { notation: 'scientific', maximumFractionDigits: 5 })
  }
  const digits = rate || value < 1 ? 8 : value < 100 ? 6 : 2
  return value.toLocaleString(locale, { maximumFractionDigits: digits })
}

export function quoteAge (league: League, from: Currency, to: Currency, now = Date.now()) {
  if (from.updatedAt === undefined || to.updatedAt === undefined) return
  const observed = Math.min(from.updatedAt, to.updatedAt)
  const age = Math.max(0, now - observed)
  return { observed, age, stale: !!league.interval && age > (league.interval === 86_400_000 ? 36 : 2) * 3_600_000 }
}
