import Markdown from '../Markdown'
import { formatDate } from '../../lib/format'
import '../../styles/RaceList.css'

/** Toutes les courses en texte : accessible au clavier, et lisible par les moteurs de recherche. */
export default function RaceList({ races, onSelect }) {
  const years = []
  for (const race of races) {
    const year = race.date.slice(0, 4)
    if (years.at(-1)?.year !== year) years.push({ year, races: [] })
    years.at(-1).races.push(race)
  }

  return (
    <section className="race-list" aria-labelledby="race-list-title">
      <details className="race-list__all">
      <summary><h2 id="race-list-title" className="race-list__title">Toutes ses courses en liste</h2></summary>
      <p className="race-list__intro">
        Ouvrez une course pour lire son histoire, puis sa fiche pour voir les photos, la carte et les entraînements.
      </p>
      <div className="race-list__years">
        {years.map(({ year, races: list }) => (
          <section key={year} className="race-list__year" aria-labelledby={`courses-${year}`}>
            <h3 id={`courses-${year}`}>{year}</h3>
            <ul role="list">
              {list.map((race) => (
                <li key={race.id}>
                  <details>
                    <summary>
                      <span className="race-list__name">{race.name}</span>{' '}
                      <span className="race-list__km">{race.distance_km} km</span>
                    </summary>
                    <div className="race-list__body">
                      <p className="race-list__meta">
                        {race.isDream ? 'Le rêve de Dom' : formatDate(race.date)}
                        {race.denivele_m != null && `, ${race.denivele_m.toLocaleString('fr-FR')} m de dénivelé`}
                      </p>
                      {race.anecdote && <Markdown text={race.anecdote} />}
                      <button type="button" className="race-list__open" onClick={() => onSelect(race)}>
                        Voir la fiche<span className="sr-only"> : {race.name} {year}</span>
                      </button>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      </details>
    </section>
  )
}
