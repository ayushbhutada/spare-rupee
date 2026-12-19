// ConsentCard — shows the active (mock) consent, with a two-step Revoke button.
import { useState } from 'react'
import { ACCOUNT } from '../data/transactions.js'

export default function ConsentCard({ consent, onRevoke }) {
  const [confirming, setConfirming] = useState(false)
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm">
            <span className="h-2 w-2 rounded-full bg-sage" aria-hidden="true" />
            <span className="font-medium">Consent active</span>
            <span className="text-muted">· {consent.id}</span>
          </div>
          <p className="mt-1.5 text-sm text-muted">
            {ACCOUNT.bankName} {ACCOUNT.maskedNumber} · valid until{' '}
            {new Date(consent.expiresAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </p>
        </div>

        {!confirming ? (
          <button
            onClick={() => setConfirming(true)}
            className="rounded-lg border border-line px-3.5 py-2 text-sm text-muted transition hover:border-rose/60 hover:text-rose"
          >
            Revoke consent
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted">Revoke and remove data?</span>
            <button onClick={() => setConfirming(false)} className="rounded-lg px-3 py-2 text-sm text-muted hover:text-ivory">
              Cancel
            </button>
            <button onClick={onRevoke} className="rounded-lg bg-rose/90 px-3.5 py-2 text-sm font-medium text-ink hover:bg-rose">
              Revoke
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
