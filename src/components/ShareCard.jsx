// ---------------------------------------------------------------------------
// ShareCard — a downloadable image (1080 × 1350, Instagram/LinkedIn portrait)
// showing the percentage, the amount invested and the projected value.
// It is clearly marked as a simulation.
//
// The card is drawn on a <canvas> (a drawing surface in the browser), so it
// needs no extra library and the download is pixel-for-pixel what you see.
// ---------------------------------------------------------------------------
import { useEffect, useRef, useState } from 'react'
import { formatINR, formatPct } from '../lib/format.js'

const W = 1080
const H = 1350
const C = {
  ink: '#0a0b0d', surface: '#121418', line: '#262a31', ivory: '#ece6da',
  muted: '#8b919b', gold: '#d4b47a', sage: '#8fbfa3',
}
const SERIF = 'Fraunces, Georgia, serif'
const SANS = 'Inter, system-ui, sans-serif'

// Rounded rectangle path (used for the frame, logo box and badge).
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

// Writes text, making the font smaller if needed so it fits in maxWidth.
function fitText(ctx, text, x, y, maxWidth, size, weight = 400, family = SERIF) {
  let s = size
  ctx.font = `${weight} ${s}px ${family}`
  while (ctx.measureText(text).width > maxWidth && s > 24) {
    s -= 2
    ctx.font = `${weight} ${s}px ${family}`
  }
  ctx.fillText(text, x, y)
}

// Draws the whole card onto the canvas.
function draw(canvas, { rate, invested, projected, years, annualReturn, payments }) {
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, W, H)

  // Background with a soft gold glow at the top
  ctx.fillStyle = C.ink
  ctx.fillRect(0, 0, W, H)
  const glow = ctx.createRadialGradient(W / 2, -100, 50, W / 2, -100, 900)
  glow.addColorStop(0, 'rgba(212,180,122,0.22)')
  glow.addColorStop(1, 'rgba(212,180,122,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)

  // Thin frame
  ctx.strokeStyle = C.line
  ctx.lineWidth = 2
  roundRect(ctx, 40, 40, W - 80, H - 80, 36)
  ctx.stroke()

  const left = 100
  ctx.textBaseline = 'alphabetic'

  // Logo: ₹ in a rounded square, then the name
  ctx.strokeStyle = 'rgba(212,180,122,0.5)'
  roundRect(ctx, left, 110, 76, 76, 18)
  ctx.stroke()
  ctx.fillStyle = C.gold
  ctx.font = `600 44px ${SERIF}`
  ctx.textAlign = 'center'
  ctx.fillText('₹', left + 38, 164)
  ctx.textAlign = 'left'
  ctx.fillStyle = C.ivory
  ctx.font = `400 40px ${SERIF}`
  ctx.fillText('Spare Rupee', left + 100, 162)

  // "SIMULATION" badge, top right
  ctx.font = `600 22px ${SANS}`
  const badge = 'SIMULATION'
  const bw = ctx.measureText(badge).width + 64
  roundRect(ctx, W - 100 - bw, 120, bw, 56, 28)
  ctx.fillStyle = 'rgba(212,180,122,0.12)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(212,180,122,0.45)'
  ctx.stroke()
  ctx.fillStyle = C.gold
  ctx.beginPath()
  ctx.arc(W - 100 - bw + 30, 148, 6, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillText(badge, W - 100 - bw + 46, 156)

  // Headline: "I set aside / 5% / of every UPI spend"
  ctx.fillStyle = C.muted
  ctx.font = `400 40px ${SANS}`
  ctx.fillText('I set aside', left, 330)
  ctx.fillStyle = C.gold
  ctx.font = `600 230px ${SERIF}`
  ctx.fillText(formatPct(rate), left - 8, 550)
  ctx.fillStyle = C.ivory
  ctx.font = `400 52px ${SERIF}`
  ctx.fillText('of every UPI spend at a shop,', left, 640)
  ctx.fillText('invested instantly in an index fund.', left, 706)

  // Divider
  ctx.fillStyle = C.line
  ctx.fillRect(left, 790, W - 2 * left, 2)

  // Two numbers side by side
  const col2 = W / 2 + 20
  ctx.fillStyle = C.muted
  ctx.font = `500 24px ${SANS}`
  ctx.fillText('INVESTED IN 12 MONTHS', left, 860)
  ctx.fillText(`PROJECTED IN ${years} ${years === 1 ? 'YEAR' : 'YEARS'}`, col2, 860)
  const colWidth = col2 - left - 30
  ctx.fillStyle = C.ivory
  fitText(ctx, formatINR(Math.round(invested)), left, 950, colWidth, 72)
  ctx.fillStyle = C.gold
  fitText(ctx, formatINR(Math.round(projected)), col2, 950, W - left - col2, 72)
  ctx.fillStyle = C.muted
  ctx.font = `400 24px ${SANS}`
  ctx.fillText(`from ${payments} UPI payments`, left, 995)
  ctx.fillText(`at an assumed ${formatPct(annualReturn)} a year`, col2, 995)

  // Disclaimer box
  roundRect(ctx, left, 1080, W - 2 * left, 120, 20)
  ctx.fillStyle = C.surface
  ctx.fill()
  ctx.fillStyle = C.muted
  ctx.font = `400 24px ${SANS}`
  ctx.fillText('Simulation with dummy data. No real money was invested.', left + 32, 1130)
  ctx.fillText('Returns are illustrative assumptions, not a forecast or advice.', left + 32, 1168)

  // Credit
  ctx.fillStyle = C.muted
  ctx.font = `400 24px ${SANS}`
  ctx.fillText('A concept demo by', left, 1262)
  const w = ctx.measureText('A concept demo by ').width
  ctx.fillStyle = C.ivory
  ctx.font = `600 24px ${SANS}`
  ctx.fillText('Ayush', left + w, 1262)
}

export default function ShareCard(props) {
  const canvasRef = useRef(null)
  const [ready, setReady] = useState(false)

  // Wait for the web fonts, then draw. Redraws whenever the numbers change.
  useEffect(() => {
    let cancelled = false
    Promise.all([
      document.fonts.load(`600 100px Fraunces`),
      document.fonts.load(`400 100px Fraunces`),
      document.fonts.load(`400 20px Inter`),
      document.fonts.load(`600 20px Inter`),
    ])
      .catch(() => {}) // if fonts fail, draw with the fallbacks
      .then(() => {
        if (cancelled || !canvasRef.current) return
        draw(canvasRef.current, props)
        setReady(true)
      })
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.rate, props.invested, props.projected, props.years, props.annualReturn, props.payments])

  // Save the canvas as a PNG file.
  function download() {
    canvasRef.current.toBlob((blob) => {
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `spare-rupee-simulation-${props.rate}pct.png`
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    }, 'image/png')
  }

  return (
    <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <h2 className="font-serif text-xl">Share card</h2>
      <p className="mt-1 text-sm text-muted">
        Uses your current settings. Change the rate, the assumed return or the period and the card updates.
      </p>
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        className="mx-auto mt-5 block w-full max-w-sm rounded-xl border border-line"
        role="img"
        aria-label={`Share card: I set aside ${props.rate}% of every UPI spend. Invested in 12 months ${formatINR(Math.round(props.invested))}. Projected in ${props.years} years ${formatINR(Math.round(props.projected))}. Marked as a simulation.`}
      />
      <button
        onClick={download}
        disabled={!ready}
        className="mx-auto mt-5 block w-full max-w-sm rounded-xl bg-gold py-3.5 text-sm font-medium text-ink transition hover:bg-gold/90 disabled:opacity-50"
      >
        Download image (PNG)
      </button>
    </section>
  )
}
