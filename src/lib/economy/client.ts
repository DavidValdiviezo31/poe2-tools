import { economyUrl, minimumInterval, readLeagues, readPrices, type League } from './data.ts'

export type Failure = 'network' | 'timeout' | 'limited' | 'server' | 'invalid'
export interface Snapshot<T> {
  data?: T
  error?: Failure
  retryAt: number
  refreshAt: number
}

interface Stored {
  payload?: unknown
  error?: Failure
  retryAt: number
  refreshAt: number
}

const failures: Failure[] = ['network', 'timeout', 'limited', 'server', 'invalid']
const cachePrefix = 'poe2_economy_v1:'
const catalogInterval = 15 * 60_000
const timeout = 12_000

function retryTime (header: string | null, now: number) {
  if (!header) return now + minimumInterval
  const time = /^\d+$/.test(header) ? now + Number(header) * 1000 : Date.parse(header)
  return Number.isFinite(time) ? Math.max(time, now + minimumInterval) : now + minimumInterval
}

export function createEconomyClient (root = economyUrl, storage?: Storage) {
  const origin = root.trim() || economyUrl
  const base = new URL(origin.endsWith('/') ? origin : origin + '/')
  const cache = new Map<string, Stored>()
  const pending = new Map<string, Promise<Snapshot<unknown>>>()

  function read (key: string) {
    const local = cache.get(key)
    try {
      const raw = storage?.getItem(key)
      if (!raw) return local
      const stored: Stored = JSON.parse(raw)
      if (!Number.isFinite(stored.retryAt) || !Number.isFinite(stored.refreshAt)) return local
      if (stored.refreshAt < stored.retryAt) return local
      if (stored.error && !failures.includes(stored.error)) return local
      if (local && local.retryAt >= stored.retryAt) return local
      cache.set(key, stored)
      return stored
    } catch {
      return local
    }
  }

  function write (key: string, entry: Stored) {
    cache.set(key, entry)
    try {
      storage?.setItem(key, JSON.stringify(entry))
    } catch {
      // The in-memory copy remains available if browser storage is blocked or full.
    }
  }

  async function request<T> (path: string, interval: number, parse: (data: unknown) => T, force: boolean): Promise<Snapshot<T>> {
    const url = new URL(path, base)
    const key = cachePrefix + url.href
    const previous = read(key)
    const now = Date.now()
    let data: T | undefined
    if (previous?.payload !== undefined) {
      try {
        data = parse(previous.payload)
      } catch {
        // A corrupt entry is discarded before the next request.
      }
    }
    if (previous && (data || previous.error) && now < (force ? previous.retryAt : previous.refreshAt)) {
      return { data, error: previous.error, retryAt: previous.retryAt, refreshAt: previous.refreshAt }
    }
    const signal = AbortSignal.timeout(timeout)
    let error: Failure = 'network'
    let retryAt = now + minimumInterval
    try {
      const response = await fetch(url, { signal, credentials: 'omit', cache: 'no-cache' })
      if (response.ok) {
        error = 'invalid'
        const payload: unknown = await response.json()
        const next = parse(payload)
        const refreshAt = now + interval
        write(key, { payload, retryAt, refreshAt })
        return { data: next, retryAt, refreshAt }
      }
      error = response.status === 429 ? 'limited' : 'server'
      retryAt = retryTime(response.headers.get('Retry-After'), now)
    } catch {
      if (signal.aborted) error = 'timeout'
    }
    const entry = { payload: data ? previous?.payload : undefined, error, retryAt, refreshAt: retryAt }
    write(key, entry)
    return { data, error, retryAt, refreshAt: retryAt }
  }

  function get<T> (path: string, interval: number, parse: (data: unknown) => T, force: boolean) {
    const existing = pending.get(path)
    if (existing) return existing as Promise<Snapshot<T>>
    const run = () => request(path, interval, parse, force)
    const task = (globalThis.navigator?.locks ? navigator.locks.request(cachePrefix + path, run).catch(run) : run())
      .finally(() => pending.delete(path))
    pending.set(path, task)
    return task
  }

  return {
    leagues: (force = false) => get('leagues.json', catalogInterval, readLeagues, force),
    prices: (league: League, force = false) => get(`${league.slug}/prices.json`, league.interval || 86_400_000,
      data => readPrices(data, league), force)
  }
}
