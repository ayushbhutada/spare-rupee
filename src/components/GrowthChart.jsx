// ---------------------------------------------------------------------------
// GrowthChart — the projection: how the index-fund pot could grow over
// 1–10 years if each year's payments look like the last 12 months.
//
//   • Blue area   = projected value of the pot
//   • Dashed line = how much you actually put in (so the gap is the growth)
//
// Hover or tap the chart to see each year's numbers. "Table" shows the
// same numbers as a table.
// ---------------------------------------------------------------------------
import { useState } from 'react'
import { ResponsiveContainer, ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'
import { formatINR, formatINRShort, formatPct } from '../lib/format.js'

const INDEX_BLUE = '#338ced' // index fund
const SURFACE = '#121418' // card background
const INK = '#ece6da'
const MUTED = '#8b919b'
const GRID = '#262a31'

// The box that appears when you hover over a year.
function YearTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload
  const gain = row.value - row.invested
  return (
    <div className="tabular min-w-44 rounded-xl border border-line bg-surface-2/95 p-3 text-xs shadow-xl backdrop-blur">
      <div className="mb-2 font-medium text-ivory">{row.year === 0 ? 'Start' : `After year ${row.year}`}</div>
      <div className="flex justify-between gap-4 py-0.5">
        <span className="text-muted">Put in</span>
        <span className="text-ivory">{formatINR(Math.round(row.invested))}</span>
      </div>
      <div className="flex justify-between gap-4 py-0.5">
        <span className="text-muted">{gain >= 0 ? 'Growth' : 'Loss'}</span>
        <span className="text-ivory">{gain >= 0 ? '+' : '−'}{formatINR(Math.abs(Math.round(gain)))}</span>
      </div>
      <div className="mt-1.5 flex justify-between gap-4 border-t border-line pt-1.5 font-medium">
        <span className="flex items-center gap-1.5 text-ivory">
          <span className="h-2 w-2 rounded-sm" style={{ background: INDEX_BLUE }} />
          Projected value
        </span>
        <span className="text-gold">{formatINR(Math.round(row.value))}</span>
      </div>
    </div>
  )
}

export default function GrowthChart({ rows, years, onYearsChange, annualReturn }) {
  const [showTable, setShowTable] = useState(false)
  const end = rows[rows.length - 1]
  const growth = end.value - end.invested

  return (
    <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-serif text-xl">Projected growth</h2>
        <span className="rounded-md bg-gold/10 px-2 py-1 text-[11px] font-medium uppercase tracking-wider text-gold">
          Illustrative
        </span>
      </div>

      {/* Headline numbers for the chosen period */}
      <div className="mt-4">
        <div className="text-xs uppercase tracking-wider text-muted">
          Projected value after {years} {years === 1 ? 'year' : 'years'}
        </div>
        <div className="tabular mt-1 font-serif text-4xl text-ivory sm:text-5xl">{formatINR(Math.round(end.value))}</div>
        <p className="tabular mt-1.5 text-sm text-muted">
          You put in {formatINR(Math.round(end.invested))} · {growth >= 0 ? 'growth' : 'loss'}{' '}
          <span className={growth >= 0 ? 'text-sage' : 'text-rose'}>
            {growth >= 0 ? '+' : '−'}{formatINR(Math.abs(Math.round(growth)))}
          </span>{' '}
          · index fund at {formatPct(annualReturn)} a year
        </p>
      </div>

      {/* Period: 1–10 years */}
      <div className="mt-5">
        <div className="flex items-center justify-between text-xs text-muted">
          <label htmlFor="years">Projection period</label>
          <span className="tabular text-ivory">{years} {years === 1 ? 'year' : 'years'}</span>
        </div>
        <input
          id="years"
          type="range"
          min="1"
          max="10"
          step="1"
          value={years}
          onChange={(e) => onYearsChange(Number(e.target.value))}
          className="mt-1.5 w-full accent-gold"
        />
      </div>

      {/* Legend */}
      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: INDEX_BLUE }} aria-hidden="true" />
          Index fund value
        </span>
        <span className="flex items-center gap-1.5">
          <svg width="18" height="4" aria-hidden="true"><line x1="0" y1="2" x2="18" y2="2" stroke={INK} strokeWidth="2" strokeDasharray="4 3" /></svg>
          Amount put in
        </span>
        <button
          onClick={() => setShowTable((s) => !s)}
          className="ml-auto rounded-md border border-line px-2 py-1 text-xs text-muted hover:text-ivory"
          aria-pressed={showTable}
        >
          {showTable ? 'Chart' : 'Table'}
        </button>
      </div>

      {!showTable ? (
        <div className="-ml-2 mt-3 h-64 sm:h-72" role="img" aria-label={`Chart: projected value grows to ${formatINR(Math.round(end.value))} after ${years} years, from ${formatINR(Math.round(end.invested))} put in.`}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={rows} margin={{ top: 8, right: 14, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke={GRID} />
              <XAxis
                dataKey="year"
                tickFormatter={(y) => (y === 0 ? 'Now' : y)} // years from now
                tick={{ fill: MUTED, fontSize: 11 }}
                axisLine={{ stroke: GRID }}
                tickLine={false}
                interval={0}
              />
              <YAxis tickFormatter={formatINRShort} tick={{ fill: MUTED, fontSize: 11 }} axisLine={false} tickLine={false} width={52} />
              <Tooltip content={<YearTooltip />} cursor={{ stroke: MUTED, strokeDasharray: '3 3' }} />
              <Area
                type="linear"
                dataKey="value"
                fill={INDEX_BLUE}
                fillOpacity={0.35}
                stroke={INDEX_BLUE}
                strokeWidth={2}
                activeDot={{ r: 4, fill: INDEX_BLUE, stroke: SURFACE, strokeWidth: 2 }}
                isAnimationActive={false}
              />
              <Line
                type="linear"
                dataKey="invested"
                stroke={INK}
                strokeWidth={2}
                strokeDasharray="5 4"
                dot={false}
                activeDot={{ r: 4, fill: INK, stroke: SURFACE, strokeWidth: 2 }}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <table className="tabular mt-3 w-full text-right text-xs">
          <thead className="text-muted">
            <tr className="border-b border-line">
              <th className="py-2 text-left font-normal">Year</th>
              <th className="py-2 font-normal">Put in</th>
              <th className="py-2 font-normal">Growth</th>
              <th className="py-2 font-normal text-ivory">Value</th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(1).map((r) => (
              <tr key={r.year} className="border-b border-line/60">
                <td className="py-2 text-left text-muted">{r.year}</td>
                <td className="py-2">{formatINR(Math.round(r.invested))}</td>
                <td className="py-2">{formatINR(Math.round(r.value - r.invested))}</td>
                <td className="py-2 text-gold">{formatINR(Math.round(r.value))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <p className="mt-4 text-xs leading-relaxed text-muted">
        Each payment is invested the moment it's made. Assumes every future year has the same payments, on the same
        days, as the last 12 months, and that the index fund grows at the assumed rate. A simulation, not a promise or
        advice.
      </p>
    </section>
  )
}
