import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ACCES, ROUTES } from './config'

const ClimbMap = lazy(() => import('./ClimbMap'))
const DRIVE = `https://www.google.com/maps/dir/?api=1&destination=${ACCES.parking.join(',')}`

/** Comment monter au Signal : y aller, monter, allumer. */
export default function Climb({ onLight }) {
  const [tracks, setTracks] = useState({})
  const [date, setDate] = useState(null) // null : le chemin court, depuis le parking
  useEffect(() => {
    fetch('/training-data.json').then((r) => r.json()).then((d) => {
      const all = Object.values(d).flat()
      setTracks(Object.fromEntries(ROUTES.map((r) => [r.date, all.find((t) => t.date === r.date)?.polyline])))
    }).catch(() => {})
  }, [])
  // Sur téléphone, la carte est plus haut que les choix : on la ramène à l'écran
  const box = useRef(null)
  const choose = (d) => { setDate(d); box.current.scrollIntoView({ block: 'nearest' }) }
  const line = tracks[date] ?? ACCES.chemin

  return (
    <div className="climb">
      <p className="climb__lead">Environ <strong>20 minutes à pied</strong> depuis le parking : 800 m de chemin, 70 m de montée.</p>
      <ol className="climb__steps">
        <li>
          <h3>Se garer</h3>
          <p>Parking du Signal, sur la D 113, entre Saint-André-la-Côte et Saint-Martin-en-Haut.</p>
          <a className="btn btn--navy" href={DRIVE} target="_blank" rel="noopener noreferrer">Itinéraire en voiture<span className="sr-only"> (Google Maps, nouvelle fenêtre)</span></a>
        </li>
        <li>
          <h3>Monter</h3>
          <p>Suivez les marques blanches et rouges du GR 7, jusqu'à la table d'orientation.</p>
        </li>
        <li>
          <h3>Allumer</h3>
          <p>Prenez un pin dans la boîte, un par personne. Puis allumez votre Signal, sur place ou en rentrant.</p>
          {onLight && <button type="button" className="btn btn--gold" onClick={onLight}>Allumer mon Signal</button>}
        </li>
      </ol>
      <div className="climb__box" ref={box}>
        <Suspense fallback={null}><ClimbMap line={line} short={line === ACCES.chemin} /></Suspense>
      </div>
      <p><strong>Sur place :</strong> toilettes sèches et deux tables de pique-nique. <strong>À prévoir :</strong> de l'eau et de bonnes chaussures. Chiens en laisse.</p>
      <p><strong>Accès :</strong> le chemin ne passe pas en poussette ni en fauteuil roulant. Vous pouvez aussi allumer une lumière de chez vous, avec un mot.</p>
      <h3>Plus long, sur les traces de Dom</h3>
      <p>Trois de ses sorties, en boucle. Choisissez-en une pour la voir sur la carte.</p>
      <ul className="climb__routes" role="list">
        <li>
          <button type="button" aria-pressed={date === null} onClick={() => choose(null)}><strong>Le chemin court</strong><span>800 m, depuis le parking</span></button>
        </li>
        {ROUTES.map((r) => (
          <li key={r.date}>
            <button type="button" aria-pressed={date === r.date} onClick={() => choose(r.date)}>
              <strong>{r.km} km, depuis {r.depart}</strong>
              <span>{r.montee} de montée, {r.duree}</span>
              <span>Sa sortie du {r.jour}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="todo">Aperçu : chemins et place de la boîte à vérifier sur place avant de publier.</p>
    </div>
  )
}
