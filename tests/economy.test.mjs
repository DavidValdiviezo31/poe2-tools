import test from 'node:test'
import assert from 'node:assert/strict'
import { createEconomyClient } from '../src/lib/economy/client.ts'
import { convert, economyUrl, exchangeRate, formatQuote, minimumInterval, parseAmount, quoteAge, readLeagues, readPrices } from '../src/lib/economy/data.ts'

const now = Date.parse('2027-01-01T20:00:00Z')
const listings = {
  leagues: ['ended', 'daily', 'every 15 minutes'].map((updates, index) => ({
    name: ['Past', 'Standard', 'League'][index],
    slug: ['past', 'standard', 'league'][index],
    updates,
    current: index === 2,
    files: { prices: economyUrl + ['past', 'standard', 'league'][index] + '/prices.json' }
  }))
}
const [league, past, daily] = readLeagues(listings)
const coin = (id, divine, extra = {}) => ({ id, name: id, category: 'currency', divine, volume: 100, ...extra })
const prices = {
  league: 'League',
  updatedAt: new Date(now).toISOString(),
  items: [coin('divine-orb', 1), coin('exalted-orb', 0.02)]
}

test('selects the active league and respects daily and historical schedules', () => {
  assert.equal(league.slug, 'league')
  assert.equal(league.interval, 900_000)
  assert.equal(past.interval, 0)
  assert.equal(daily.interval, 86_400_000)
  const other = { ...listings.leagues[0], files: { prices: 'https://example.org/prices.json' } }
  assert.throws(() => readLeagues({ leagues: [other] }))
  assert.throws(() => readPrices(prices, past, now))
})

test('converts both directions using the same league and accepts dot or comma decimals', () => {
  const [divine, exalted] = readPrices(prices, league, now)
  assert.equal(convert(2, exchangeRate(divine, exalted)), 100)
  assert.equal(convert(100, exchangeRate(exalted, divine)), 2)
  assert.equal(exchangeRate(divine, divine), undefined)
  assert.equal(parseAmount('2,5'), 2.5)
  assert.equal(parseAmount('.5'), 0.5)
  for (const value of ['0', '-2', '3.4.5', '1,2.3', 'NaN', 'Infinity', '1e400', '']) {
    assert.equal(parseAmount(value), undefined)
  }
  assert.equal(convert(Number.MAX_VALUE, 2), undefined)
})

test('rates retain meaningful decimals and very large values keep a compact representation', () => {
  assert.equal(formatQuote(1.0029, 'es', true), '1,0029')
  assert.equal(formatQuote(1.0029, 'en', true), '1.0029')
  assert.equal(formatQuote(2.0058, 'en'), '2.0058')
  assert.equal(formatQuote(0.00000004, 'en'), '4E-8')
  assert.equal(formatQuote(1e13, 'es'), '1E13')
})

test('rejects zero, untraded, malformed and future quotes and reports the oldest observation', () => {
  const items = [
    ...prices.items,
    coin('zero', 0),
    coin('no-volume', 1, { volume: 0 }),
    coin('bad-date', 0.1, { updatedAt: '2027-02-30T10:00:00Z' }),
    coin('future', 1, { updatedAt: '2027-02-01T00:00:00Z' }),
    coin('rare', 0.4, { thinMarket: true, updatedAt: '2027-01-01T16:00:00Z' }),
    coin('material', 1, { category: 'crafting' })
  ]
  const coins = readPrices({ ...prices, items }, league, now)
  assert.equal(coins.length, 7)
  for (const entry of coins.slice(2, 6)) assert.equal(exchangeRate(coins[0], entry), undefined)
  const rare = coins.at(-1)
  assert.equal(rare.thinMarket, true)
  assert.equal(quoteAge(league, coins[0], rare, now).age, 4 * 3_600_000)
  assert.equal(quoteAge(league, coins[0], rare, now).stale, true)
  assert.equal(quoteAge(past, coins[0], rare, now).stale, false)
})

test('requests share a cache, respect cooldowns and retain valid prices through failures', async t => {
  let time = now
  t.mock.method(Date, 'now', () => time)
  const storage = new Map()
  const store = { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) }
  const responses = [
    () => Response.json(prices),
    () => new Response('bad json'),
    () => new Response(null, { status: 429, headers: { 'Retry-After': '600' } }),
    () => new Response(null, { status: 503 }),
    () => { throw new TypeError('Network error') },
    () => Response.json({ ...prices, items: [coin('divine-orb', 1), coin('exalted-orb', 0.05)] })
  ]
  const fetch = t.mock.method(globalThis, 'fetch', async () => responses.shift()())
  const client = createEconomyClient(economyUrl, store)
  const [first, second] = await Promise.all([client.prices(league), client.prices(league)])
  assert.deepEqual(first, second)
  assert.equal(first.refreshAt, now + league.interval)
  const other = createEconomyClient(economyUrl, store)
  await other.prices(league, true)
  assert.equal(fetch.mock.callCount(), 1)
  time += league.interval
  const invalid = await client.prices(league)
  assert.equal(invalid.error, 'invalid')
  assert.deepEqual(invalid.data, first.data)
  time += minimumInterval
  const limited = await client.prices(league)
  assert.equal(limited.error, 'limited')
  assert.equal(limited.retryAt, time + 600_000)
  time += minimumInterval
  assert.equal((await other.prices(league, true)).error, 'limited')
  assert.equal(fetch.mock.callCount(), 3)
  time += minimumInterval
  assert.equal((await client.prices(league)).error, 'server')
  time += minimumInterval
  assert.equal((await client.prices(league)).error, 'network')
  time += minimumInterval
  const latest = await client.prices(league)
  assert.equal(latest.error, undefined)
  assert.equal(exchangeRate(...latest.data), 20)
})

test('a timeout or corrupt cache does not leak prices across leagues', async t => {
  t.mock.method(Date, 'now', () => now)
  const storage = { getItem: () => 'broken', setItem: () => { throw new Error('Full') } }
  const client = createEconomyClient(economyUrl, storage)
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(prices))
  assert.equal((await client.prices(league)).data.length, 2)
  t.mock.method(AbortSignal, 'timeout', () => AbortSignal.abort())
  fetch.mock.mockImplementation(async (_url, options) => options.signal.throwIfAborted())
  const timedOut = await client.prices(daily)
  assert.equal(timedOut.error, 'timeout')
  assert.equal(timedOut.data, undefined)
  assert.equal((await client.prices(league)).data.length, 2)
  assert.equal(fetch.mock.callCount(), 2)
})
