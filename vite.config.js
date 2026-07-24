import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Keep base relative so this can be zipped and hosted anywhere
  // (Netlify drop, GitHub Pages, a subfolder, etc.)
  base: './',
})
