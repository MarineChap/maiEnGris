import { useState } from 'react'
import { MotionConfig } from 'framer-motion'
import SiteHeader from '../components/layout/SiteHeader'
import HeroSection from '../components/layout/HeroSection'
import SiteFooter from '../components/layout/SiteFooter'
import RaceMountainPath from '../components/RaceMountainPath'
import { RACES, FINAL_PEAK_KM } from '../data/races'
import { PhotoButton, PhotoView } from './Photo'
import './Edition2026.css'

const TOTAL = { km: 4516.09, dons: '4930', participations: 187 }

// Préparés par scripts/archive-2026.py dans un dossier ignoré par Git : la page marche aussi sans eux
const [DATA = []] = Object.values(import.meta.glob('./archive-2026.local/messages.json', { eager: true, import: 'default' }))
const FILES = import.meta.glob('./archive-2026.local/*.jpg', { eager: true, import: 'default' })
const ALL = DATA.map((m) => ({ ...m, photo: m.photo && FILES[`./archive-2026.local/${m.photo}`], photoAlt: `Photo envoyée par ${m.prenom}` }))
const MESSAGES = ALL.filter((m) => m.message || m.photo).reverse()
const OTHERS = ALL.filter((m) => !m.message && !m.photo)
const NAMES = [...new Set(OTHERS.map((m) => m.prenom))].filter((n) => n !== 'Anonyme').sort((a, b) => a.localeCompare(b, 'fr'))
const day = (d) => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })

/** L'édition 2026 telle qu'elle était, mais figée : ni don, ni ajout de kilomètres, ni base de données. */
export default function Edition2026() {
  const [photo, setPhoto] = useState(null)
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#contenu">Aller au contenu</a>
      <SiteHeader />
      <aside className="past-band" aria-label="Édition passée">Vous regardez l'édition 2026, terminée. Merci à toutes et à tous. <a href="/apercu-2027.html">Revenir à 2027</a></aside>
      <main id="contenu" tabIndex={-1}>
        <HeroSection closed />
        <RaceMountainPath
          races={RACES}
          currentKm={TOTAL.km}
          dbKm={0}
          contributions={[]}
          finalPeakKm={FINAL_PEAK_KM}
          totalDonations={TOTAL.dons}
          closedCount={TOTAL.participations}
        />
        <section className="past" aria-labelledby="messages-2026">
          <h2 id="messages-2026">Vos messages</h2>
          {ALL.length === 0 ? <p>Les messages de 2026 ne sont pas sur cet ordinateur.</p> : (
            <>
              <ul className="wall" role="list">
                {MESSAGES.map((m) => (
                  <li key={m.id}>
                    {m.photo && <PhotoButton m={m} onClick={() => setPhoto(m)} />}
                    {m.message && <p>{m.message}</p>}
                    <p className="wall__who"><strong>{m.prenom}</strong> · {m.km.toLocaleString('fr-FR')} km · {day(m.date)}</p>
                  </li>
                ))}
              </ul>
              <h2>Ils ont aussi couru et marché pour Dom</h2>
              <p>{NAMES.join(', ')}, et toutes les personnes qui n'ont pas laissé leur prénom.</p>
            </>
          )}
        </section>
      </main>
      <SiteFooter />
      {photo && <PhotoView m={photo} onClose={() => setPhoto(null)} />}
    </MotionConfig>
  )
}
