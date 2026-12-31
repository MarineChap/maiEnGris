import '../../styles/layout.css'
import { DONATION_URL } from '../../data/races'
import { euros, tr } from '../../lib/lang'

export default function HeroSection() {
  return (
    <section className="hero-wrapper">

      <div className="hero-split">

        {/* ── Right: navy — Dominique, the project ── */}
        <div className="hero-split__aside">
          <div className="hero-dom">
            <h1 className="hero__title">{tr('Sur les traces de Dom', "On Dom's trails")}</h1>
            <p className="hero__subtitle">{tr('En souvenir de Dominique Chaput', 'In memory of Dominique Chaput')}</p>
            <p className="hero__intro">
              {tr(
                "Dominique aimait se dépasser — des Alpes à la Martinique, de la Sainté Lyon à l'UTMB. Le défi : cumuler collectivement autant de kilomètres que les 49 plus grandes courses de sa vie. Que vous marchiez 2 km ou couriez un marathon, chaque pas s'ajoute au compteur commun.",
                'Dominique loved to push his limits — from the Alps to Martinique, from the Sainté Lyon to the UTMB. The challenge: together, cover as many kilometres as the 49 greatest races of his life. Whether you walk 2 km or run a marathon, every step adds to the shared total.',
              )}
            </p>
            <p className="hero__hint">
              {tr("Choisissez une étoile du chemin pour découvrir l'histoire de la course.", 'Choose a star along the path to discover the story of that race.')}
            </p>
            <p className="hero__contribute">
              {tr('Vous avez des photos ou des anecdotes à partager ?', 'Do you have photos or stories to share?')}{' '}
              <a href="mailto:marine@surlestracesdedom.fr">{tr('Contactez la famille Chaput', 'Contact the Chaput family')}</a>
              {tr(', on les ajoutera avec plaisir.', ", we'll gladly add them.")}
            </p>
          </div>

          <div className="hero__portrait-frame">
            <img
              src="/dom_chaput.jpeg"
              alt={tr('Dominique Chaput, coureur de trail de Taluyers', 'Dominique Chaput, trail runner from Taluyers')}
              className="hero__portrait"
              fetchPriority="high"
              onError={(e) => { e.target.style.display = 'none' }}
            />
          </div>
        </div>

        {/* ── Left: white — Mai en Gris, association ── */}
        <div className="hero-split__content">
          <div className="hero-assoc">
            <p className="hero-assoc__tag">{tr('6ème édition · Mai 2026', '6th edition · May 2026')}</p>
            <h2 className="hero-assoc__title">Mai en Gris</h2>
            {tr(null, <p className="hero-assoc__gloss">“Grey May”: brain cancer awareness month</p>)}
            <div className="hero-assoc__org-block">
              <p className="hero-assoc__org">Des Étoiles Dans La Mer</p>
            </div>
            <p className="hero-assoc__subtitle">{tr('Financer la recherche', 'Funding research')}</p>

            <p className="hero-assoc__desc">
              {tr(
                <>Le glioblastome ne se vaincra que par la science. Votre don finance directement les chercheurs qui travaillent chaque jour pour offrir un futur aux malades et à leurs familles. <strong>C'est là que se gagne le vrai combat.</strong></>,
                <>Glioblastoma, an aggressive brain cancer, will only be beaten by science. Your donation directly funds the researchers who work every day to give patients and their families a future. <strong>That is where the real fight is won.</strong></>,
              )}
            </p>

            <div className="hero-assoc__tax">
              <p className="hero-assoc__tax-label">{tr('Après déduction fiscale (66 %)', 'If you pay tax in France (66% tax relief)')}</p>
              <ul className="hero-assoc__tax-list">
                <li><span>{euros(150)}</span> {tr('vous revient à', 'costs you')} <strong>{euros(51)}</strong></li>
                <li><span>{euros(100)}</span> {tr('vous revient à', 'costs you')} <strong>{euros(34)}</strong></li>
                <li><span>{euros(50)}</span> {tr('vous revient à', 'costs you')} <strong>{euros(17)}</strong></li>
              </ul>
            </div>

            <a
              href={DONATION_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-assoc__donate-mobile"
            >
              {tr('Faire un don →', 'Donate →')}
            </a>
          </div>
        </div>

      </div>

    </section>
  )
}
