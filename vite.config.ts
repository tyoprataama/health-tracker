import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base so the app works on GitHub Pages project sites
// (e.g. https://<user>.github.io/<repo>/) as well as custom domains.
export default defineConfig({
  base: './',
  plugins: [react()],
})
