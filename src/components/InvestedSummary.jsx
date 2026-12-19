// ---------------------------------------------------------------------------
// InvestedSummary — the total set aside over the 12 months, with a breakdown
// so anyone can check it: rate% of spend, minus rate% of refunds.
// ---------------------------------------------------------------------------
import { formatINR, formatPct } from '../lib/format.js'

export default function InvestedSummary({ summary, simulatedCount = 0 }) {
  const { ratePercent: r } = summary
  return (
    <section className="rounded-2xl border border-gold/30 bg-gradient-to-br from-gold/10 to-surface p-5 sm:p-6">
      <div className="text-xs uppercase tracking-wider text-gold">Total invested in 12 months{simulatedCount > 0 ? ' + simulated' : ''} · {formatPct(r)} of every merchant payment</div>
      <div className="tabular mt-2 font-serif text-4xl text-gold sm:text-5xl">{formatINR(summary.totalInvested, { paise: true })}</div>
      <p className="mt-1 text-xs text-muted">Simulated · {summary.payments} instant investments in an index fund, one per merchant payment</p>

      <dl className="tabular mt-5 space-y-2 border-t border-gold/20 pt-4 text-sm [&_dd]:shrink-0 [&_dd]:whitespace-nowrap">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">{formatPct(r)} of merchant spend ({formatINR(summary.merchantSpend)})</dt>
          <dd>+{formatINR(summary.fromPayments, { paise: true })}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Less {formatPct(r)} of refunds ({formatINR(summary.refunds)})</dt>
          <dd className="text-rose/90">−{formatINR(-summary.fromRefunds, { paise: true })}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Transfers and card bills</dt>
          <dd className="text-muted">₹0.00 · excluded</dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-line pt-2 font-medium">
          <dt>Total invested</dt>
          <dd className="text-gold">{formatINR(summary.totalInvested, { paise: true })}</dd>
        </div>
      </dl>
    </section>
  )
}
