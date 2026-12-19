// A small pill that reminds everyone this is a simulation with dummy data.
// Used on every screen. On phones it shortens to just "Simulation".
export default function SimulationBadge({ className = '' }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-gold/30 bg-gold/10 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-gold ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
      Simulation<span className="hidden sm:inline"> · Dummy data</span>
    </span>
  )
}
