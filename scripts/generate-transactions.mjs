// ---------------------------------------------------------------------------
// generate-transactions.mjs
//
// Creates src/data/transactions.js: 12 months of FAKE UPI transactions.
// Run it with:  npm run generate:data
//
// It uses a "seeded" random number generator, so it makes exactly the same
// data every time. That keeps tests and hand-checks stable.
//
// Every merchant, person and UPI ID here is made up. None is a real brand.
// ---------------------------------------------------------------------------

import { writeFileSync } from 'node:fs'

// --- Seeded random numbers (same "random" sequence every run) --------------
function mulberry32(seed) {
  return function () {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = mulberry32(20261214)
const between = (min, max) => min + rand() * (max - min)
const pick = (list) => list[Math.floor(rand() * list.length)]
// Turns an average (e.g. 2.5 a month) into a whole count, e.g. 2 or 3.
const countFor = (avg) => Math.floor(avg) + (rand() < avg % 1 ? 1 : 0)

// --- The 12-month window: 1 Dec 2025 to 30 Nov 2026 -------------------------
const MONTHS = []
for (let i = 0; i < 12; i++) MONTHS.push({ year: 2025 + Math.floor((11 + i) / 12), month: (11 + i) % 12 })
const daysIn = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
const iso = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
const randomTime = (fromHour = 8, toHour = 23) => {
  const h = Math.floor(between(fromHour, toHour))
  const min = Math.floor(between(0, 60))
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`
}

// --- Fictional merchants ----------------------------------------------------
// perMonth = how many payments a month on average; min/max = amount range in ₹.
const MERCHANTS = [
  { name: 'Greenleaf Grocers', upi: 'greenleaf.grocers@demoupi', category: 'Groceries', perMonth: 4, min: 400, max: 2200 },
  { name: 'Sharma Kirana Store', upi: 'sharmakirana@demoupi', category: 'Groceries', perMonth: 5, min: 60, max: 450 },
  { name: 'Spice Route Kitchen', upi: 'spiceroute@demoupi', category: 'Food delivery', perMonth: 3, min: 220, max: 680 },
  { name: 'Bowl & Bento', upi: 'bowlbento@demoupi', category: 'Food delivery', perMonth: 2, min: 250, max: 560 },
  { name: 'Brew Lane Café', upi: 'brewlane@demoupi', category: 'Café', perMonth: 4, min: 120, max: 420 },
  { name: 'Kettle Corner', upi: 'kettlecorner@demoupi', category: 'Café', perMonth: 3, min: 30, max: 90 },
  { name: 'Swift Cabs', upi: 'swiftcabs@demoupi', category: 'Transport', perMonth: 6, min: 90, max: 520 },
  { name: 'City Metro Smartcard', upi: 'citymetro@demoupi', category: 'Transport', perMonth: 1, min: 300, max: 500, round: 100 },
  { name: 'Northside Fuels', upi: 'northsidefuels@demoupi', category: 'Fuel', perMonth: 2, min: 500, max: 1500, round: 50 },
  { name: 'WellCare Pharmacy', upi: 'wellcare@demoupi', category: 'Health', perMonth: 1.2, min: 120, max: 950 },
  { name: 'Thread & Loom Apparel', upi: 'threadloom@demoupi', category: 'Shopping', perMonth: 0.7, min: 900, max: 3400 },
  { name: 'HomeNest Décor', upi: 'homenest@demoupi', category: 'Shopping', perMonth: 0.4, min: 450, max: 2600 },
  { name: 'Pixel Electronics', upi: 'pixelelectronics@demoupi', category: 'Shopping', perMonth: 0.15, min: 1800, max: 7500 },
  { name: 'Cinestar Screens', upi: 'cinestar@demoupi', category: 'Entertainment', perMonth: 1, min: 280, max: 900 },
  { name: 'FitZone Gym', upi: 'fitzone@demoupi', category: 'Health', perMonth: 0, min: 0, max: 0 }, // paid quarterly, below
]

// Fixed monthly bills paid to merchants (same amount, or a range, each month).
const MONTHLY_BILLS = [
  { name: 'Streamly Subscription', upi: 'streamly@demoupi', category: 'Subscriptions', day: 5, amount: 199 },
  { name: 'TalkMore Mobile Recharge', upi: 'talkmore@demoupi', category: 'Bills & recharge', day: 9, amount: 349 },
  { name: 'City Power Board', upi: 'citypower@demoupi', category: 'Bills & recharge', day: 14, min: 650, max: 1900 },
  { name: 'SkyNet Broadband', upi: 'skynetbb@demoupi', category: 'Bills & recharge', day: 3, amount: 589 },
]

// Fictional friends and family for person-to-person (P2P) transfers.
const PEOPLE = [
  { name: 'Rohan Mehta', upi: 'rohan.m@demoupi' },
  { name: 'Priya Nair', upi: 'priya.nair@demoupi' },
  { name: 'Kabir Shah', upi: 'kabir.s@demoupi' },
  { name: 'Ananya Iyer', upi: 'ananya.i@demoupi' },
  { name: 'Mom', upi: 'family.home@demoupi' },
]
const LANDLORD = { name: 'Suresh Kulkarni (Rent)', upi: 'skulkarni@demoupi' }

const raw = [] // every transaction goes in here before sorting

function addMerchant(m, date, amount) {
  raw.push({
    date, time: randomTime(), type: 'merchant', direction: 'debit',
    amount, counterparty: m.name, upiId: m.upi, category: m.category,
  })
}
const roundTo = (value, step = 1) => Math.round(value / step) * step

for (const { year, month } of MONTHS) {
  const days = daysIn(year, month)
  // Festive season (Oct/Nov) and December: a bit more shopping.
  const festive = month === 9 || month === 10 || month === 11

  // 1. Everyday merchant payments
  for (const m of MERCHANTS) {
    const avg = m.category === 'Shopping' && festive ? m.perMonth * 2.2 : m.perMonth
    const n = countFor(avg)
    for (let i = 0; i < n; i++) {
      const d = 1 + Math.floor(rand() * days)
      addMerchant(m, iso(year, month, d), roundTo(between(m.min, m.max), m.round || 1))
    }
  }
  // Gym: paid every 3 months
  if (month % 3 === 0) addMerchant(MERCHANTS.find((m) => m.name === 'FitZone Gym'), iso(year, month, 2), 2999)

  // 2. Monthly bills
  for (const b of MONTHLY_BILLS) {
    const amount = b.amount ?? roundTo(between(b.min, b.max))
    addMerchant(b, iso(year, month, Math.min(b.day, days)), amount)
  }

  // 3. Person-to-person transfers (EXCLUDED from investing later)
  raw.push({ date: iso(year, month, 1), time: '09:15', type: 'p2p', direction: 'debit', amount: 14000,
    counterparty: LANDLORD.name, upiId: LANDLORD.upi, category: 'Transfer', note: 'Monthly rent' })
  for (let i = 0; i < countFor(3); i++) {
    const p = pick(PEOPLE.slice(0, 4))
    raw.push({ date: iso(year, month, 1 + Math.floor(rand() * days)), time: randomTime(), type: 'p2p', direction: 'debit',
      amount: roundTo(between(150, 1800), 10), counterparty: p.name, upiId: p.upi, category: 'Transfer', note: pick(['Dinner split', 'Trip share', 'Movie tickets', 'Gift', 'Cab share']) })
  }
  for (let i = 0; i < countFor(1.5); i++) {
    const p = pick(PEOPLE.slice(0, 4))
    raw.push({ date: iso(year, month, 1 + Math.floor(rand() * days)), time: randomTime(), type: 'p2p', direction: 'credit',
      amount: roundTo(between(200, 1500), 10), counterparty: p.name, upiId: p.upi, category: 'Transfer', note: 'Paid back' })
  }
  if (month === 10) { // Diwali gift from family (November)
    raw.push({ date: iso(year, month, 8), time: '11:02', type: 'p2p', direction: 'credit', amount: 5000,
      counterparty: 'Mom', upiId: 'family.home@demoupi', category: 'Transfer', note: 'Diwali gift' })
  }

  // 4. Credit-card bill payment (EXCLUDED: the card spends aren't UPI merchant spends here)
  raw.push({ date: iso(year, month, Math.min(18, days)), time: '20:40', type: 'card_bill', direction: 'debit',
    amount: roundTo(between(4500, 13000)), counterparty: 'Card bill payment · Card XX4821', upiId: 'cardbill.xx4821@demoupi',
    category: 'Card bill' })
}

// Sort by date and time, then give every transaction a stable ID.
raw.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))

// --- Scale merchant spend to about ₹1,50,000 for the year ------------------
// Fixed-price items (subscriptions, recharges, gym) keep their price; everything
// else is scaled so the year's merchant spend lands near the target.
const TARGET = 150000
const FIXED = ['Streamly Subscription', 'TalkMore Mobile Recharge', 'SkyNet Broadband', 'FitZone Gym', 'City Metro Smartcard']
const merchants = raw.filter((t) => t.type === 'merchant')
const fixedTotal = merchants.filter((t) => FIXED.includes(t.counterparty)).reduce((s, t) => s + t.amount, 0)
const flexTotal = merchants.filter((t) => !FIXED.includes(t.counterparty)).reduce((s, t) => s + t.amount, 0)
const factor = (TARGET - fixedTotal) / flexTotal
for (const t of merchants) {
  if (!FIXED.includes(t.counterparty)) t.amount = Math.max(10, Math.round(t.amount * factor))
}
// Rounding leaves the total a few rupees off the target. Put the difference on
// the single biggest flexible payment so the year is EXACTLY ₹1,50,000.
const flexible = merchants.filter((t) => !FIXED.includes(t.counterparty))
const residual = TARGET - merchants.reduce((s, t) => s + t.amount, 0)
flexible.reduce((big, t) => (t.amount > big.amount ? t : big)).amount += residual

raw.forEach((t, i) => { t.id = `TXN${String(i + 1).padStart(4, '0')}` })

// --- Refunds (credits that cancel part or all of an earlier merchant payment)
const refundable = raw.filter((t) => t.type === 'merchant' && ['Shopping', 'Food delivery', 'Transport'].includes(t.category) && t.date < '2026-11-20')
const refunds = []
const used = new Set()
const shopping = refundable.filter((t) => t.category === 'Shopping')
while (refunds.length < 9) {
  // The first 3 refunds are shopping returns (bigger amounts); the rest are any type.
  const orig = refunds.length < 3 ? pick(shopping) : pick(refundable)
  if (used.has(orig.id)) continue
  used.add(orig.id)
  const full = orig.category === 'Shopping' || rand() < 0.4
  const amount = full ? orig.amount : Math.max(20, Math.round(orig.amount * between(0.2, 0.6)))
  const d = new Date(orig.date + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + 2 + Math.floor(rand() * 7))
  refunds.push({
    date: d.toISOString().slice(0, 10), time: randomTime(10, 20), type: 'refund', direction: 'credit',
    amount, counterparty: orig.counterparty, upiId: orig.upiId, category: orig.category,
    refundOf: orig.id, note: full ? 'Full refund' : 'Partial refund',
  })
}
refunds.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
refunds.forEach((r, i) => { r.id = `RFD${String(i + 1).padStart(3, '0')}` })

// The website shows shop spend AFTER refunds. Add the refunded total onto the
// biggest payment that wasn't refunded, so spend after refunds is EXACTLY
// ₹1,50,000.
const refundedTotal = refunds.reduce((s, r) => s + r.amount, 0)
raw
  .filter((t) => t.type === 'merchant' && !FIXED.includes(t.counterparty) && !used.has(t.id))
  .reduce((big, t) => (t.amount > big.amount ? t : big)).amount += refundedTotal

const all = [...raw, ...refunds].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))

// Put the fields in a tidy, readable order.
const tidy = all.map(({ id, date, time, type, direction, amount, counterparty, upiId, category, note, refundOf }) => {
  const t = { id, date, time, type, direction, amount, counterparty, upiId, category }
  if (note) t.note = note
  if (refundOf) t.refundOf = refundOf
  return t
})

// --- Write the data file ----------------------------------------------------
const header = `// ---------------------------------------------------------------------------
// transactions.js — DUMMY DATA ONLY
//
// 12 months (1 Dec 2025 – 30 Nov 2026) of made-up UPI transactions for one
// made-up account. No real people, merchants, banks or money.
//
// This file is GENERATED by scripts/generate-transactions.mjs — to change the
// data, edit that script and run:  npm run generate:data
//
// TO USE A REAL SANDBOX LATER: replace this file with one that exports the same
// two things (ACCOUNT and transactions) in the same shape. Nothing else in the
// app needs to change.
//
// Shape of one transaction:
//   id           unique ID, e.g. "TXN0042" (refunds are "RFD001"…)
//   date, time   "YYYY-MM-DD", "HH:MM" (Indian time)
//   type         "merchant"  – paid a shop/service       → eligible for investing
//                "p2p"       – sent to / received from a person → excluded
//                "refund"    – money back from a merchant → netted off
//                "card_bill" – credit-card bill payment → excluded
//   direction    "debit" (money out) or "credit" (money in)
//   amount       rupees, always positive
//   counterparty who was paid / who paid
//   upiId        their (fake) UPI ID
//   category     e.g. "Groceries", "Transport", "Transfer"
//   note         optional
//   refundOf     for refunds: the ID of the original payment
// ---------------------------------------------------------------------------
`

const body = `${header}
// The (fictional) bank account the consent screen links to.
export const ACCOUNT = {
  holder: 'Demo User',
  maskedNumber: 'XXXX XXXX 4821',
  accountType: 'Savings',
  bankName: 'Demo Bank (fictional)',
  vpa: 'demo.user@demoupi',
  periodStart: '2025-12-01',
  periodEnd: '2026-11-30',
}

// One transaction per line.
export const transactions = [
${tidy.map((t) => '  ' + JSON.stringify(t).replace(/"([a-zA-Z]+)":/g, '$1: ').replace(/,(?=[a-zA-Z]+: )/g, ', ')).join(',\n')},
]
`
writeFileSync(new URL('../src/data/transactions.js', import.meta.url), body)

// Print a quick summary so we can sanity-check the numbers.
const sum = (f) => tidy.filter(f).reduce((s, t) => s + t.amount, 0)
console.log('Transactions:', tidy.length)
console.log('Merchant spend (before refunds): ₹', sum((t) => t.type === 'merchant'), `(${tidy.filter((t) => t.type === 'merchant').length} payments)`)
console.log('Refunds: ₹', sum((t) => t.type === 'refund'), `(${refunds.length})`)
console.log('Shop spend after refunds: ₹', sum((t) => t.type === 'merchant') - sum((t) => t.type === 'refund'))
console.log('P2P sent: ₹', sum((t) => t.type === 'p2p' && t.direction === 'debit'), ' received: ₹', sum((t) => t.type === 'p2p' && t.direction === 'credit'))
console.log('Card bills: ₹', sum((t) => t.type === 'card_bill'))
