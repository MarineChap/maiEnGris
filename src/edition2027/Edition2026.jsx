import MountainSVG from '../components/RaceMountainPath/MountainSVG'
import '../styles/RaceMountainPath.css'
import { FINAL_PEAK_KM } from '../data/races'
import { BILAN_2026 } from './config'

/** Page archive : le parcours de 2026, terminé et figé. */
export default function Edition2026({ races, onSelect }) {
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
        <p className="todo">Ici viendront les 187 participations, avec leurs messages et leurs photos. L'aperçu ne lit pas la vraie base.</p>
      </div>
    </main>
  )
}
