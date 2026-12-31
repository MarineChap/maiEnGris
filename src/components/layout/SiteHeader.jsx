import '../../styles/layout.css'
import { ASSOCIATION_URL } from '../../data/races'
import { tr } from '../../lib/lang'

/** otherUrl : la même page dans l'autre langue. */
export default function SiteHeader({ otherUrl = tr('/en/', '/') }) {
  return (
    <header className="site-header">
      <div className="site-header__brand">
        <span className="site-header__name">Mai en Gris</span>
        <span className="site-header__tagline">
          {tr('En souvenir de', 'In memory of')}<br className="site-header__tagline-br" /> Dominique Chaput
        </span>
      </div>
      <div className="site-header__right">
        <span className="site-header__blurb">{tr('Défi sportif au profit de', 'Sports challenge in aid of')}</span>
        <a
          className="site-header__link"
          href={ASSOCIATION_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          Des Étoiles Dans La Mer →
        </a>
      </div>
      <a className="site-header__lang" href={otherUrl} lang={tr('en', 'fr')} hrefLang={tr('en', 'fr')}>
        {tr('EN', 'FR')}<span className="sr-only">{tr(' : English version', ' : version française')}</span>
      </a>
    </header>
  )
}
