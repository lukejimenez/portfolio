import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/portfolio/', // ← REPLACE with your repo name when deploying to GitHub Pages
  plugins: [react()],
  // Pre-bundle the demo dependencies at dev-server start. Otherwise Vite finds
  // them on the first click, re-optimizes and force-reloads the page.
  optimizeDeps: { include: ['p5', 'quickhull3d'] },
})
