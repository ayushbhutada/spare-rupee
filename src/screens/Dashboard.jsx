// ---------------------------------------------------------------------------
// Dashboard.jsx — the main screen after consent.
//
// It holds the user's choices (yearly spend, rate, index return, projection
// years) and
// passes them down, so changing any one of them updates everything at once.
//
//   Consent card
//   Yearly spend slider (₹50k–₹5L)            ─┐
//   Rate slider (1–10%)                         │
//   Total invested in 12 months                ├ always visible
//   [ Growth | Investments | History | Share ] ─┘
//     Growth:       chart + the index fund's assumed return
//     Investments:  one investment per shop payment, made straight away
//     History:  totals + every transaction with its set-aside
//     Share:    downloadable image card
//   "Simulate a payment" button (floating, bottom-right)
// ---------------------------------------------------------------------------
import { useMemo, useState } from 'react'
import Logo from '../components/Logo.jsx'
import SimulationBadge from '../components/SimulationBadge.jsx'
import Footer from '../components/Footer.jsx'
import ConsentCard from '../components/ConsentCard.jsx'
import RateSlider from '../components/RateSlider.jsx'
import SpendSlider from '../components/SpendSlider.jsx'
import InvestedSummary from '../components/InvestedSummary.jsx'
import GrowthChart from '../components/GrowthChart.jsx'
import ReturnsEditor from '../components/ReturnsEditor.jsx'
import TransactionList from '../components/TransactionList.jsx'
import InvestmentLog from '../components/InvestmentLog.jsx'
import SimulatePayment from '../components/SimulatePayment.jsx'
import ShareCard from '../components/ShareCard.jsx'
import { ACCOUNT, transactions as dummyTransactions } from '../data/transactions.js'
import { formatDate, formatINR } from '../lib/format.js'
import {
  DEFAULT_RATE, DEFAULT_INDEX_RETURN, summarise, project, scaleSpend, baseMerchantSpend, applyRefunds,
} from '../lib/calculations.js'

// The site only shows shop payments: each refund is subtracted from the
// payment it belongs to.
const DATA = applyRefunds(dummyTransactions)
// The data's own yearly shop spend after refunds (₹1,50,000): the slider starts here.
const DATA_SPEND = baseMerchantSpend(DATA)

const TABS = [
  { key: 'plan', label: 'Growth' },
  { key: 'investments', label: 'Invested' },
  { key: 'transactions', label: 'History' },
  { key: 'share', label: 'Share' },
]

// The list of known merchants (for the "simulate a payment" suggestions).
const MERCHANTS = [...new Map(
  dummyTransactions.filter((t) => t.type === 'merchant').map((t) => [t.counterparty, { name: t.counterparty, upiId: t.upiId, category: t.category }]),
).values()]

export default function Dashboard({ consent, onRevoke }) {
  // --- The user's choices ---------------------------------------------------
  const [spend, setSpend] = useState(DATA_SPEND) // ₹ spent at shops in a year
  const [rate, setRate] = useState(DEFAULT_RATE) // % set aside
  const [indexReturn, setIndexReturn] = useState(DEFAULT_INDEX_RETURN) // assumed % a year
  const [years, setYears] = useState(10) // projection period
  const [tab, setTab] = useState('plan')
  // All transactions: the dummy data plus any the user simulates.
  const [transactions, setTransactions] = useState(DATA)
  const simulatedCount = transactions.filter((t) => t.simulated).length

  // While someone is typing in the return box it can briefly be "" or "-".
  // Use the default until it's a real number.
  const annualReturn = typeof indexReturn === 'number' ? indexReturn : DEFAULT_INDEX_RETURN

  // --- Derived numbers (recalculated whenever a choice changes) ----------------
  // Shop payments and refunds scaled to the chosen yearly spend. Everything
  // below uses this list.
  const scaled = useMemo(() => scaleSpend(transactions, spend), [transactions, spend])
  const summary = useMemo(() => summarise(scaled, rate), [scaled, rate])
  const rows = useMemo(
    () => project({ transactions: scaled, ratePercent: rate, annualReturn, years, periodStart: ACCOUNT.periodStart }),
    [scaled, rate, annualReturn, years],
  )

  return (
    <div className="min-h-screen pb-20">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 pt-6">
        <Logo />
        <SimulationBadge />
      </header>

      <main className="mx-auto max-w-3xl px-5 pt-8">
        <ConsentCard consent={consent} onRevoke={onRevoke} />

        <h1 className="mt-10 font-serif text-3xl">Your Spare Rupee plan</h1>
        <p className="mt-2 text-sm text-muted">
          Based on {formatDate(ACCOUNT.periodStart)} – {formatDate(ACCOUNT.periodEnd)} ·{' '}
          {transactions.filter((t) => t.type === 'merchant').length} merchant payments
          {simulatedCount > 0 && <span className="text-gold"> (incl. {simulatedCount} simulated today)</span>}
        </p>

        <div className="mt-6 space-y-4">
          <SpendSlider spend={spend} onChange={setSpend} />
          <RateSlider rate={rate} onChange={setRate} />
          <InvestedSummary summary={summary} simulatedCount={simulatedCount} />
        </div>

        {/* Tabs */}
        <div role="tablist" className="mt-10 grid grid-cols-4 rounded-xl border border-line bg-surface p-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-lg py-2.5 text-sm transition ${
                tab === t.key ? 'bg-surface-2 text-ivory shadow' : 'text-muted hover:text-ivory'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-6" role="tabpanel">
          {tab === 'plan' && (
            <div className="space-y-4">
              <GrowthChart rows={rows} years={years} onYearsChange={setYears} annualReturn={annualReturn} />
              <ReturnsEditor value={indexReturn} onChange={setIndexReturn} />
            </div>
          )}
          {spend !== DATA_SPEND && tab !== 'plan' && tab !== 'share' && (
            <p className="mb-4 rounded-xl border border-gold/20 bg-gold/5 px-4 py-3 text-xs leading-relaxed text-muted">
              Shop payments are scaled ×{+(spend / DATA_SPEND).toFixed(2)} so the year adds up to{' '}
              <span className="text-ivory">{formatINR(spend)}</span>. Simulated payments keep their real amounts.
            </p>
          )}
          {tab === 'investments' && <InvestmentLog transactions={scaled} rate={rate} annualReturn={annualReturn} />}
          {tab === 'transactions' && <TransactionList transactions={scaled} rate={rate} />}
          {tab === 'share' && (
            <ShareCard
              rate={rate}
              invested={summary.totalInvested}
              payments={summary.payments}
              projected={rows[rows.length - 1].value}
              years={years}
              annualReturn={annualReturn}
            />
          )}
        </div>
      </main>

      <SimulatePayment
        merchants={MERCHANTS}
        rate={rate}
        simulatedCount={simulatedCount}
        onAdd={(t) => setTransactions((list) => [...list, t])}
        onClearSimulated={() => setTransactions(DATA)}
      />

      <Footer />
    </div>
  )
}
