# Spare Rupee

**What if a small slice of every UPI payment you made at a shop was quietly invested?**

Spare Rupee is an interactive demo that answers that question. It takes a year of UPI payments,
invests a percentage of each shop payment in an index fund **the moment it's made**, and shows
what that habit could grow into.

Built by **Ayush** as a concept demo.

> ⚠️ **This is a simulation.** All transactions, people, merchants and banks are made up. No real
> money, bank accounts, UPI apps or APIs are involved. The returns are illustrative assumptions,
> not forecasts, and nothing here is investment advice.

---

## What you can do in it

1. **Give consent.** A mock *Account Aggregator* consent screen shows what data is requested, why,
   for which period, and for how long (3, 6 or 12 months). You can revoke the consent at any time.
2. **Choose your yearly shop spend.** A slider from ₹50,000 to ₹5,00,000 (it starts at the data's own
   ₹1,50,000). Every dummy shop payment and refund is scaled to match, keeping the same pattern;
   transfers and card bills are not changed.
3. **Pick your percentage.** A slider from 1% to 10% (it starts at 5%). Every number on the page
   updates straight away.
4. **See the total invested.** For example, 5% of ₹1,50,000 of shop spending (₹7,500), minus 5% of
   ₹3,235 in refunds (₹161.75), comes to **₹7,338.25** for the year.
5. **Everything goes into one index fund**, with an editable assumed return (12% a year to start).
6. **Project the growth** over 1–10 years, as a chart or a table.
7. **Read the investment log.** One investment per shop payment, one withdrawal per refund, each
   made instantly, with a running total and what the fund would be worth today.
8. **Simulate a payment.** Add a pretend shop payment, refund or transfer dated today; its
   investment happens straight away and everything updates.
9. **Download a share card.** A PNG image showing your percentage, amount invested and projected
   value, clearly marked as a simulation.

## The rules it follows

| Transaction type | What happens |
|---|---|
| Payment to a shop or merchant | ✅ The chosen % is invested in the index fund, instantly |
| Refund from a merchant | ↩️ The same % is taken back out of the fund, instantly ("netted off") |
| Money sent to or received from a person (including rent) | ❌ Not included |
| Credit-card bill payment | ❌ Not included |

- Each set-aside is rounded to the nearest paisa, and every total is the sum of those rounded
  amounts. That way, adding up the rows by hand always gives exactly the total shown.
- **Growth** is counted day by day: an amount invested for `d` days is worth
  `amount × (1 + yearly return) ^ (d ÷ 365)`. So ₹100 invested for exactly a year at 12% is ₹112.
- **Projections** assume every future year has the same payments, on the same days, as the last
  12 months. Each investment grows from its own day.

### A week checked by hand (16–22 Feb 2026, at 5%)

Each row below is its own instant investment (or withdrawal, for a refund).

| Date | Type | Payee | Amount | Set aside |
|---|---|---|---:|---:|
| 16 Feb | Shop | Spice Route Kitchen | ₹215 | +₹10.75 |
| 16 Feb | Shop | Thread & Loom Apparel | ₹818 | +₹40.90 |
| 17 Feb | Shop | Brew Lane Café | ₹73 | +₹3.65 |
| 17 Feb | Shop | Brew Lane Café | ₹205 | +₹10.25 |
| 18 Feb | Shop | Northside Fuels | ₹519 | +₹25.95 |
| 18 Feb | Card bill | Card XX4821 | ₹4,692 | ₹0.00 |
| 19 Feb | Refund | Swift Cabs | ₹93 | −₹4.65 |
| 19 Feb | Transfer | Priya Nair | ₹360 | ₹0.00 |
| 20 Feb | Shop | Spice Route Kitchen | ₹268 | +₹13.40 |
| 20 Feb | Transfer | Rohan Mehta | ₹1,640 | ₹0.00 |
| 21 Feb | Shop | Greenleaf Grocers | ₹217 | +₹10.85 |
| 21 Feb | Shop | WellCare Pharmacy | ₹377 | +₹18.85 |
| 22 Feb | Refund | Thread & Loom Apparel | ₹818 | −₹40.90 |
| 22 Feb | Shop | Northside Fuels | ₹700 | +₹35.00 |
| | | **Payments ₹169.60 − refunds ₹45.55** | | **₹124.05** |

Over that week, the investment log's running total rises by the same **₹124.05**.

---

## Running it on your computer

You need [Node.js](https://nodejs.org) (version 20 or newer). Then, in a terminal in this folder:

```bash
npm install      # first time only: downloads the libraries
npm run dev      # starts the app
```

Open **http://localhost:5173** in your browser. Press `Ctrl + C` in the terminal to stop it.

Other commands:

| Command | What it does |
|---|---|
| `npm test` | Runs the 27 automated checks on the maths |
| `npm run build` | Makes the final website files in the `dist` folder |
| `npm run preview` | Shows that built version locally |
| `npm run generate:data` | Re-creates the dummy transactions (always the same data) |

## How the project is organised

```
src/
├── data/transactions.js      ← ALL the dummy data (550 transactions)
├── lib/
│   ├── calculations.js       ← ALL the money maths, in one place
│   ├── calculations.test.js  ← tests for the maths
│   ├── consent.js            ← the mock consent (saved in your browser only)
│   └── format.js             ← ₹1,50,000-style formatting and dates
├── screens/                  ← Landing, Consent, Dashboard
└── components/               ← the pieces of the dashboard (slider, chart, investment log, …)
scripts/generate-transactions.mjs  ← makes the dummy data
```

### Swapping in real (sandbox) data later

Only `src/data/transactions.js` needs to change. Replace it with a file that exports `ACCOUNT` and
`transactions` in the same shape; the comment at the top of the file describes each field. A
real feed would also need a step that labels each transaction as `merchant`, `p2p`, `refund` or
`card_bill`.

## Built with

[React](https://react.dev), [Vite](https://vite.dev), [Tailwind CSS](https://tailwindcss.com),
[Recharts](https://recharts.org) for the chart and [Vitest](https://vitest.dev) for the tests. The
share card is drawn on an HTML canvas.

## Limits, honestly

- The data is fictional and the classification (shop vs. person) is already done in the data.
- The index fund's return is a fixed assumption; real markets go up and down, and can lose money.
- Real investing would involve fund units, prices, minimum amounts and charges, which are left out here.
- Your settings and simulated payments are not saved, so refreshing the page resets them.
- There's no real consent, no real Account Aggregator and no real investing.
