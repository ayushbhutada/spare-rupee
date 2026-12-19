// ---------------------------------------------------------------------------
// SimulatePayment — a floating button that opens a small form to add a FAKE
// UPI payment dated today. Its investment is made straight away, and every
// total, the investment log, the chart and the transaction list update.
// ---------------------------------------------------------------------------
import { useEffect, useRef, useState } from 'react'
import { setAsideFor } from '../lib/calculations.js'
import { formatINR, todayISO } from '../lib/format.js'

// What kind of payment to simulate.
const KINDS = [
  { key: 'merchant', label: 'Pay a shop', hint: 'Invested' },
  { key: 'refund', label: 'Refund', hint: 'Netted off' },
  { key: 'p2p', label: 'Send to a person', hint: 'Not invested' },
]

// One-tap examples so a demo takes two seconds.
const QUICK = [
  { name: 'Brew Lane Café', amount: 180 },
  { name: 'Greenleaf Grocers', amount: 950 },
  { name: 'Swift Cabs', amount: 240 },
  { name: 'Pixel Electronics', amount: 4999 },
]

const MAX_AMOUNT = 100000 // keep it realistic for a single UPI payment

// Builds a transaction in the same shape as the dummy data file.
function makeTransaction({ kind, payee, amount, merchants, count }) {
  const known = merchants.find((m) => m.name.toLowerCase() === payee.trim().toLowerCase())
  const now = new Date()
  return {
    id: `SIM${String(count + 1).padStart(3, '0')}`,
    date: todayISO(),
    time: now.toTimeString().slice(0, 5),
    type: kind,
    direction: kind === 'refund' ? 'credit' : 'debit',
    amount: Math.round(amount * 100) / 100,
    counterparty: known ? known.name : payee.trim(),
    upiId: (known?.upiId) || `${payee.trim().toLowerCase().replace(/[^a-z0-9]+/g, '')}@demoupi`,
    category: kind === 'p2p' ? 'Transfer' : known ? known.category : 'Other',
    note: 'Simulated payment',
    simulated: true,
  }
}

export default function SimulatePayment({ merchants, rate, simulatedCount, onAdd, onClearSimulated }) {
  const [open, setOpen] = useState(false)
  const [kind, setKind] = useState('merchant')
  const [payee, setPayee] = useState('')
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const firstInput = useRef(null)

  // Close with the Escape key; put the cursor in the first box when opened.
  useEffect(() => {
    if (!open) return
    firstInput.current?.focus()
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // Hide the confirmation message after a few seconds.
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 5000)
    return () => clearTimeout(id)
  }, [toast])

  function submit(e) {
    e.preventDefault()
    const value = Number(amount)
    if (!payee.trim()) return setError(kind === 'p2p' ? 'Enter who you are paying.' : 'Enter a shop or merchant name.')
    if (!(value >= 1)) return setError('Enter an amount of at least ₹1.')
    if (value > MAX_AMOUNT) return setError(`Keep it at or under ${formatINR(MAX_AMOUNT)} for this demo.`)

    const t = makeTransaction({ kind, payee, amount: value, merchants, count: simulatedCount })
    onAdd(t)

    // Tell the user exactly what happened.
    const s = setAsideFor(t, rate)
    setToast(
      kind === 'p2p'
        ? `${formatINR(value)} to ${t.counterparty} added. Transfers aren't invested.`
        : kind === 'refund'
          ? `${formatINR(value)} refund from ${t.counterparty}. ${formatINR(-s, { paise: true })} taken back out of the index fund.`
          : `${formatINR(value)} at ${t.counterparty}. ${formatINR(s, { paise: true })} invested in the index fund, instantly.`,
    )
    setPayee('')
    setAmount('')
    setError('')
    setOpen(false)
  }

  // The live preview line under the amount.
  const value = Number(amount)
  const preview =
    value >= 1 && value <= MAX_AMOUNT
      ? kind === 'p2p'
        ? 'Not invested: transfers to people are excluded.'
        : `${kind === 'refund' ? 'Takes back' : 'Invests'} ${formatINR(Math.abs(setAsideFor({ type: kind, amount: value }, rate)), { paise: true })} (${rate}%)`
      : ' '

  return (
    <>
      {/* Floating button, bottom-right */}
      <button
        onClick={() => setOpen(true)}
        aria-label="Simulate a payment"
        className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 flex items-center gap-2 rounded-full bg-gold px-4 py-3 text-sm font-medium sm:px-5 sm:py-3.5 text-ink shadow-[0_8px_30px_rgba(0,0,0,0.5)] transition hover:bg-gold/90 sm:right-8 sm:bottom-8"
      >
        <span className="text-lg leading-none" aria-hidden="true">+</span>
        <span className="sm:hidden">Simulate</span>
        <span className="hidden sm:inline">Simulate a payment</span>
      </button>

      {/* Confirmation message */}
      {toast && (
        <div role="status" className="fixed inset-x-4 bottom-24 z-30 mx-auto max-w-md rounded-xl border border-sage/30 bg-surface-2 px-4 py-3 text-sm text-ivory shadow-2xl">
          <span className="text-sage">✓</span> {toast}
        </div>
      )}

      {/* The form: a sheet from the bottom on phones, a centred box on larger screens */}
      {open && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center" onClick={() => setOpen(false)}>
          <form
            onSubmit={submit}
            noValidate // we show our own, friendlier error messages
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sim-title"
            className="w-full max-w-md rounded-t-3xl border border-line bg-surface p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:rounded-3xl sm:p-6"
          >
            <div className="flex items-center justify-between">
              <h2 id="sim-title" className="font-serif text-2xl">Simulate a payment</h2>
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg px-2 py-1 text-muted hover:text-ivory" aria-label="Close">✕</button>
            </div>
            <p className="mt-1 text-xs text-muted">Pretend UPI payment, dated today. No real money moves.</p>

            {/* Kind of payment */}
            <div className="mt-5 grid grid-cols-3 gap-1 rounded-xl border border-line bg-surface-2 p-1" role="radiogroup" aria-label="Payment type">
              {KINDS.map((k) => (
                <button
                  type="button"
                  key={k.key}
                  role="radio"
                  aria-checked={kind === k.key}
                  onClick={() => setKind(k.key)}
                  className={`rounded-lg px-1 py-2 text-xs transition ${kind === k.key ? 'bg-surface text-ivory shadow' : 'text-muted hover:text-ivory'}`}
                >
                  {k.label}
                  <span className="block text-[10px] text-muted">{k.hint}</span>
                </button>
              ))}
            </div>

            {kind !== 'p2p' && (
              <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
                {QUICK.map((q) => (
                  <button
                    type="button"
                    key={q.name}
                    onClick={() => { setPayee(q.name); setAmount(String(q.amount)); setError('') }}
                    className="shrink-0 rounded-full border border-line px-3 py-1.5 text-xs text-muted hover:border-muted hover:text-ivory"
                  >
                    {q.name} · ₹{q.amount}
                  </button>
                ))}
              </div>
            )}

            <label className="mt-4 block text-xs uppercase tracking-wider text-muted" htmlFor="sim-payee">
              {kind === 'p2p' ? 'Person' : 'Shop or merchant'}
            </label>
            <input
              id="sim-payee"
              ref={firstInput}
              list={kind === 'p2p' ? undefined : 'sim-merchants'}
              value={payee}
              onChange={(e) => { setPayee(e.target.value); setError('') }}
              placeholder={kind === 'p2p' ? 'e.g. Rohan Mehta' : 'e.g. Brew Lane Café'}
              maxLength={40}
              autoComplete="off"
              className="mt-1.5 w-full rounded-xl border border-line bg-surface-2 px-3.5 py-3 text-sm outline-none placeholder:text-muted/60 focus:border-gold"
            />
            <datalist id="sim-merchants">
              {merchants.map((m) => <option key={m.name} value={m.name} />)}
            </datalist>

            <label className="mt-4 block text-xs uppercase tracking-wider text-muted" htmlFor="sim-amount">Amount (₹)</label>
            <input
              id="sim-amount"
              type="number"
              inputMode="decimal"
              min="1"
              max={MAX_AMOUNT}
              step="0.01"
              value={amount}
              onChange={(e) => { setAmount(e.target.value); setError('') }}
              placeholder="0"
              className="tabular mt-1.5 w-full rounded-xl border border-line bg-surface-2 px-3.5 py-3 font-serif text-2xl outline-none placeholder:text-muted/60 focus:border-gold"
            />
            <p className="tabular mt-2 min-h-4 text-xs text-gold">{preview}</p>
            {error && <p role="alert" className="mt-1 text-xs text-rose">{error}</p>}

            <button type="submit" className="mt-4 w-full rounded-xl bg-gold py-3.5 text-sm font-medium text-ink transition hover:bg-gold/90">
              Add payment
            </button>
            {simulatedCount > 0 && (
              <button
                type="button"
                onClick={() => { onClearSimulated(); setOpen(false); setToast('Simulated payments removed.') }}
                className="mt-2 w-full py-2 text-xs text-muted hover:text-ivory"
              >
                Remove my {simulatedCount} simulated {simulatedCount === 1 ? 'payment' : 'payments'}
              </button>
            )}
          </form>
        </div>
      )}
    </>
  )
}
