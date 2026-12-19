// ---------------------------------------------------------------------------
// TransactionList — every shop (merchant) payment, grouped by month, with what
// was invested from each one at `rate`%.
//
// Only shop payments are shown. Transfers and card bills are excluded, and
// refunds are already subtracted from the payment they belong to.
// ---------------------------------------------------------------------------
import { useMemo, useState } from 'react'
import { formatINR, formatDate, formatMonth } from '../lib/format.js'
import { investedById, summarise } from '../lib/calculations.js'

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

// --- One payment: shop, date and category on the left; amount and the
//     amount invested on the right ---------------------------------------------
function PaymentRow({ t, invested }) {
  return (
    <li className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <div className="truncate text-sm">{t.counterparty}</div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted">
          <span>{formatDate(t.date, { day: 'numeric', month: 'short' })} · {t.time}</span>
          <span>·</span>
          <span>{t.category}</span>
          {t.simulated && <span className="rounded bg-gold/15 px-1.5 text-[10px] uppercase tracking-wider text-gold">Simulated</span>}
        </div>
      </div>
      <div className="tabular shrink-0 text-right">
        <div className="text-sm">{formatINR(t.amount)}</div>
        <div className="mt-0.5 text-[11px] text-gold">+{formatINR(invested, { paise: true })} invested</div>
      </div>
    </li>
  )
}

export default function TransactionList({ transactions, rate }) {
  const [monthsShown, setMonthsShown] = useState(2) // show 2 months, then "Show more"

  // Shop payments grouped by month, newest month first.
  // What each payment invested (rounded so the year's total is exact).
  const invested = useMemo(() => investedById(transactions, rate), [transactions, rate])

  const months = useMemo(() => {
    const groups = {}
    for (const t of transactions) {
      if (t.type !== 'merchant') continue
      ;(groups[t.date.slice(0, 7)] ||= []).push(t)
    }
    return Object.keys(groups)
      .sort()
      .reverse()
      .map((ym) => ({ ym, items: groups[ym].slice().reverse(), monthInvested: Math.round(groups[ym].reduce((s, t) => s + invested.get(t.id) * 100, 0)) / 100 }))
  }, [transactions, invested])

  const year = summarise(transactions, rate)

  return (
    <div>
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line">
        <Stat label="Shop spending" value={formatINR(Math.round(year.merchantSpend))} hint={`${year.payments} payments`} />
        <Stat label="Invested" value={formatINR(year.totalInvested, { paise: true })} hint={`${rate}% of each payment`} accent />
      </div>

      <div className="mt-6 space-y-6">
        {months.slice(0, monthsShown).map(({ ym, items, monthInvested }) => (
          <section key={ym} className="rounded-2xl border border-line bg-surface px-5 pt-4 pb-1">
            <div className="flex items-baseline justify-between">
              <h2 className="font-serif text-lg">{formatMonth(ym)}</h2>
              <span className="text-xs text-muted">{items.length} {items.length === 1 ? 'payment' : 'payments'}</span>
            </div>
            <p className="tabular mt-0.5 text-xs text-muted">
              Invested this month: <span className="text-gold">{formatINR(monthInvested, { paise: true })}</span>
            </p>
            <ul className="mt-2 divide-y divide-line">
              {items.map((t) => <PaymentRow key={t.id} t={t} invested={invested.get(t.id)} />)}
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
