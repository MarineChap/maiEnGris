// Démo 2027 en ligne, non indexée : https://surlestracesdedom.fr/demo-2027/
// `npm run build:demo` l'écrit dans demo-2027.local, ignoré par Git. Pour publier, copier ce dossier
// sur main dans public/demo-2027 et dist/demo-2027, puis pousser main.
// Les photos et les traces viennent du site publié, à la racine du même domaine.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const page = {
  name: 'page-demo',
  enforce: 'post',
  generateBundle(_, bundle) {
    bundle['apercu-2027.html'].fileName = 'index.html'
    this.emitFile({
      type: 'asset',
      fileName: '.htaccess',
      source: '<IfModule mod_headers.c>\n    Header set X-Robots-Tag "noindex, nofollow"\n</IfModule>\n',
    })
  },
}

export default defineConfig({
  base: '/demo-2027/',
  publicDir: false,
  plugins: [react(), page],
  build: { outDir: 'demo-2027.local', emptyOutDir: true, rolldownOptions: { input: 'apercu-2027.html' } },
})
