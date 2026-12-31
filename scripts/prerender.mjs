import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadEnv } from 'vite'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
// Une langue par lancement : node scripts/prerender.mjs fr|en. Le site lit __LANG__ dans src/lib/lang.js
const lang = process.argv[2] === 'en' ? 'en' : 'fr'
globalThis.__LANG__ = lang
const distIndex = path.join(root, 'dist', lang === 'en' ? 'en/index.html' : 'index.html')
const template = fs.readFileSync(distIndex, 'utf-8')

/** Lit les totaux, pour que les robots voient les vrais chiffres et non « 0 km ». */
async function fetchTotals() {
  const env = loadEnv('production', root)
  const url = env.VITE_SUPABASE_URL
  const key = env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) return undefined
  const get = async (query) => {
    const res = await fetch(`${url}/rest/v1/${query}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) throw new Error(`Supabase ${res.status}`)
    return res.json()
  }
  try {
    const [rows, settings] = await Promise.all([
      get('contributions?select=km'),
      get('settings?select=value&key=eq.alvarum_amount'),
    ])
    const totalKm = rows.reduce((sum, r) => sum + Number(r.km), 0)
    return { totalKm: Math.round(totalKm * 100) / 100, count: rows.length, amount: settings[0]?.value ?? null }
  } catch (err) {
    console.warn('Totaux non lus, la page affichera 0 avant JavaScript :', err.message)
    return undefined
  }
}

try {
  const { render } = await import(path.join(root, 'dist-ssr', 'entry-server.js'))
  const initial = await fetchTotals()
  const appHtml = render(initial)
  if (appHtml) {
    const data = initial
      ? `<script>window.__INITIAL__=${JSON.stringify(initial).replace(/</g, '\\u003c')}</script>`
      : ''
    fs.writeFileSync(distIndex, template.replace('<div id="root"></div>', () => `<div id="root">${appHtml}</div>${data}`))
    console.log('Prérendu SEO appliqué avec succès :', lang, initial ?? '')
  } else {
    console.warn('Prérendu vide — le site fonctionnera quand même sans prérendu.')
  }
} catch (err) {
  console.warn('Prérendu échoué (le site fonctionnera quand même) :', err.message)
}

const sitemap = path.join(root, 'dist', 'sitemap.xml')
const today = new Date().toISOString().slice(0, 10)
fs.writeFileSync(sitemap, fs.readFileSync(sitemap, 'utf-8').replace(/<lastmod>.*?<\/lastmod>/g, `<lastmod>${today}</lastmod>`))
