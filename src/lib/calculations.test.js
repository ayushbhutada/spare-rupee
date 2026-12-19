// ---------------------------------------------------------------------------
// Tests for calculations.js. Run them with:  npm test
//
// Each test feeds the maths a small example we can work out by hand and
// checks the answer. If someone breaks the maths later, a test goes red.
// ---------------------------------------------------------------------------
import { describe, it, expect } from 'vitest'
import {
  roundPaise, setAsideFor, summarise, DEFAULT_RATE, DEFAULT_INDEX_RETURN,
  addDays, daysBetween, growthFactor, investmentLog, valueOn, project,
  scaleSpend, baseMerchantSpend, SPEND_MIN, SPEND_MAX, applyRefunds,
} from './calculations.js'
import { transactions, ACCOUNT } from '../data/transactions.js'

// Tiny helpers to build test transactions.
const merchant = (amount, date = '2025-12-01', time = '12:00') => ({ type: 'merchant', direction: 'debit', amount, date, time })
const refund = (amount, date = '2025-12-01', time = '12:00') => ({ type: 'refund', direction: 'credit', amount, date, time })
const p2p = (amount, direction = 'debit', date = '2025-12-01') => ({ type: 'p2p', direction, amount, date, time: '12:00' })
const cardBill = (amount, date = '2025-12-01') => ({ type: 'card_bill', direction: 'debit', amount, date, time: '12:00' })

describe('roundPaise', () => {
  it('rounds to 2 decimal places', () => {
    expect(roundPaise(10.414)).toBe(10.41)
    expect(roundPaise(10.415)).toBe(10.42)
    expect(roundPaise(1.005)).toBe(1.01) // a classic computer-maths trap
  })
})

describe('setAsideFor (one transaction)', () => {
  it('invests rate% of a merchant payment', () => {
    expect(setAsideFor(merchant(347), 3)).toBe(10.41)
    expect(setAsideFor(merchant(100), 5)).toBe(5)
  })
  it('takes back rate% of a refund (a negative amount)', () => {
    expect(setAsideFor(refund(100), 5)).toBe(-5)
  })
  it('ignores person-to-person transfers and card bills', () => {
    expect(setAsideFor(p2p(14000), 5)).toBe(0)
    expect(setAsideFor(p2p(500, 'credit'), 5)).toBe(0)
    expect(setAsideFor(cardBill(9000), 5)).toBe(0)
  })
  it('uses 5% when no rate is given', () => {
    expect(DEFAULT_RATE).toBe(5)
    expect(setAsideFor(merchant(200))).toBe(10)
  })
})

describe('summarise (a list of transactions)', () => {
  const sample = [merchant(1000), merchant(500), refund(200), p2p(5000), cardBill(3000)]

  it('excludes transfers and card bills, and nets off refunds', () => {
    const s = summarise(sample, 5)
    expect(s.merchantSpend).toBe(1500)
    expect(s.refunds).toBe(200)
    expect(s.netSpend).toBe(1300)
    expect(s.fromPayments).toBe(75) // 5% of 1,500
    expect(s.fromRefunds).toBe(-10) // 5% of 200, taken back
    expect(s.totalInvested).toBe(65) // = 5% of 1,300
    expect(s.payments).toBe(2)
  })

  it('total equals the sum of each row (no rounding drift) on the real dummy data', () => {
    for (const rate of [1, 3, 5, 7.5, 10]) {
      const rowSum = roundPaise(investmentLog(transactions, rate).reduce((sum, e) => sum + e.amount, 0))
      expect(summarise(transactions, rate).totalInvested).toBe(rowSum)
    }
  })

  it('dummy year at 5%: ₹1,53,235 spent, ₹3,235 refunded → ₹7,500 invested', () => {
    const s = summarise(transactions, 5)
    expect(s.merchantSpend).toBe(153235)
    expect(s.refunds).toBe(3235)
    expect(s.totalInvested).toBe(7500) // 5% of ₹1,50,000
  })
})

describe('dates and growth', () => {
  it('counts days across month and year ends', () => {
    expect(addDays('2025-12-29', 7)).toBe('2026-01-05')
    expect(daysBetween('2025-12-01', '2026-12-01')).toBe(365)
    expect(daysBetween('2026-02-28', '2026-03-01')).toBe(1)
  })
  it('₹1 grows by exactly the yearly return in 365 days', () => {
    expect(growthFactor(12, 365)).toBeCloseTo(1.12, 12)
    expect(growthFactor(12, 0)).toBe(1)
    expect(growthFactor(0, 1000)).toBe(1)
  })
})

describe('investmentLog (one investment per transaction)', () => {
  it('buys on each payment, sells on each refund, skips the rest, in time order', () => {
    const log = investmentLog([
      merchant(300, '2025-12-03'),
      p2p(5000, 'debit', '2025-12-02'),
      merchant(100, '2025-12-01'),
      refund(40, '2025-12-04'),
      cardBill(9000, '2025-12-05'),
    ], 5)
    expect(log.map((e) => e.amount)).toEqual([5, 15, -2])
    expect(log.map((e) => e.runningTotal)).toEqual([5, 20, 18])
  })
  it('the running total ends at the yearly total on the dummy data', () => {
    const log = investmentLog(transactions, 5)
    expect(log.at(-1).runningTotal).toBe(7500)
    expect(log).toHaveLength(462 + 9) // every merchant payment and refund
  })
})

describe('valueOn (what the investments are worth on a date)', () => {
  it('an investment made exactly a year earlier has grown by the yearly return', () => {
    expect(valueOn([merchant(2000, '2025-12-01')], 5, 12, '2026-12-01')).toBe(112) // ₹100 → ₹112
  })
  it('a refund reduces the value; later investments are not counted yet', () => {
    const txns = [merchant(2000, '2025-12-01'), refund(2000, '2025-12-01'), merchant(2000, '2027-01-01')]
    expect(valueOn(txns, 5, 12, '2026-12-01')).toBe(0)
  })
  it('with 0% return, value is just the money put in', () => {
    expect(valueOn(transactions, 5, 0, '2026-11-30')).toBe(7500)
  })
})

describe('project (growth over the years)', () => {
  const start = '2025-12-01'

  it('with 0% return, the value is exactly what you put in', () => {
    const rows = project({ transactions: [merchant(1000, '2025-12-01')], ratePercent: 10, annualReturn: 0, years: 3, periodStart: start })
    expect(rows.map((r) => r.value)).toEqual([0, 100, 200, 300])
    expect(rows.map((r) => r.invested)).toEqual([0, 100, 200, 300])
  })

  it('gives one row per year, plus year 0', () => {
    expect(project({ transactions, years: 10, periodStart: ACCOUNT.periodStart })).toHaveLength(11)
  })

  it('money invested on day 1 grows a full year by the end of year 1', () => {
    const rows = project({ transactions: [merchant(1000, start)], ratePercent: 10, annualReturn: 12, years: 2, periodStart: start })
    expect(rows[1].value).toBe(112) // ₹100 × 1.12
    expect(rows[2].value).toBe(237.44) // 112 × 1.12 + 112 (next year's ₹100, grown a year)
  })

  it('money invested halfway through the year grows about half a year', () => {
    const mid = addDays(start, 182.5 | 0) // day 182
    const rows = project({ transactions: [merchant(1000, mid)], ratePercent: 10, annualReturn: 12, years: 1, periodStart: start })
    expect(rows[1].value).toBeCloseTo(100 * Math.pow(1.12, (365 - 182) / 365), 2)
  })

  it('year 1 matches valueOn: the same payments, valued at the end of the cycle', () => {
    const end = addDays(ACCOUNT.periodStart, 365) // 1 Dec 2026
    const rows = project({ transactions, ratePercent: 5, annualReturn: 12, years: 1, periodStart: ACCOUNT.periodStart })
    expect(rows[1].value).toBeCloseTo(valueOn(transactions, 5, 12, end), 1)
  })

  it('a higher return always gives a bigger pot', () => {
    const low = project({ transactions, annualReturn: 6, years: 10, periodStart: ACCOUNT.periodStart })
    const high = project({ transactions, annualReturn: DEFAULT_INDEX_RETURN, years: 10, periodStart: ACCOUNT.periodStart })
    expect(high[10].value).toBeGreaterThan(low[10].value)
  })
})

describe('exact totals (rounding the running total)', () => {
  const data = applyRefunds(transactions)
  it('₹2,00,000 at 5% invests exactly ₹10,000 (was ₹10,000.14)', () => {
    expect(summarise(scaleSpend(data, 200000), 5).totalInvested).toBe(10000)
  })
  it('every spend and every rate gives exactly rate% of the spend', () => {
    for (let spend = SPEND_MIN; spend <= SPEND_MAX; spend += 10000) {
      for (let rate = 1; rate <= 10; rate += 0.5) {
        expect(summarise(scaleSpend(data, spend), rate).totalInvested).toBeCloseTo((spend * rate) / 100, 9)
      }
    }
  })
  it('each investment is within 1 paisa of rate% of its payment, in whole paise', () => {
    for (const e of investmentLog(scaleSpend(data, 200000), 7)) {
      expect(Math.abs(e.amount - (e.t.amount * 7) / 100)).toBeLessThanOrEqual(0.01 + 1e-9)
      expect(Math.round(e.amount * 100)).toBeCloseTo(e.amount * 100, 9)
    }
  })
})

describe('applyRefunds (folding refunds into their payments)', () => {
  const pay = (id, amount) => ({ id, type: 'merchant', direction: 'debit', amount, date: '2026-01-01', time: '10:00' })
  const back = (id, refundOf, amount) => ({ id, type: 'refund', direction: 'credit', amount, refundOf, date: '2026-01-05', time: '10:00' })

  it('a partly refunded payment shows what was finally paid', () => {
    const out = applyRefunds([pay('A', 500), back('R1', 'A', 200)])
    expect(out).toHaveLength(1)
    expect(out[0]).toMatchObject({ id: 'A', amount: 300, refunded: 200 })
  })
  it('a fully refunded payment disappears', () => {
    expect(applyRefunds([pay('A', 818), back('R1', 'A', 818), pay('B', 100)]).map((t) => t.id)).toEqual(['B'])
  })
  it('a refund with no matching payment is kept, so it still counts', () => {
    expect(applyRefunds([back('R1', 'ZZZ', 50)]).map((t) => t.id)).toEqual(['R1'])
  })
  it('gives the same total invested as netting refunds off separately', () => {
    for (const rate of [1, 5, 10]) {
      expect(summarise(applyRefunds(transactions), rate).totalInvested).toBe(summarise(transactions, rate).totalInvested)
    }
  })
  it('leaves only shop payments in the dummy data, worth exactly ₹1,50,000', () => {
    const data = applyRefunds(transactions)
    expect(data.some((t) => t.type === 'refund')).toBe(false)
    expect(baseMerchantSpend(data)).toBe(150000)
  })
})

describe('scaleSpend (choosing a yearly spend)', () => {
  const data = applyRefunds(transactions) // what the website uses
  it('the website data has exactly ₹1,50,000 of shop spend', () => {
    expect(baseMerchantSpend(data)).toBe(150000)
  })
  it('at ₹1,50,000 nothing changes', () => {
    expect(scaleSpend(data, 150000)).toBe(data)
  })
  it('scales shop spend to EXACTLY the chosen amount', () => {
    for (let target = SPEND_MIN; target <= SPEND_MAX; target += 10000) {
      expect(summarise(scaleSpend(data, target), 5).merchantSpend).toBe(target)
    }
  })
  it('does not change the original data', () => {
    scaleSpend(data, SPEND_MAX)
    expect(baseMerchantSpend(data)).toBe(150000)
  })
  it('doubling the spend doubles what is invested (to the paisa, give or take rounding)', () => {
    const base = summarise(data, 5).totalInvested
    const doubled = summarise(scaleSpend(data, 300000), 5).totalInvested
    expect(Math.abs(doubled - 2 * base)).toBeLessThan(0.5)
  })
  it('refunds scale too; transfers, card bills and simulated payments do not', () => {
    const txns = [
      { type: 'merchant', direction: 'debit', amount: 1000 },
      { type: 'refund', direction: 'credit', amount: 100 },
      { type: 'p2p', direction: 'debit', amount: 5000 },
      { type: 'card_bill', direction: 'debit', amount: 9000 },
      { type: 'merchant', direction: 'debit', amount: 250, simulated: true },
    ]
    expect(scaleSpend(txns, 2000).map((t) => t.amount)).toEqual([2000, 200, 5000, 9000, 250])
  })
})
