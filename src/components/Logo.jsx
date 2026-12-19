// The Spare Rupee wordmark: a gold ₹ in a rounded square, plus the name.
export default function Logo({ size = 'md' }) {
  const box = size === 'lg' ? 'h-12 w-12 text-2xl' : 'h-8 w-8 text-base'
  const text = size === 'lg' ? 'text-2xl' : 'text-lg'
  return (
    <div className="flex items-center gap-2.5">
      <div className={`grid place-items-center rounded-xl border border-gold/40 bg-surface font-serif text-gold ${box}`}>₹</div>
      <span className={`whitespace-nowrap font-serif tracking-tight text-ivory ${text}`}>Spare Rupee</span>
    </div>
  )
}
