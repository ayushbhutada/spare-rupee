// ---------------------------------------------------------------------------
// Consent.jsx — a MOCK Account Aggregator consent screen.
//
// It shows what a real AA consent request spells out: who is asking, which
// account, what data, why, for which period, how often, and for how long the
// consent lasts. The user can approve or decline. Nothing real happens.
// ---------------------------------------------------------------------------
import { useState } from 'react'
import Logo from '../components/Logo.jsx'
import SimulationBadge from '../components/SimulationBadge.jsx'
import Footer from '../components/Footer.jsx'
import { ACCOUNT } from '../data/transactions.js'
import { formatDate } from '../lib/format.js'

// How long the consent can last (the user picks one).
const DURATIONS = [3, 6, 12]

// One labelled row in the consent details.
function Row({ label, children }) {
  return (
    <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:gap-6">
      <dt className="w-44 shrink-0 text-xs uppercase tracking-wider text-muted">{label}</dt>
      <dd className="text-sm leading-relaxed text-ivory">{children}</dd>
    </div>
  )
}

export default function Consent({ onApprove, onDecline }) {
  const [duration, setDuration] = useState(12) // months
  const [fetching, setFetching] = useState(false) // shows the "fetching data" step

  // Approve: pretend to fetch data for a moment, then continue.
  function approve() {
    setFetching(true)
    setTimeout(() => onApprove(duration), 1400)
  }

  // The date the consent would expire if approved today.
  const expiry = new Date()
  expiry.setMonth(expiry.getMonth() + duration)

  if (fetching) {
    return (
      <div className="grid min-h-screen place-items-center px-5">
        <div className="text-center" role="status">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-line border-t-gold" />
          <p className="mt-5 font-serif text-xl">Fetching your transactions…</p>
          <p className="mt-2 text-sm text-muted">Simulated Account Aggregator request · dummy data</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-2xl items-center justify-between px-5 pt-6">
        <Logo />
        <div className="hidden sm:block"><SimulationBadge /></div>
      </header>

      <main className="mx-auto max-w-2xl px-5 pt-10">
        <p className="text-xs uppercase tracking-[0.2em] text-gold">Consent request</p>
        <h1 className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">Share your UPI history?</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          This mimics an Account Aggregator consent. In real life you would approve this in your AA app, and
          Spare Rupee could only read what you allow below.
        </p>

        <div className="mt-8 rounded-2xl border border-line bg-surface">
          <div className="flex items-center gap-3 border-b border-line px-5 py-4">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-surface-2 text-xs text-muted">AA</div>
            <div className="text-sm">
              <div className="font-medium">Demo Account Aggregator</div>
              <div className="text-xs text-muted">Fictional · for this simulation only</div>
            </div>
          </div>

          <dl className="divide-y divide-line px-5">
            <Row label="Requested by">Spare Rupee (simulation)</Row>
            <Row label="Purpose">See how much a small set-aside on spending could grow (illustrative only)</Row>
            <Row label="Account">
              {ACCOUNT.bankName} · {ACCOUNT.accountType} · {ACCOUNT.maskedNumber}
            </Row>
            <Row label="Data requested">
              <ul className="list-disc space-y-1 pl-4 marker:text-gold">
                <li>Transactions: date, amount, payee, UPI ID, debit or credit</li>
                <li>No balances, no account statements, no personal details</li>
              </ul>
            </Row>
            <Row label="Data period">
              {formatDate(ACCOUNT.periodStart)} – {formatDate(ACCOUNT.periodEnd)} (12 months)
            </Row>
            <Row label="How often">Once a day, while the consent is active</Row>
            <Row label="Consent valid for">
              {/* Duration picker: three buttons, one selected */}
              <div className="grid max-w-xs grid-cols-3 gap-2" role="radiogroup" aria-label="Consent duration">
                {DURATIONS.map((m) => (
                  <button
                    key={m}
                    role="radio"
                    aria-checked={duration === m}
                    onClick={() => setDuration(m)}
                    className={`whitespace-nowrap rounded-lg border px-2 py-1.5 text-sm transition ${
                      duration === m
                        ? 'border-gold bg-gold/15 text-gold'
                        : 'border-line text-muted hover:border-muted hover:text-ivory'
                    }`}
                  >
                    {m} months
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted">Expires on {expiry.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
            </Row>
            <Row label="Revoke">
              You can revoke this consent at any time from the dashboard. Data is then removed from this device.
            </Row>
          </dl>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            onClick={onDecline}
            className="rounded-xl border border-line px-6 py-3.5 text-sm text-muted transition hover:border-muted hover:text-ivory"
          >
            Decline
          </button>
          <button
            onClick={approve}
            className="rounded-xl bg-gold px-6 py-3.5 text-sm font-medium text-ink transition hover:bg-gold/90"
          >
            Approve for {duration} months
          </button>
        </div>
      </main>

      <Footer />
    </div>
  )
}
