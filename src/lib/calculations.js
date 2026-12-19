// ---------------------------------------------------------------------------
// calculations.js — ALL the money maths lives here (not in the screens),
// so it is easy to test and check by hand.
//
// The rules:
//   • Merchant payment  → set aside  rate% of the amount
//   • Refund            → take back  rate% of the refund (nets it off)
//   • Transfer to/from a person, card bill → nothing (excluded)
//
// Rounding (why totals come out exact):
// Each investment must be a whole number of paise, but rate% of a payment
// often isn't (5% of ₹298.67 = ₹14.9335). Rounding every payment on its own
// lets those tiny errors pile up (e.g. ₹10,000.14 instead of ₹10,000). So we
// round the RUNNING TOTAL instead: each investment is
//     round(rate% of spend so far) − round(rate% of spend before it)
// Every investment is still within 1 paisa of rate% of its payment, the rows
// still add up exactly, and the total is exactly rate% of the spend.
// ---------------------------------------------------------------------------

// The starting percentage. The dashboard slider changes it (1–10%).
export const DEFAULT_RATE = 5

// Round to paise, e.g. 12.345 -> 12.35. (The tiny EPSILON avoids errors
// like 1.005 becoming 1.00 because of how computers store decimals.)
export const roundPaise = (x) => Math.round((x + Number.EPSILON) * 100) / 100

// Is this transaction counted for investing at all?
export function isEligible(t) {
  return t.type === 'merchant' || t.type === 'refund'
}

// rate% of ONE payment on its own, rounded to paise. Used for quick previews
// (e.g. "Invests ₹9.00"). The real per-payment amounts come from
// investmentLog() below, which keeps the total exact.
//   positive = added to investments, negative = taken back (refund), 0 = excluded
export function setAsideFor(t, ratePercent = DEFAULT_RATE) {
  if (t.type === 'merchant') return roundPaise((t.amount * ratePercent) / 100)
  if (t.type === 'refund') return -roundPaise((t.amount * ratePercent) / 100)
  return 0
}

// Totals for a list of transactions.
export function summarise(transactions, ratePercent = DEFAULT_RATE) {
  let merchantSpend = 0, refunds = 0, fromPayments = 0, fromRefunds = 0, payments = 0
  for (const { t, amount } of investmentLog(transactions, ratePercent)) {
    if (t.type === 'merchant') {
      merchantSpend += t.amount
      fromPayments += amount
      payments++
    } else {
      refunds += t.amount
      fromRefunds += amount // negative
    }
  }
  return {
    ratePercent,
    payments,                                   // how many merchant payments counted
    merchantSpend: roundPaise(merchantSpend),   // ₹ spent at merchants
    refunds: roundPaise(refunds),               // ₹ refunded by merchants
    netSpend: roundPaise(merchantSpend - refunds),
    fromPayments: roundPaise(fromPayments),     // set aside from payments
    fromRefunds: roundPaise(fromRefunds),       // taken back for refunds (negative)
    totalInvested: roundPaise(fromPayments + fromRefunds), // the amount invested
  }
}

// ===========================================================================
// FOLDING REFUNDS INTO THEIR PAYMENTS
// ===========================================================================
//
// The website only shows shop payments. So each refund is subtracted from the
// payment it belongs to (its `refundOf` ID): a fully refunded payment
// disappears, a partly refunded one shows what was finally paid. The totals
// come out exactly the same as netting the refunds off separately.
// A refund with no matching payment is kept as it is (still netted off).
// ---------------------------------------------------------------------------
export function applyRefunds(transactions) {
  const refundedBy = {}
  for (const t of transactions) {
    if (t.type === 'refund' && t.refundOf) refundedBy[t.refundOf] = (refundedBy[t.refundOf] || 0) + t.amount
  }
  const known = new Set(transactions.map((t) => t.id))
  return transactions
    .filter((t) => !(t.type === 'refund' && known.has(t.refundOf))) // folded in below
    .map((t) => (refundedBy[t.id] ? { ...t, amount: roundPaise(t.amount - refundedBy[t.id]), refunded: refundedBy[t.id] } : t))
    .filter((t) => !(t.type === 'merchant' && t.amount <= 0)) // fully refunded
}

// ===========================================================================
// ADJUSTABLE YEARLY SPEND
// ===========================================================================
//
// The dummy data has ₹1,50,000 of shop spending in its 12 months. The user can
// pick any yearly spend from ₹50,000 to ₹5,00,000: every dummy shop payment
// and refund is scaled by the same factor, so the year adds up to their
// choice while keeping the same pattern of payments.
//
//   factor = chosen yearly spend ÷ the data's own yearly spend
//
// Transfers and card bills are not scaled (they're not invested anyway), and
// nor are payments the user simulates (they typed those amounts themselves).
// ---------------------------------------------------------------------------
export const SPEND_MIN = 50000
export const SPEND_MAX = 500000
export const SPEND_STEP = 10000

// The data's own yearly shop spend (simulated payments not counted).
export function baseMerchantSpend(transactions) {
  return transactions.filter((t) => t.type === 'merchant' && !t.simulated).reduce((s, t) => s + t.amount, 0)
}

// Returns a new list with shop payments and refunds scaled to `yearlySpend`.
// Each scaled amount is rounded to the paisa; the few paise that rounding
// leaves over go on the biggest payment, so shop spend totals EXACTLY
// `yearlySpend`.
export function scaleSpend(transactions, yearlySpend) {
  const base = baseMerchantSpend(transactions)
  const factor = base > 0 ? yearlySpend / base : 1
  if (factor === 1) return transactions
  const scaled = transactions.map((t) =>
    isEligible(t) && !t.simulated ? { ...t, amount: roundPaise(t.amount * factor), originalAmount: t.amount } : t,
  )
  const shop = scaled.filter((t) => t.type === 'merchant' && !t.simulated)
  if (shop.length) {
    const leftover = roundPaise(yearlySpend - shop.reduce((s, t) => s + t.amount, 0))
    const biggest = shop.reduce((big, t) => (t.amount > big.amount ? t : big))
    biggest.amount = roundPaise(biggest.amount + leftover)
  }
  return scaled
}

// ===========================================================================
// INVESTING AT EVERY TRANSACTION — all of it goes into an index fund
// ===========================================================================
//
// The moment a merchant payment happens, its set-aside is invested in an
// index fund. A refund takes its set-aside back out straight away. Nothing
// waits for a weekly or monthly debit.
//
// Growth: money grows at the assumed yearly return, counted day by day:
//     value = amount × (1 + yearly return) ^ (days invested ÷ 365)
// ---------------------------------------------------------------------------

// ILLUSTRATIVE yearly return for the index fund (percent). Not a forecast.
export const DEFAULT_INDEX_RETURN = 12

// Date helpers that work on "YYYY-MM-DD" strings (no time-zone surprises).
const toUTC = (iso) => new Date(iso + 'T00:00:00Z')
export function addDays(iso, days) {
  const d = toUTC(iso)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}
export const daysBetween = (fromIso, toIso) => Math.round((toUTC(toIso) - toUTC(fromIso)) / 86400000)

// How much ₹1 grows to after `days`, at `annualReturnPercent` a year.
export const growthFactor = (annualReturnPercent, days) => Math.pow(1 + annualReturnPercent / 100, days / 365)

// ---------------------------------------------------------------------------
// investmentLog: every investment (buy) and refund withdrawal (sell), oldest
// first, with a running total of money put in.
//   [{ t, amount, runningTotal }]   amount: + bought, − taken back
// ---------------------------------------------------------------------------
export function investmentLog(transactions, ratePercent = DEFAULT_RATE) {
  const sorted = transactions
    .filter(isEligible)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  // Work in whole paise so the computer's decimals can't drift.
  let spentPaise = 0 // shop spend so far (refunds subtract)
  let investedPaise = 0 // invested so far
  return sorted.map((t) => {
    spentPaise += (t.type === 'refund' ? -1 : 1) * Math.round(t.amount * 100)
    const target = Math.round((spentPaise * ratePercent) / 100) // rate% of spend so far, rounded
    const amount = (target - investedPaise) / 100
    investedPaise = target
    return { t, amount, runningTotal: investedPaise / 100 }
  })
}

// The amount invested from each transaction, looked up by its ID.
export function investedById(transactions, ratePercent = DEFAULT_RATE) {
  return new Map(investmentLog(transactions, ratePercent).map((e) => [e.t.id, e.amount]))
}

// ---------------------------------------------------------------------------
// valueOn: what all the investments would be worth on a given date, each one
// growing from the day it was made. (Investments made after that date are
// left out.)
// ---------------------------------------------------------------------------
export function valueOn(transactions, ratePercent, annualReturnPercent, asOfIso) {
  let value = 0
  for (const { t, amount } of investmentLog(transactions, ratePercent)) {
    if (t.date > asOfIso) continue
    value += amount * growthFactor(annualReturnPercent, daysBetween(t.date, asOfIso))
  }
  return roundPaise(value)
}

// ---------------------------------------------------------------------------
// project: how the pot could grow if the next years look like the last 12
// months. Each future year repeats the same payments on the same days of
// the year, and each investment grows from its own day.
//
//   transactions   the 12 months of data (plus any simulated payments)
//   ratePercent    % set aside
//   annualReturn   assumed index-fund return, % a year
//   years          how many years to project (1–10)
//   periodStart    first day of the 12-month window, e.g. "2025-12-01"
//
// The maths, in two steps:
//   1. One year's investments are worth, at the end of that year,
//        A = Σ amount × (1 + r) ^ ((365 − day of the year it was made) ÷ 365)
//   2. That repeats every year, and earlier years keep growing, so after Y years
//        value = A × (1 + (1 + r) + (1 + r)² + … + (1 + r)^(Y − 1))
//
// Returns one row per year (year 0 = start):
//   { year, invested, value }
// ---------------------------------------------------------------------------
export function project({ transactions, ratePercent = DEFAULT_RATE, annualReturn = DEFAULT_INDEX_RETURN, years, periodStart }) {
  const r = annualReturn / 100
  let perYear = 0 // money put in each year
  let A = 0 // that year's money, valued at the end of the year
  for (const { t, amount } of investmentLog(transactions, ratePercent)) {
    // Day of the 12-month cycle (0–364). Simulated payments made after the
    // window wrap round to the same day of the next cycle.
    const day = ((daysBetween(periodStart, t.date) % 365) + 365) % 365
    perYear += amount
    A += amount * Math.pow(1 + r, (365 - day) / 365)
  }

  const rows = [{ year: 0, invested: 0, value: 0 }]
  let value = 0
  for (let y = 1; y <= years; y++) {
    value = value * (1 + r) + A // last year's pot grows a year, plus this year's investments
    rows.push({ year: y, invested: roundPaise(perYear * y), value: roundPaise(value) })
  }
  return rows
}
