// ---------------------------------------------------------------------------
// InvestedSummary — the total invested over the 12 months: rate% of every
// shop payment.
// ---------------------------------------------------------------------------
import { formatINR, formatPct } from '../lib/format.js'

export default function InvestedSummary({ summary, simulatedCount = 0 }) {
  const { ratePercent: r } = summary
  return (
    <section className="rounded-2xl border border-gold/30 bg-gradient-to-br from-gold/10 to-surface p-5 sm:p-6">
      <div className="text-xs uppercase tracking-wider text-gold">
        Total invested in 12 months{simulatedCount > 0 ? ' + simulated' : ''}
      </div>
      <div className="tabular mt-2 font-serif text-4xl text-gold sm:text-5xl">{formatINR(summary.totalInvested, { paise: true })}</div>
      <p className="tabular mt-2 text-sm text-ivory">
        {formatPct(r)} of {formatINR(Math.round(summary.merchantSpend))} spent at shops
      </p>
      <p className="mt-1 text-xs text-muted">
        {summary.payments} payments, each invested instantly in an index fund · simulated
      </p>
      <p className="mt-4 border-t border-gold/20 pt-3 text-xs text-muted">
        Only shop payments count. Transfers to people and credit card bill payments are excluded.
      </p>
    </section>
  )
}
