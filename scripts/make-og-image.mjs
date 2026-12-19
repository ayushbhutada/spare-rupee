// ---------------------------------------------------------------------------
// make-og-image.mjs
//
// Creates public/og-image.png: the 1200 × 630 picture that WhatsApp, LinkedIn,
// X and others show when someone shares the site's link.
// Run it with:  npm run make:og-image
//
// The design is written as SVG (a text description of shapes), then turned
// into a PNG. It uses fonts already on Windows (Georgia and Segoe UI); on
// another computer it falls back to similar fonts.
// ---------------------------------------------------------------------------
import { writeFileSync } from 'node:fs'
import { Resvg } from '@resvg/resvg-js'

const W = 1200
const H = 630
const C = { ink: '#0a0b0d', surface: '#121418', line: '#262a31', ivory: '#ece6da', muted: '#8b919b', gold: '#d4b47a', blue: '#338ced' }
const SERIF = 'Georgia, serif'
const SANS = 'Segoe UI, Arial, sans-serif'

// A small rising area, like the app's growth chart, in the bottom-right corner.
const chart = (() => {
  const x0 = 760, x1 = 1110, yBase = 520, pts = []
  for (let i = 0; i <= 10; i++) {
    const value = (Math.pow(1.12, i) - 1) / 0.12 // grows like yearly investing at 12%
    pts.push([x0 + ((x1 - x0) * i) / 10, yBase - value * 9.5])
  }
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const put = `${x0},${yBase} ${x1},${yBase - 10 * 9.5 * 0.55}` // straight "amount put in" line
  return `
    <polygon points="${x0},${yBase} ${line} ${x1},${yBase}" fill="${C.blue}" fill-opacity="0.35"/>
    <polyline points="${line}" fill="none" stroke="${C.blue}" stroke-width="4" stroke-linejoin="round"/>
    <polyline points="${put}" fill="none" stroke="${C.ivory}" stroke-width="3" stroke-dasharray="10 8" opacity="0.8"/>
    <line x1="${x0}" y1="${yBase}" x2="${x1}" y2="${yBase}" stroke="${C.line}" stroke-width="2"/>`
})()

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="glow" cx="30%" cy="0%" r="75%">
      <stop offset="0" stop-color="${C.gold}" stop-opacity="0.22"/>
      <stop offset="1" stop-color="${C.gold}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="${C.ink}"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <rect x="24" y="24" width="${W - 48}" height="${H - 48}" rx="28" fill="none" stroke="${C.line}" stroke-width="2"/>

  <!-- Logo -->
  <rect x="80" y="74" width="64" height="64" rx="16" fill="${C.surface}" stroke="${C.gold}" stroke-opacity="0.5" stroke-width="2"/>
  <text x="112" y="120" text-anchor="middle" font-family="${SERIF}" font-size="38" fill="${C.gold}">₹</text>
  <text x="164" y="118" font-family="${SERIF}" font-size="36" fill="${C.ivory}">Spare Rupee</text>

  <!-- Simulation badge -->
  <rect x="822" y="80" width="298" height="52" rx="26" fill="${C.gold}" fill-opacity="0.12" stroke="${C.gold}" stroke-opacity="0.45" stroke-width="2"/>
  <circle cx="852" cy="106" r="6" fill="${C.gold}"/>
  <text x="870" y="114" font-family="${SANS}" font-size="21" font-weight="600" letter-spacing="1.5" fill="${C.gold}">SIMULATION · DEMO</text>

  <!-- Headline -->
  <text x="80" y="268" font-family="${SERIF}" font-size="76" fill="${C.ivory}">Every rupee you spend,</text>
  <text x="80" y="356" font-family="${SERIF}" font-size="76" fill="${C.gold}">quietly invested.</text>

  <!-- Sub-line -->
  <text x="80" y="430" font-family="${SANS}" font-size="28" fill="${C.muted}">A % of every UPI shop payment, invested</text>
  <text x="80" y="468" font-family="${SANS}" font-size="28" fill="${C.muted}">instantly in an index fund. Try it in 30 seconds.</text>

  ${chart}

  <!-- Footer -->
  <text x="80" y="560" font-family="${SANS}" font-size="22" fill="${C.muted}">Interactive demo · dummy data only · by <tspan fill="${C.ivory}" font-weight="600">Ayush</tspan></text>
</svg>`

const png = new Resvg(svg, {
  fitTo: { mode: 'width', value: W },
  font: { loadSystemFonts: true, defaultFontFamily: 'Segoe UI' },
}).render().asPng()

writeFileSync(new URL('../public/og-image.png', import.meta.url), png)
console.log(`public/og-image.png written (${Math.round(png.length / 1024)} KB)`)
