// ---------------------------------------------------------------------------
// ReturnsEditor — the assumed yearly return of the index fund. Editable, and
// clearly labelled as illustrative: it is NOT a forecast.
// ---------------------------------------------------------------------------
import { DEFAULT_INDEX_RETURN } from '../lib/calculations.js'

const MIN = -10
const MAX = 30

export default function ReturnsEditor({ value, onChange }) {
  // Keep it within a sensible range, but let people type "" or "-" for a moment.
  function update(text) {
    if (text === '' || text === '-') return onChange(text)
    const n = Math.min(MAX, Math.max(MIN, Number(text)))
    if (!Number.isNaN(n)) onChange(n)
  }

  return (
    <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-serif text-xl">Where it goes</h2>
        <button onClick={() => onChange(DEFAULT_INDEX_RETURN)} className="text-xs text-muted underline-offset-4 hover:text-ivory hover:underline">
          Reset to {DEFAULT_INDEX_RETURN}%
        </button>
      </div>
      <p className="mt-1.5 text-sm text-muted">Every rupee set aside goes into one index fund.</p>

      <label className="mt-4 flex items-center justify-between gap-4 rounded-xl border border-line bg-surface-2 p-4">
        <span>
          <span className="flex items-center gap-2 text-sm">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#338ced]" aria-hidden="true" />
            Index fund · assumed return
          </span>
          <span className="mt-1.5 inline-block rounded-md bg-gold/10 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider text-gold">
            Illustrative · not a forecast
          </span>
        </span>
        <span className="flex items-baseline gap-1">
          <input
            type="number"
            inputMode="decimal"
            min={MIN}
            max={MAX}
            step="0.5"
            value={value}
            onChange={(e) => update(e.target.value)}
            onBlur={(e) => update(e.target.value === '' || e.target.value === '-' ? DEFAULT_INDEX_RETURN : e.target.value)}
            className="tabular w-16 bg-transparent text-right font-serif text-3xl text-ivory outline-none focus:text-gold"
            aria-label="Index fund assumed yearly return, percent"
          />
          <span className="text-sm text-muted">% a year</span>
        </span>
      </label>
      <p className="mt-4 text-xs leading-relaxed text-muted">
        Real index-fund returns go up and down, can be negative, and are never guaranteed. Change this to see how
        sensitive the result is.
      </p>
    </section>
  )
}
