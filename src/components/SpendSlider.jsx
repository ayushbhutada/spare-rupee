// ---------------------------------------------------------------------------
// SpendSlider — choose how much you spend at shops in a year
// (₹50,000 to ₹5,00,000). The dummy payments are scaled to match.
// ---------------------------------------------------------------------------
import { SPEND_MIN, SPEND_MAX, SPEND_STEP } from '../lib/calculations.js'
import { formatINR } from '../lib/format.js'

export default function SpendSlider({ spend, onChange }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor="spend" className="text-xs uppercase tracking-wider text-muted">
          Yearly spend at shops (UPI)
        </label>
        <span className="tabular whitespace-nowrap font-serif text-3xl text-gold">{formatINR(spend)}</span>
      </div>
      <input
        id="spend"
        type="range"
        min={SPEND_MIN}
        max={SPEND_MAX}
        step={SPEND_STEP}
        value={spend}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-4 w-full accent-gold"
        aria-valuetext={`${formatINR(spend)} a year`}
      />
      <div className="mt-1 flex justify-between text-xs text-muted">
        <span>₹50k</span>
        <span>about {formatINR(Math.round(spend / 12))} a month</span>
        <span>₹5L</span>
      </div>
    </section>
  )
}
