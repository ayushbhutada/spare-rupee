# Spare Rupee — project brief

## What it is
A web demo by **Ayush** to show recruiters and finance peers. It simulates investing a
percentage of every UPI merchant spend, using Account Aggregator-style consent.

## Hard rules
- **Dummy data only.** No real money, no real APIs, no real personal data.
- **No real bank, UPI app or AA branding** (no real logos, names or colours of real institutions).
- Every projection is **illustrative** and labelled as a simulation, not advice.
- The owner is a coding beginner: comment the code clearly and explain steps in plain English.
- Ask before publishing anything online.

## Stack and look
- React + Vite + Tailwind CSS.
- Dark, premium, private-wealth look. Must work well on phones (mobile-first).

## Change requested after stage 5 (overrides stages 3–4 where they differ)
- Invest at EVERY transaction: each merchant payment's set-aside is invested instantly; a refund
  takes its set-aside back out instantly. No weekly or monthly debit, no weekly ledger.
- 100% index fund. No split; one editable assumed return (default 12%, illustrative).
- The "Invested" tab shows each investment with a running total and its value today.
- Projection: each future year repeats the last 12 months' payments on the same days; each
  investment grows from its own day (daily compounding of the yearly rate).

- Adjustable yearly shop spend: slider ₹50,000–₹5,00,000 (step ₹10,000, default ₹1,50,000 =
  the data's own total). Dummy shop payments and refunds are scaled to match exactly;
  transfers, card bills and simulated payments are not scaled.

- Cleaner site: ONLY shop (merchant) payments are shown. Transfers and card bills are excluded
  and never shown with amounts. Refunds are folded into the payment they belong to (not shown
  separately); dummy data's shop spend AFTER refunds is exactly ₹1,50,000 (₹7,500 at 5%).
  The simulator only adds shop payments.

## Build stages (do one at a time, in order)
1. Brief and plan (this file) — wait for approval before coding.
2. Consent and data: landing screen, mock consent screen (data requested, duration, revoke),
   12 months of realistic dummy UPI transactions (~₹1.5 lakh merchant spend) incl.
   person-to-person transfers, refunds and card bill payments. Data lives in its own file
   so a real sandbox can replace it later.
3. Investment engine: dashboard with 1–10% slider (default 5%, changed from 3% at Ayush's request), index/gold/debt/liquid split
   totalling 100%, growth chart with 1–10 year projections. Exclude transfers and card bill
   payments; net off refunds. Editable assumed returns 12/9/7/6%, labelled illustrative.
   Calculations in a separate file, with tests.
4. Ledger and share card: weekly debit ledger (per-transaction set-aside summed into one
   weekly debit), "simulate a payment" button that updates everything live, downloadable
   share card (percentage, amount invested, projected value, marked as a simulation).
5. Check and publish: sceptical review, hand-check one week's totals, fix bugs, test on a
   phone-sized screen, plain-English README, walk through free hosting. Ask before publishing.
