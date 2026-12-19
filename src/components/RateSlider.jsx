// ---------------------------------------------------------------------------
// RateSlider — choose what % of every merchant payment to set aside (1–10%).
// ---------------------------------------------------------------------------
import { formatPct } from '../lib/format.js'

export default function RateSlider({ rate, onChange }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor="rate" className="text-xs uppercase tracking-wider text-muted">
          Set aside from every merchant payment
        </label>
        <span className="tabular font-serif text-3xl text-gold">{formatPct(rate)}</span>
      </div>
      <input
        id="rate"
        type="range"
        min="1"
        max="10"
        step="0.5"
        value={rate}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-4 w-full accent-gold"
        aria-valuetext={`${rate} percent`}
      />
      <div className="mt-1 flex justify-between text-xs text-muted">
        <span>1%</span>
        <span>₹{rate} on every ₹100 spent</span>
        <span>10%</span>
      </div>
    </section>
  )
}
