// ---------------------------------------------------------------------------
// InvestmentLog — every investment, made the moment each payment happens.
//
//   • Shop payment → buys rate% of it in the index fund, straight away
//   • Refund       → sells the same rate% back out, straight away
// Each row shows the running total put in. The maths is investmentLog()
// and valueOn() in lib/calculations.js.
// ---------------------------------------------------------------------------
import { useMemo, useState } from 'react'
import { investmentLog, valueOn } from '../lib/calculations.js'
import { formatINR, formatDate, formatMonth, formatPct, todayISO } from '../lib/format.js'

const money = (x) => formatINR(x, { paise: true })
const short = { day: 'numeric', month: 'short' }

export default function InvestmentLog({ transactions, rate, annualReturn }) {
  const today = todayISO()
  const [monthsShown, setMonthsShown] = useState(2)

  // Oldest first (for the running total), then grouped by month, newest first.
  const log = useMemo(() => investmentLog(transactions, rate), [transactions, rate])
  const months = useMemo(() => {
    const groups = {}
    for (const e of log) (groups[e.t.date.slice(0, 7)] ||= []).push(e)
    return Object.keys(groups).sort().reverse().map((ym) => ({
      ym,
      entries: groups[ym].slice().reverse(),
      net: groups[ym].reduce((s, e) => s + e.amount, 0),
    }))
  }, [log])

  const buys = log.filter((e) => e.amount > 0).length
  const sells = log.length - buys
  const putIn = log.length ? log[log.length - 1].runningTotal : 0
  const worth = valueOn(transactions, rate, annualReturn, today)

  return (
    <div>
      <section className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line">
        <div className="bg-surface p-4">
          <div className="text-xs uppercase tracking-wider text-muted">Investments</div>
          <div className="tabular mt-2 font-serif text-2xl">{buys}</div>
          <div className="mt-1 text-xs text-muted">One per shop payment</div>
        </div>
        <div className="bg-surface p-4">
          <div className="text-xs uppercase tracking-wider text-muted">Taken back</div>
          <div className="tabular mt-2 font-serif text-2xl">{sells}</div>
          <div className="mt-1 text-xs text-muted">One per refund</div>
        </div>
        <div className="bg-surface p-4">
          <div className="text-xs uppercase tracking-wider text-muted">Put in</div>
          <div className="tabular mt-2 font-serif text-2xl">{money(putIn)}</div>
          <div className="mt-1 text-xs text-muted">All in the index fund</div>
        </div>
        <div className="bg-surface p-4">
          <div className="text-xs uppercase tracking-wider text-muted">Worth today</div>
          <div className="tabular mt-2 font-serif text-2xl text-gold">{formatINR(Math.round(worth))}</div>
          <div className="mt-1 text-xs text-muted">If it grew {formatPct(annualReturn)} a year · illustrative</div>
        </div>
      </section>

      <p className="mt-4 text-xs leading-relaxed text-muted">
        Every shop payment is invested in the index fund the moment it's made. A refund takes its share back out at
        once. Transfers and card bills are not invested.
      </p>

      <div className="mt-4 space-y-4">
        {months.slice(0, monthsShown).map(({ ym, entries, net }) => (
          <section key={ym} className="rounded-2xl border border-line bg-surface px-4 pt-4 pb-1 sm:px-5">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-serif text-lg">{formatMonth(ym)}</h2>
              <span className="tabular text-xs text-muted">
                Net invested <span className="text-gold">{money(net)}</span>
              </span>
            </div>
            <ul className="mt-2 divide-y divide-line">
              {entries.map(({ t, amount, runningTotal }) => (
                <li key={t.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <div className="truncate text-sm">
                      {amount >= 0 ? 'Bought' : 'Took back'} · {t.counterparty}
                    </div>
                    <div className="mt-0.5 text-xs text-muted">
                      {formatDate(t.date, short)} · {t.time} · {t.type === 'refund' ? 'refund of' : 'on'} {formatINR(t.amount)}
                      {t.simulated && <span className="ml-1.5 rounded bg-gold/15 px-1.5 text-[10px] uppercase tracking-wider text-gold">Simulated</span>}
                    </div>
                  </div>
                  <div className="tabular shrink-0 text-right">
                    <div className={`text-sm ${amount >= 0 ? 'text-gold' : 'text-rose/90'}`}>
                      {amount >= 0 ? '+' : '−'}{money(Math.abs(amount))}
                    </div>
                    <div className="mt-0.5 text-[11px] text-muted">Total {money(runningTotal)}</div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {monthsShown < months.length && (
        <button
          onClick={() => setMonthsShown((n) => n + 2)}
          className="mt-4 w-full rounded-xl border border-line py-3 text-sm text-muted transition hover:border-muted hover:text-ivory"
        >
          Show earlier months
        </button>
      )}
    </div>
  )
}
