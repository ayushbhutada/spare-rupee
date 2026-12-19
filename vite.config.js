// Vite = the tool that runs the app locally and builds it for the web.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Link previews (WhatsApp, LinkedIn, X…) need the FULL address of the preview
// image. When Vercel builds the site it tells us the site's address, and this
// puts it wherever index.html says %SITE_URL%. On your own computer there's no
// address, so it's left blank (the image still works as "/og-image.png").
function siteUrl() {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
  return {
    name: 'site-url',
    transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', host ? `https://${host}` : ''),
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), siteUrl()],
  // The chart library makes the bundle ~600 kB (about 180 kB once compressed).
  // That's fine for a demo, so we raise the warning threshold.
  build: { chunkSizeWarningLimit: 800 },
})
