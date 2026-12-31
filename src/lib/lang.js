// Le site existe en français (/) et en anglais (/en/), avec les mêmes composants.
// La langue vient de <html lang> ; pendant la construction, scripts/prerender.mjs la donne.
const lang = typeof document === 'undefined' ? globalThis.__LANG__ : document.documentElement.lang

export const EN = lang === 'en'
export const LOCALE = EN ? 'en-GB' : 'fr-FR'

/** Choisit le texte (ou le JSX) de la langue de la page. */
export const tr = (fr, en) => (EN ? en : fr)

export const HOME_URL = tr('/', '/en/')
export const LEGAL_URL = tr('/mentions-legales.html', '/en/legal-notice.html')
export const ANONYMOUS = tr('Anonyme', 'Anonymous')

/** Montant en euros : « 5 000 € » ou « €5,000 ». */
export const euros = (n) => {
  const amount = Math.round(n).toLocaleString(LOCALE)
  return tr(`${amount}\u00a0€`, `€${amount}`)
}
