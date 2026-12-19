// ---------------------------------------------------------------------------
// Landing.jsx — the first screen. Explains the idea in one glance and
// leads to the consent screen.
// ---------------------------------------------------------------------------
import Logo from '../components/Logo.jsx'
import SimulationBadge from '../components/SimulationBadge.jsx'
import Footer from '../components/Footer.jsx'

// The three steps shown under the headline.
const STEPS = [
  { n: '01', title: 'Consent', text: 'Share 12 months of UPI history through a mock Account Aggregator consent. You can revoke it at any time.' },
  { n: '02', title: 'Invest instantly', text: 'Choose a slice of every merchant payment, from 1% to 10%. It goes into an index fund the moment you pay. Transfers and card bills are left out; refunds are taken back.' },
  { n: '03', title: 'Grow', text: 'See what the index fund could be worth today, and projections from 1 to 10 years.' },
]

export default function Landing({ onStart, notice }) {
  return (
    <div className="min-h-screen">
      <div className="glow">
        <header className="mx-auto flex max-w-3xl items-center justify-between px-5 pt-6">
          <Logo />
          <div className="hidden sm:block"><SimulationBadge /></div>
        </header>

        <main className="mx-auto max-w-3xl px-5 pt-16 pb-10 sm:pt-24">
          {/* A message shown after consent is revoked, for example */}
          {notice && (
            <div role="status" className="mb-8 rounded-xl border border-sage/30 bg-sage/10 px-4 py-3 text-sm text-sage">
              {notice}
            </div>
          )}

          <div className="sm:hidden"><SimulationBadge /></div>
          <h1 className="mt-5 font-serif text-4xl leading-[1.1] tracking-tight sm:text-6xl">
            Every rupee you spend,
            <br />
            <span className="text-gold">quietly invested.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Spare Rupee simulates investing a small percentage of each UPI payment you make at a shop, in an index
            fund, the moment you pay. It shows what an everyday habit could grow into.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              onClick={onStart}
              className="rounded-xl bg-gold px-6 py-3.5 font-medium text-ink transition hover:bg-gold/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            >
              Start the simulation
            </button>
            <span className="text-sm text-muted">Takes 30 seconds · uses dummy data only</span>
          </div>
        </main>
      </div>

      <section className="mx-auto max-w-3xl px-5">
        <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n} className="bg-surface p-5">
              <div className="font-serif text-sm text-gold">{s.n}</div>
              <h2 className="mt-2 font-medium">{s.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  )
}
