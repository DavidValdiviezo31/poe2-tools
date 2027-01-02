import { initializeLanguage, translate } from '../i18n/browser'
import { messages, type Language } from '../i18n'
import { createEconomyClient, type Snapshot } from '../lib/economy/client'
import { convert, exchangeRate, formatQuote, parseAmount, primaryCurrencies, quoteAge, type Currency, type League } from '../lib/economy/data'
import type { findBase } from '../lib/item-bases'

const leagueSelect = document.querySelector<HTMLSelectElement>('#league')!
const from = document.querySelector<HTMLSelectElement>('#from')!
const to = document.querySelector<HTMLSelectElement>('#to')!
const amount = document.querySelector<HTMLInputElement>('#currency-amount')!
const manual = document.querySelector<HTMLInputElement>('#manual-rate')!
const manualField = document.querySelector<HTMLElement>('#manual-field')!
const rateInput = document.querySelector<HTMLInputElement>('#rate-input')!
const refresh = document.querySelector<HTMLButtonElement>('#refresh-prices')!
const output = document.querySelector<HTMLOutputElement>('#converted')!
const copy = document.querySelector<HTMLButtonElement>('#copy-value')!
const copyStatus = document.querySelector('#copy-status')!
const presets = document.querySelectorAll<HTMLButtonElement>('[data-amount]')
const swap = document.querySelector<HTMLButtonElement>('#swap-currencies')!
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const ratePanel = document.querySelector<HTMLElement>('#exchange-rate')!
const details = document.querySelector<HTMLElement>('#quote-details')!
const status = document.querySelector('#price-status')!
const error = document.querySelector('#exchange-error')!
const nextRefresh = document.querySelector('#next-refresh')!
const resultName = document.querySelector('#result-name')!
const resultArt = document.querySelector<HTMLImageElement>('#result-art')!
const rateLine = document.querySelector('#rate-line')!
const observed = document.querySelector('#observed')!
const volumeFrom = document.querySelector('#volume-from')!
const volumeTo = document.querySelector('#volume-to')!
const countFrom = document.querySelector('#count-from')!
const countTo = document.querySelector('#count-to')!

function storage () {
  try {
    return localStorage
  } catch {
    return undefined
  }
}

const client = createEconomyClient(import.meta.env.PUBLIC_ECONOMY_BASE_URL, storage())
let language: Language = 'en'
let catalog: Snapshot<League[]> | undefined
let prices: Snapshot<Currency[]> | undefined
let league: League | undefined
let loading = false
let revision = 0
let timer: number | undefined
let copyTimer: number | undefined
let resultValue = ''
let copyRevision = 0
let resultAnimation: Animation | undefined
let coins = new Map<string, Currency>()
let previousPair = { from: '', to: '' }
let lookup: typeof findBase | undefined
const bases = new Map<string, ReturnType<typeof findBase>>()
const ui = () => messages[language]
const draftKey = 'poe2_draft_currency'

function readDraft () {
  try {
    const draft = JSON.parse(sessionStorage.getItem(draftKey) ?? 'null')
    if (!draft || typeof draft.amount !== 'string' || draft.amount.length > 32 ||
      typeof draft.from !== 'string' || typeof draft.to !== 'string' || draft.from === draft.to ||
      typeof draft.league !== 'string' || typeof draft.rate !== 'string' || draft.rate.length > 32 ||
      typeof draft.manual !== 'boolean') return
    return draft as { amount: string; from: string; to: string; league: string; rate: string; manual: boolean }
  } catch {
    return undefined
  }
}

let draft = readDraft()
if (draft) amount.value = draft.amount

function saveDraft () {
  try {
    sessionStorage.setItem(draftKey, JSON.stringify({
      amount: amount.value,
      from: from.value,
      to: to.value,
      league: league?.slug ?? '',
      manual: manual.checked,
      rate: rateInput.value
    }))
  } catch {
    // The converter still works when session storage is disabled.
  }
}

function base (coin: Currency) {
  if (!lookup) return
  if (!bases.has(coin.name)) bases.set(coin.name, lookup({ name: coin.name, base: coin.name, classId: 'currency', magic: false }))
  return bases.get(coin.name)
}

function name (coin: Currency) {
  return base(coin)?.[language] ?? coin.name
}

function artwork (image: HTMLImageElement, coin: Currency) {
  const url = base(coin)?.image
  if (image.getAttribute('src') === url) return
  image.hidden = true
  if (url) image.src = url
  else image.removeAttribute('src')
}

for (const image of document.querySelectorAll<HTMLImageElement>('.currency-page img')) {
  image.addEventListener('load', () => { image.hidden = false })
  image.addEventListener('error', () => { image.hidden = true })
}

function choices () {
  const selected = [from.value, to.value]
  const previous = coins
  coins = new Map(primaryCurrencies.map(coin => [coin.id, coin]))
  const available = prices?.data ?? []
  for (const coin of available) coins.set(coin.id, coin)
  for (const id of selected) {
    const coin = previous.get(id)
    if (coin && !coins.has(id)) coins.set(id, { id, name: coin.name })
  }
  const order = [...coins.values()].sort((a, b) => {
    const rank = (coin: Currency) => primaryCurrencies.findIndex(entry => entry.id === coin.id)
    const first = rank(a)
    const second = rank(b)
    if (first !== -1 || second !== -1) return (first === -1 ? Infinity : first) - (second === -1 ? Infinity : second)
    return name(a).localeCompare(name(b), language)
  })
  for (const [index, select] of [from, to].entries()) {
    select.replaceChildren(...order.map(coin => new Option(name(coin), coin.id)))
    select.value = coins.has(selected[index]) ? selected[index] : primaryCurrencies[index].id
  }
}

function restorePair () {
  if (!draft) return
  const saved = draft
  draft = undefined
  if (saved.league && saved.league !== league?.slug) return
  if (!coins.has(saved.from) || !coins.has(saved.to)) return
  from.value = saved.from
  to.value = saved.to
  manual.checked = saved.manual === true
  rateInput.value = manual.checked ? saved.rate : ''
}

function showLeagues () {
  const options = catalog?.data ?? []
  leagueSelect.replaceChildren(...options.map(entry => {
    const title = entry.interval ? entry.name : `${entry.name} · ${ui().currencyArchived}`
    return new Option(title, entry.slug)
  }))
  leagueSelect.disabled = !options.length
  if (league) leagueSelect.value = league.slug
}

function setText (element: Element, value: string) {
  if (element.textContent !== value) element.textContent = value
}

function retryTime () {
  return Math.max(catalog?.error ? catalog.retryAt : 0, prices?.retryAt ?? catalog?.retryAt ?? 0)
}

function clearCopy () {
  clearTimeout(copyTimer)
  copyRevision++
  copy.removeAttribute('data-copied')
  copyStatus.textContent = ''
}

function displayResult (result: number | undefined, target: Currency) {
  const value = result ? formatQuote(result, language) : '—'
  const label = name(target)
  const raw = result ? String(Number(result.toPrecision(14))) : ''
  if (value === output.textContent && label === resultName.textContent && raw === resultValue) return
  clearCopy()
  resultValue = raw
  copy.disabled = !result
  output.textContent = value
  output.toggleAttribute('data-long', value.length > 9)
  output.title = result ? result.toLocaleString(language, { maximumSignificantDigits: 14 }) : ''
  resultName.textContent = label
  resultAnimation?.cancel()
  if (result && !reduceMotion.matches) {
    resultAnimation = output.animate([{ opacity: 0.65, transform: 'translateY(3px)' }, { opacity: 1, transform: 'none' }],
      { duration: 210, easing: 'ease-out' })
  }
}

function render () {
  previousPair = { from: from.value, to: to.value }
  const source = coins.get(from.value)!
  const target = coins.get(to.value)!
  const quantity = parseAmount(amount.value)
  const rate = manual.checked ? parseAmount(rateInput.value) : exchangeRate(source, target)
  const result = convert(quantity, rate)
  const quote = league && !manual.checked ? quoteAge(league, source, target) : undefined
  const messages = ui()
  const invalidAmount = !quantity || (!!rate && !result)
  const invalidRate = manual.checked && !!rateInput.value && !rate
  amount.setAttribute('aria-invalid', String(invalidAmount))
  rateInput.setAttribute('aria-invalid', String(invalidRate))
  for (const button of presets) button.setAttribute('aria-pressed', String(quantity === Number(button.dataset.amount)))
  manualField.hidden = !manual.checked
  setText(error, invalidAmount || invalidRate ? messages.currencyInvalid : '')
  displayResult(result, target)
  ratePanel.hidden = !rate
  setText(rateLine, rate ? `1 ${name(source)} = ${formatQuote(rate, language, true)} ${name(target)}` : '')
  details.hidden = !quote
  artwork(from.parentElement!.querySelector('img')!, source)
  artwork(to.parentElement!.querySelector('img')!, target)
  artwork(resultArt, target)
  const notices: string[] = []
  const failure = catalog?.error ?? prices?.error
  if (loading) notices.push(messages.currencyLoading)
  if (failure) notices.push(messages.currencyErrors[failure])
  if (manual.checked) notices.push(messages.currencyManualValue)
  else if (quote) {
    const date = new Date(quote.observed).toLocaleString(language, { dateStyle: 'medium', timeStyle: 'short' })
    const minutes = Math.floor(quote.age / 60_000)
    const age = minutes < 60 ? `${minutes} min` : minutes < 1440 ? `${Math.floor(minutes / 60)} h` : `${Math.floor(minutes / 1440)} d`
    setText(observed, `${messages.currencyObservation} · ${date} · ${age}`)
    setText(volumeFrom, name(source))
    setText(volumeTo, name(target))
    setText(countFrom, source.volume!.toLocaleString(language))
    setText(countTo, target.volume!.toLocaleString(language))
    if (failure) notices.push(messages.currencyCached)
    if (!league?.interval) notices.push(messages.currencyArchived)
    else if (quote.stale) notices.push(messages.currencyOld)
    if (source.thinMarket || target.thinMarket) notices.push(messages.currencyThin)
  } else if (!loading) {
    notices.push(prices?.data ? messages.currencyNoPrice : messages.currencyUnavailable)
  }
  setText(status, notices.join(' '))
  refresh.toggleAttribute('data-loading', loading)
  const retry = retryTime()
  refresh.disabled = loading || Date.now() < retry
  const next = new Date(Math.ceil(retry / 60_000) * 60_000)
  setText(nextRefresh, refresh.disabled && !loading
    ? `${messages.currencyNext} · ${next.toLocaleTimeString(language, { hour: '2-digit', minute: '2-digit' })}`
    : '')
}

function resetManual () {
  manual.checked = false
  rateInput.value = ''
}

function schedule () {
  clearTimeout(timer)
  if (document.hidden || loading) return
  const due = Math.min(catalog?.refreshAt ?? Infinity, prices?.refreshAt ?? Infinity)
  const now = Date.now()
  if (now >= due) {
    update()
    return
  }
  render()
  const retry = retryTime()
  timer = window.setTimeout(schedule, Math.min(60_000, due - now, retry > now ? retry - now : Infinity))
}

async function update (force = false) {
  const request = ++revision
  loading = true
  render()
  const list = await client.leagues(force)
  if (request !== revision) return
  catalog = list
  const selected = league?.slug ?? draft?.league
  const next = list.data?.find(entry => entry.slug === selected) ?? list.data?.[0]
  if (league && next?.slug !== league.slug) {
    prices = undefined
    resetManual()
    choices()
  }
  league = next
  showLeagues()
  if (league) {
    const snapshot = await client.prices(league, force)
    if (request !== revision) return
    prices = snapshot
    choices()
  }
  restorePair()
  loading = false
  schedule()
}

leagueSelect.addEventListener('change', () => {
  draft = undefined
  league = catalog?.data?.find(entry => entry.slug === leagueSelect.value)
  prices = undefined
  resetManual()
  choices()
  update()
})

for (const select of [from, to]) {
  select.addEventListener('change', () => {
    draft = undefined
    const other = select === from ? to : from
    if (select.value === other.value) other.value = select === from ? previousPair.from : previousPair.to
    resetManual()
    render()
  })
}

swap.addEventListener('click', () => {
  draft = undefined
  const rate = manual.checked ? parseAmount(rateInput.value) : exchangeRate(coins.get(from.value)!, coins.get(to.value)!)
  const result = convert(parseAmount(amount.value), rate)
  const previous = from.value
  from.value = to.value
  to.value = previous
  if (result) amount.value = String(Number(result.toPrecision(14)))
  if (manual.checked && rate) rateInput.value = Number.isFinite(1 / rate) ? String(Number((1 / rate).toPrecision(14))) : ''
  render()
  if (!reduceMotion.matches) swap.querySelector('svg')!.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(180deg)' }], 240)
})

for (const button of presets) {
  button.addEventListener('click', () => {
    amount.value = button.dataset.amount!
    render()
  })
}

copy.addEventListener('click', async () => {
  clearCopy()
  const request = copyRevision
  try {
    await navigator.clipboard.writeText(resultValue)
    if (request !== copyRevision) return
    copy.setAttribute('data-copied', '')
    copyStatus.textContent = ui().currencyCopied
  } catch {
    if (request !== copyRevision) return
    copyStatus.textContent = ui().currencyCopyError
  }
  copyTimer = window.setTimeout(clearCopy, 2800)
})

refresh.addEventListener('click', () => update(true))
manual.addEventListener('change', () => {
  draft = undefined
  rateInput.value = ''
  render()
  if (manual.checked) rateInput.focus()
})
amount.addEventListener('input', render)
rateInput.addEventListener('input', render)
document.addEventListener('visibilitychange', schedule)
window.addEventListener('pagehide', saveDraft)
window.addEventListener('pageshow', event => { if (event.persisted) schedule() })
initializeLanguage(next => {
  language = next
  translate(language)
  showLeagues()
  choices()
  render()
})
update()
import('../lib/item-bases').then(module => {
  lookup = module.findBase
  choices()
  render()
}).catch(() => {
  // The exchange remains usable without the item catalog.
})
