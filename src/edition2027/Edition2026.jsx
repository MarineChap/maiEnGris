import MountainSVG from '../components/RaceMountainPath/MountainSVG'
import '../styles/RaceMountainPath.css'
import { FINAL_PEAK_KM } from '../data/races'
import { BILAN_2026 } from './config'

// Préparés par scripts/archive-2026.py dans un dossier ignoré par Git : la page marche aussi sans eux
const [DATA = []] = Object.values(import.meta.glob('./archive-2026.local/messages.json', { eager: true, import: 'default' }))
const FILES = import.meta.glob('./archive-2026.local/*.jpg', { eager: true, import: 'default' })
const ALL = DATA.map((m) => ({ ...m, photo: m.photo && FILES[`./archive-2026.local/${m.photo}`], photoAlt: `Photo envoyée par ${m.prenom}` }))
const MESSAGES = ALL.filter((m) => m.message || m.photo).reverse()
const OTHERS = ALL.filter((m) => !m.message && !m.photo)
const NAMES = [...new Set(OTHERS.map((m) => m.prenom))].filter((n) => n !== 'Anonyme').sort((a, b) => a.localeCompare(b, 'fr'))
const day = (d) => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })

/** Page archive : le parcours de 2026, terminé et figé. */
export default function Edition2026({ races, onSelect, onPhoto }) {
  return (
    <main id="contenu" tabIndex={-1} className="archive">
      <div className="wrap">
        <p><a href="#">← Retour à l'édition 2027</a></p>
        <h1>Mai en Gris 2026</h1>
        <p className="lead">
          En mai 2026, vous avez refait ensemble la distance des 48 courses de Dom, et de celle dont il rêvait.
          Cette page garde la trace de cette édition. Merci à chacun.
        </p>
        <ul className="figures" role="list">
          <li><strong>{BILAN_2026.dons.toLocaleString('fr-FR')} €</strong> versés à la recherche</li>
          <li><strong>{BILAN_2026.km.toLocaleString('fr-FR')} km</strong> parcourus, pour un but de {FINAL_PEAK_KM.toLocaleString('fr-FR')} km</li>
          <li><strong>{BILAN_2026.participations}</strong> participations</li>
        </ul>
      </div>
      <div className="archive__path">
        <MountainSVG
          races={races}
          currentKm={BILAN_2026.km}
          finalPeakKm={FINAL_PEAK_KM}
          getMilestoneState={() => 'completed'}
          onMilestoneClick={onSelect}
          nextRace={null}
        />
      </div>
      <div className="wrap">
        <h2>Vos messages de 2026</h2>
        {ALL.length === 0 ? <p className="todo">Les messages de 2026 ne sont pas sur cet ordinateur.</p> : (
          <>
            <ul className="wall" role="list">
              {MESSAGES.map((m) => (
                <li key={m.id}>
                  {m.photo && (
                    <button type="button" className="photo-btn" onClick={() => onPhoto(m)}>
                      <span className="sr-only">Agrandir : </span>
                      <img src={m.photo} alt={m.photoAlt} loading="lazy" />
                    </button>
                  )}
                  {m.message && <p>{m.message}</p>}
                  <p className="wall__who"><strong>{m.prenom}</strong> · {m.km.toLocaleString('fr-FR')} km · {day(m.date)}</p>
                </li>
              ))}
            </ul>
            <h2>Ils ont aussi couru et marché pour Dom</h2>
            <p>{NAMES.join(', ')}, et toutes les personnes qui n'ont pas laissé leur prénom.</p>
          </>
        )}
      </div>
    </main>
  )
}
