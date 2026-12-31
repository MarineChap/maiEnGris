import Markdown from '../Markdown'
import { formatDate } from '../../lib/format'
import '../../styles/RaceList.css'
import { LOCALE, tr } from '../../lib/lang'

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
      <summary><h2 id="race-list-title" className="race-list__title">{tr('Toutes ses courses en liste', 'All his races as a list')}</h2></summary>
      <p className="race-list__intro">
        {tr('Ouvrez une course pour lire son histoire, puis sa fiche pour voir les photos, la carte et les entraînements.', 'Open a race to read its story, then its page to see the photos, the map and the training runs.')}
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
                        {race.isDream ? tr('Le rêve de Dom', "Dom's dream") : formatDate(race.date)}
                        {race.denivele_m != null && `, ${race.denivele_m.toLocaleString(LOCALE)} m ${tr('de dénivelé', 'of ascent')}`}
                      </p>
                      {race.anecdote && <Markdown text={race.anecdote} />}
                      <button type="button" className="race-list__open" onClick={() => onSelect(race)}>
                        {tr('Voir la fiche', 'See details')}<span className="sr-only">{tr(' : ', ': ')}{race.name} {year}</span>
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
