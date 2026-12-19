// Vite = the tool that runs the app locally and builds it for the web.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The chart library makes the bundle ~600 kB (about 180 kB once compressed).
  // That's fine for a demo, so we raise the warning threshold.
  build: { chunkSizeWarningLimit: 800 },
})
