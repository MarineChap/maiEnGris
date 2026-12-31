import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Une page par langue, avec les mêmes composants (voir src/lib/lang.js)
  build: { rolldownOptions: { input: { index: 'index.html', en: 'en/index.html' } } },
})
