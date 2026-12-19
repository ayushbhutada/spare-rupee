// ---------------------------------------------------------------------------
// TransactionList — the year's spending totals, filter chips, and every
// transaction grouped by month. Each row shows its set-aside at `rate`%.
// ---------------------------------------------------------------------------
import { useMemo, useState } from 'react'
import { formatINR, formatDate, formatMonth } from '../lib/format.js'
import { setAsideFor, summarise } from '../lib/calculations.js'

// The filter chips above the list. `match` decides which transactions show.
const FILTERS = [
  { key: 'all', label: 'All', match: () => true },
  { key: 'merchant', label: 'Merchant', match: (t) => t.type === 'merchant' },
  { key: 'refund', label: 'Refunds', match: (t) => t.type === 'refund' },
  { key: 'p2p', label: 'Transfers', match: (t) => t.type === 'p2p' },
  { key: 'card_bill', label: 'Card bills', match: (t) => t.type === 'card_bill' },
]

// Friendly labels for each transaction type.
const TYPE_LABEL = { merchant: 'Merchant', refund: 'Refund', p2p: 'Transfer', card_bill: 'Card bill' }

// --- One summary number ------------------------------------------------------
function Stat({ label, value, hint, accent = false }) {
  return (
    <div className="bg-surface p-4 sm:p-5">
      <div className="text-xs uppercase tracking-wider text-muted">{label}</div>
      <div className={`tabular mt-2 font-serif text-2xl ${accent ? 'text-gold' : ''}`}>{value}</div>
      {hint && <div className="mt-1 text-xs text-muted">{hint}</div>}
    </div>
  )
}

// --- One transaction row -----------------------------------------------------
// Right-hand side shows the amount, and under it what was set aside to invest:
//   merchant → "+₹5.05 invested", refund → "−₹1.20 netted off", others → "Not invested"
function TxnRow({ t, rate }) {
  const isCredit = t.direction === 'credit'
  const setAside = setAsideFor(t, rate)
  return (
    <li className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <div className="truncate text-sm">{t.counterparty}</div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted">
          <span>{formatDate(t.date, { day: 'numeric', month: 'short' })} · {t.time}</span>
          <span>·</span>
          <span>{t.type === 'refund' ? 'Refund' : t.category}</span>
          {t.simulated && <span className="rounded bg-gold/15 px-1.5 text-[10px] uppercase tracking-wider text-gold">Simulated</span>}
          {t.note && !t.simulated && <span className="hidden sm:inline">· {t.note}</span>}
        </div>
      </div>
      <div className="shrink-0 text-right">
        <div className={`tabular text-sm ${isCredit ? 'text-sage' : ''}`}>
          {isCredit ? '+' : '−'}{formatINR(t.amount)}
        </div>
        <div className="tabular mt-0.5 text-[11px]">
          {t.type === 'merchant' && <span className="text-gold">+{formatINR(setAside, { paise: true })} invested</span>}
          {t.type === 'refund' && <span className="text-rose/90">−{formatINR(-setAside, { paise: true })} netted off</span>}
          {setAside === 0 && <span className="text-muted/70">{TYPE_LABEL[t.type]} · not invested</span>}
        </div>
      </div>
    </li>
  )
}

export default function TransactionList({ transactions, rate }) {
  // Adds up the amounts of the transactions that pass the test `fn`.
  const total = (fn) => transactions.filter(fn).reduce((sum, t) => sum + t.amount, 0)

  const [filter, setFilter] = useState('all')
  const [monthsShown, setMonthsShown] = useState(2) // show 2 months, then "Show more"

  // Group the filtered transactions by month, newest month first.
  const months = useMemo(() => {
    const match = FILTERS.find((f) => f.key === filter).match
    const groups = {}
    for (const t of transactions) {
      if (!match(t)) continue
      const ym = t.date.slice(0, 7) // "2026-03"
      ;(groups[ym] ||= []).push(t)
    }
    return Object.keys(groups)
      .sort()
      .reverse()
      .map((ym) => ({
        ym,
        items: groups[ym].slice().reverse(),
        // Invested in this month — counts the whole month, whatever filter is on.
        invested: summarise(transactions.filter((t) => t.date.startsWith(ym)), rate).totalInvested,
      }))
  }, [filter, transactions, rate])

  const merchantSpend = total((t) => t.type === 'merchant')
  const refunds = total((t) => t.type === 'refund')
  const transfersOut = total((t) => t.type === 'p2p' && t.direction === 'debit')
  const cardBills = total((t) => t.type === 'card_bill')

  return (
    <div>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line">
          <Stat label="Merchant spend" value={formatINR(merchantSpend)} hint="Eligible for investing" accent />
          <Stat label="Refunds" value={formatINR(refunds)} hint="Netted off merchant spend" />
          <Stat label="Transfers sent" value={formatINR(transfersOut)} hint="To people · excluded" />
          <Stat label="Card bills" value={formatINR(cardBills)} hint="Excluded" />
        </div>

        {/* Filter chips: scroll sideways on small phones */}
        <div className="-mx-5 mt-10 flex gap-2 overflow-x-auto px-5 pb-1">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => { setFilter(f.key); setMonthsShown(2) }}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition ${
                filter === f.key ? 'border-gold bg-gold/15 text-gold' : 'border-line text-muted hover:text-ivory'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="mt-4 space-y-6">
          {months.slice(0, monthsShown).map(({ ym, items, invested }) => (
            <section key={ym} className="rounded-2xl border border-line bg-surface px-5 pt-4 pb-1">
              <div className="flex items-baseline justify-between">
                <h2 className="font-serif text-lg">{formatMonth(ym)}</h2>
                <span className="text-xs text-muted">{items.length} transactions</span>
              </div>
              <p className="tabular mt-0.5 text-xs text-muted">
                Invested this month: <span className="text-gold">{formatINR(invested, { paise: true })}</span>
              </p>
              <ul className="mt-2 divide-y divide-line">
                {items.map((t) => <TxnRow key={t.id} t={t} rate={rate} />)}
              </ul>
            </section>
          ))}
        </div>

        {monthsShown < months.length && (
          <button
            onClick={() => setMonthsShown((n) => n + 2)}
            className="mt-6 w-full rounded-xl border border-line py-3 text-sm text-muted transition hover:border-muted hover:text-ivory"
          >
            Show earlier months
          </button>
        )}
    </div>
  )
}
