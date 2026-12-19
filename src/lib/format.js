// Small helpers to show money and dates the Indian way.

// ₹1,50,000 style (Indian digit grouping). Shows paise only when there are any,
// unless you force it with { paise: true }.
export function formatINR(amount, { paise = false } = {}) {
  const hasPaise = Math.round(amount * 100) % 100 !== 0
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: paise || hasPaise ? 2 : 0,
    maximumFractionDigits: paise || hasPaise ? 2 : 0,
  }).format(amount)
}

// "2026-03-07" -> "7 Mar 2026"
export function formatDate(isoDate, opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
  return new Date(isoDate + 'T00:00:00').toLocaleDateString('en-IN', opts)
}

// "2026-03" -> "March 2026"
export function formatMonth(yearMonth) {
  return new Date(yearMonth + '-01T00:00:00').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
}

// Short form for chart axes: ₹850, ₹12k, ₹1.2L (lakh), ₹1.5Cr (crore).
export function formatINRShort(amount) {
  const a = Math.abs(amount)
  if (a >= 1e7) return `₹${+(amount / 1e7).toFixed(1)}Cr`
  if (a >= 1e5) return `₹${+(amount / 1e5).toFixed(1)}L`
  if (a >= 1e3) return `₹${+(amount / 1e3).toFixed(0)}k`
  return `₹${Math.round(amount)}`
}

// 9.8 -> "9.8%", 12 -> "12%"
export const formatPct = (x) => `${+x.toFixed(2)}%`

// Today's date as "YYYY-MM-DD" in the viewer's own time zone.
export const todayISO = () => new Date().toLocaleDateString('en-CA')
