import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import MilestoneModal from '../components/RaceMountainPath/MilestoneModal'
import SiteHeader from '../components/layout/SiteHeader'
import Markdown from '../components/Markdown'
import { photoAlt } from '../data/photoAlts'
import { RACES } from '../data/races'
import '../styles/StatsHeader.css'
import NightSky from './NightSky'
import { LIGHTING } from './sky'
import GiftSheet from './GiftSheet'
import StarDialog from './StarDialog'
import SignalForm, { SignalStar } from './SignalForm'
import Edition2026 from './Edition2026'
import { BILAN_2026, DEDICACES, EXEMPLES, GOAL, ROUTES, SIGNALS_PER_STAR } from './config'

const nf = (n) => Math.round(n).toLocaleString('fr-FR')

export default function App2027() {
  const [phase, setPhase] = useState('pendant') // 'avant' | 'pendant' | 'apres'
  const [demo, setDemo] = useState(87)
  const [demoGifts, setDemoGifts] = useState(18)
  const [star, setStar] = useState(null)
  const [added, setAdded] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [race, setRace] = useState(null)
  const [page, setPage] = useState(window.location.hash)

  useEffect(() => {
    const onHash = () => {
      setPage(window.location.hash)
      if (['', '#2026'].includes(window.location.hash)) window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const signals = phase === 'avant' ? 0 : phase === 'apres' ? GOAL : demo + added.filter((a) => a.type && !a.dedie).length
  const litCount = Math.min(RACES.length, Math.floor(signals / SIGNALS_PER_STAR))
  // Les Signaux dédiés comptent à part : ils ajoutent des étoiles à celles de Dom
  const gifts = useMemo(() => {
    const n = phase === 'avant' ? 0 : phase === 'apres' ? 60 : demoGifts
    return [...DEDICACES.slice(0, n), ...(phase === 'avant' ? [] : added.filter((a) => a.dedie))]
  }, [phase, demoGifts, added])
  const climbs = signals + gifts.length

  function openStar(s) {
    if (s.race && s.lit) setRace(s.race)
    else setStar(s)
  }

  const last = litCount ? LIGHTING[litCount - 1] : null
  const next = LIGHTING[litCount]
  const missing = SIGNALS_PER_STAR - (signals % SIGNALS_PER_STAR)
  const archive = page === '#2026'

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#contenu" onClick={(e) => { e.preventDefault(); document.getElementById('contenu').focus() }}>Aller au contenu</a>
      <SiteHeader />

      {archive ? <Edition2026 races={RACES} onSelect={setRace} /> : (
        <main id="contenu" tabIndex={-1}>
          <Hero />
          <Stats phase={phase} signals={signals} onAdd={() => setShowForm(true)} />

          <section id="defi" className="challenge">
            <div className="challenge__text">
              <h2>{phase === 'apres' ? 'Le ciel de ses courses est rallumé' : 'Le défi : rallumer le ciel de ses courses'}</h2>
              {phase === 'avant' && <p>En mai, montez sur un point haut et allumez un Signal pour Dom. Rendez-vous le 1<sup>er</sup> mai 2027.</p>}
              {phase === 'pendant' && <p>Montez sur un point haut et allumez un Signal. Tous les {SIGNALS_PER_STAR} Signaux, une course de Dom se rallume. Vous pouvez aussi ajouter l'étoile d'un proche.</p>}
              {phase === 'apres' && <p>{GOAL} Signaux allumés, 49 étoiles. La Diagonale des Fous, nous l'avons terminée ensemble, pour lui. Merci.</p>}
            </div>
            <NightSky litCount={litCount} signals={signals} dedications={gifts} onSelect={openStar} />
            <p className="challenge__sky">Les vrais monts du Lyonnais, vus de Taluyers. Les étoiles de Dom ont la place de vraies étoiles, dans la nuit du 23 mai, jour de son anniversaire.</p>
            {phase !== 'avant' && (
              <dl className="tally">
                <div><dt>Étoiles de Dom rallumées</dt><dd>{litCount} sur {RACES.length}</dd></div>
                <div><dt>Étoiles dédiées</dt><dd>{gifts.length}</dd></div>
                <div><dt>Kilomètres parcourus</dt><dd>{nf(climbs * 11.4 + added.reduce((t, a) => t + a.km, 0))} km</dd></div>
                <div><dt>Dénivelé gravi</dt><dd>{nf(climbs * 390 + added.reduce((t, a) => t + (a.denivele ?? 0), 0))} m</dd></div>
              </dl>
            )}
          </section>

          {last && <LastStar race={last} next={next} missing={missing} onOpen={() => setRace(last)} />}

          <section id="participer" className="block">
            <div className="wrap">
              <h2>Trois façons d'allumer un Signal</h2>
              <div className="ways">
                <article>
                  <SignalStar type="or" big />
                  <h3>À Saint-André</h3>
                  <p>Montez au Signal de Saint-André, où Dom s'entraînait. Dans la boîte, vous trouverez un pin et un code.</p>
                  <p className="ways__gain">Une étoile dorée à côté de votre prénom</p>
                </article>
                <article>
                  <SignalStar type="bleu" big />
                  <h3>Là où vous êtes</h3>
                  <p>Choisissez votre propre Signal : une colline, un col, un phare ou une tour. Donnez-lui son nom sur le site.</p>
                  <p className="ways__gain">Une étoile bleue à côté de votre prénom</p>
                </article>
                <article>
                  <SignalStar type="dedie" big />
                  <h3>Pour quelqu'un</h3>
                  <p>Un proche ne peut pas monter ? Montez pour lui. Une nouvelle étoile naît à son nom, et vous choisissez sa place dans le ciel.</p>
                  <p className="ways__gain">Une étoile rose, en plus de celles de Dom</p>
                </article>
              </div>
              <p>Pas de sommet cette fois ? Vos kilomètres comptent aussi dans le chemin commun.</p>
            </div>
          </section>

          <Routes />

          <section className="block">
            <div className="wrap">
              <h2>Comprendre la maladie</h2>
              <p className="todo">À compléter avec l'association : ce qu'est le glioblastome, où en est la recherche, et à quoi servent les dons.</p>
            </div>
          </section>

          {phase !== 'avant' && (
            <section className="block">
              <div className="wrap">
                <h2>Derniers Signaux</h2>
                <ul className="feed" role="list">
                  {[...added].reverse().concat(EXEMPLES).slice(0, 6).map((m) => (
                    <li key={m.id}>
                      <SignalStar type={m.dedie ? 'dedie' : m.type} />
                      <div>
                        <p><strong>{m.prenom}</strong>{m.type && <span className="sr-only">, étoile {m.type === 'or' ? 'dorée' : 'bleue'}</span>}{m.lieu && <> · {m.lieu}</>}{m.km > 0 && <> · {m.km.toLocaleString('fr-FR')} km</>}</p>
                        {m.dedie && <p className="feed__for">Pour {m.dedie}</p>}
                        {m.message && <p>{m.message}</p>}
                        {m.photo && <img className="feed__photo" src={m.photo} alt={m.photoAlt || `Photo envoyée par ${m.prenom}`} />}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          <section id="partenaires" className="block block--white">
            <div className="wrap">
              <h2>Ils nous aident</h2>
              <p>Des communes, des commerces et des clubs rendent ce projet possible.</p>
              <ul className="partners" role="list">
                <li>Mairies</li><li>Commerces</li><li>Clubs</li><li>Entreprises</li>
              </ul>
              <p className="todo">Emplacements vides : aucun partenaire n'est encore engagé.</p>
              <p>Vous voulez nous aider ? <a href="mailto:marine@surlestracesdedom.fr">Écrivez à Marine</a>.</p>
            </div>
          </section>

          <section className="block">
            <div className="wrap">
              <h2>L'édition 2026</h2>
              <p>L'an dernier, vous avez réuni <strong>{nf(BILAN_2026.dons)} €</strong> pour la recherche et parcouru <strong>{nf(BILAN_2026.km)} km</strong>. <a href="#2026">Revoir le parcours et les messages</a></p>
            </div>
          </section>
        </main>
      )}

      <footer className="site-footer">
        <p className="site-footer__main">Mai en Gris 2027. Les dons sont directement collectés par l'association Des Étoiles Dans La Mer - Vaincre Le Glioblastome</p>
        <p className="site-footer__note">Site non-officiel, créé avec ♥ en hommage. <a href="#2026">Édition 2026</a> · <a href="/mentions-legales.html">Mentions légales et données personnelles</a></p>
      </footer>

      <aside className="demo" aria-label="Réglages de l'aperçu">
        <strong>Aperçu</strong>
        <label>Moment{' '}
          <select value={phase} onChange={(e) => setPhase(e.target.value)}>
            <option value="avant">Avant mai</option>
            <option value="pendant">En mai</option>
            <option value="apres">Ciel rallumé</option>
          </select>
        </label>
        {phase === 'pendant' && (
          <label>Signaux{' '}
            <input type="range" min="0" max={GOAL} value={demo} onChange={(e) => setDemo(Number(e.target.value))} /> {demo}
          </label>
        )}
        {phase === 'pendant' && (
          <label>Étoiles dédiées{' '}
            <input type="range" min="0" max={DEDICACES.length} value={demoGifts} onChange={(e) => setDemoGifts(Number(e.target.value))} /> {demoGifts}
          </label>
        )}
        <span>Chiffres inventés</span>
      </aside>

      {showForm && <SignalForm litCount={litCount} dedications={gifts} onClose={() => setShowForm(false)} onAdd={(a) => setAdded((l) => [...l, a])} />}
      {star?.photo && <GiftSheet star={star} gifts={gifts} onNavigate={setStar} onClose={() => setStar(null)} />}
      {star && !star.photo && <StarDialog star={star} signals={signals} onClose={() => setStar(null)} />}
      <AnimatePresence>
        {race && <MilestoneModal key="race-modal" race={race} races={archive ? RACES : LIGHTING.slice(0, litCount)} onNavigate={setRace} onClose={() => setRace(null)} />}
      </AnimatePresence>
    </MotionConfig>
  )
}

const noDonationYet = () => window.alert("Aperçu : le lien vers la collecte 2027 n'existe pas encore.")

/** Même présentation qu'en 2026, avec la cause en premier et en plus grand. */
function Hero() {
  return (
    <section className="hero-wrapper">
      <div className="hero-split">
        <div className="hero-split__content">
          <div className="hero-assoc cause">
            <p className="hero-assoc__tag">Mai en Gris · Mai 2027</p>
            <h1 className="cause__title">Financer la recherche contre le glioblastome</h1>
            <p className="hero-assoc__org">Avec l'association Des Étoiles Dans La Mer</p>
            <p className="hero-assoc__desc">
              Ce cancer du cerveau ne se vaincra que par la science. Votre don finance directement les chercheurs
              qui travaillent chaque jour pour offrir un futur aux malades et à leurs familles.{' '}
              <strong>C'est là que se gagne le vrai combat.</strong>
            </p>
            <button type="button" className="cause__donate" onClick={noDonationYet}>Faire un don →</button>
            <div className="hero-assoc__tax">
              <p className="hero-assoc__tax-label">Après déduction fiscale (66 %)</p>
              <ul className="hero-assoc__tax-list cause__tax" role="list">
                <li><span>150 €</span> vous revient à <strong>51 €</strong></li>
                <li><span>100 €</span> vous revient à <strong>34 €</strong></li>
                <li><span>50 €</span> vous revient à <strong>17 €</strong></li>
              </ul>
            </div>
          </div>
        </div>
        <div className="hero-split__aside">
          <div className="hero-dom">
            <h2 className="hero__title">Sur les traces de Dom</h2>
            <p className="hero__subtitle">En souvenir de Dominique Chaput</p>
            <p className="hero__intro">
              Dominique aimait se dépasser. Il a pris le départ de 48 courses, des Alpes à la Martinique,
              de la Sainté Lyon à l'UTMB. Il rêvait de la Diagonale des Fous. Un glioblastome l'a emporté
              avant qu'il puisse la courir.
            </p>
            <p className="hero__contribute">
              Vous avez des photos ou des anecdotes à partager ?{' '}
              <a href="mailto:marine@surlestracesdedom.fr">Contactez la famille Chaput</a>, on les ajoutera avec plaisir.
            </p>
          </div>
          <div className="hero__portrait-frame">
            <img src="/dom_chaput.jpeg" alt={photoAlt('/dom_chaput.jpeg', 'Dominique Chaput')} className="hero__portrait" />
          </div>
        </div>
      </div>
    </section>
  )
}

function Stats({ phase, signals, onAdd }) {
  const dons = phase === 'avant' ? BILAN_2026.dons : signals * 27
  return (
    <>
      <div className="stats-header-wave" aria-hidden="true">
        <svg viewBox="0 0 1440 40" preserveAspectRatio="none">
          <path d="M0,0 C300,38 480,2 720,22 C960,40 1140,2 1440,0 L1440,40 L0,40 Z" fill="#1D2B52" />
          <path d="M0,0 C300,38 480,2 720,22 C960,40 1140,2 1440,0" fill="none" stroke="white" strokeWidth="1.2" opacity="0.4" />
        </svg>
      </div>
      <div className="stats-header stats-header--stuck">
        <div className="stats-block stats-block--left">
          {phase === 'pendant' ? (
            <>
              <button type="button" className="stats-action__btn stats-action__btn--donate" onClick={noDonationYet}>Faire un don →</button>
              <button type="button" className="stats-action__btn stats-action__btn--km" onClick={onAdd}>Allumer mon Signal →</button>
            </>
          ) : <a className="stats-action__btn stats-action__btn--donate" href="#2026">Revoir 2026 →</a>}
        </div>
        <div className="stats-block stats-block--center">
          <span className="stats-km__label">{phase === 'avant' ? 'Versés en 2026' : 'Versés à la recherche'}</span>
          <span className="stats-km__value">{nf(dons)} €</span>
        </div>
        <div className="stats-block stats-block--right">
          <span className="stats-km__label">{phase === 'avant' ? 'Prochain défi' : 'Signaux allumés'}</span>
          <span className="stats-km__value">{phase === 'avant' ? '1er mai 2027' : `${signals} / ${GOAL}`}</span>
          {phase !== 'avant' && <div className="stats-km__bar"><div className="stats-km__bar-fill" style={{ width: `${Math.min(100, (signals / GOAL) * 100)}%` }} /></div>}
        </div>
      </div>
    </>
  )
}

function LastStar({ race, next, missing, onOpen }) {
  const photo = race.photos[0]
  return (
    <section className="block block--white">
      <div className={`wrap last${photo ? '' : ' last--text'}`}>
        {photo && <img src={photo} alt={photoAlt(photo, `Photo de la course ${race.name}`)} />}
        <div>
          <p className="last__tag">Dernière étoile rallumée</p>
          <h2>{race.name}</h2>
          <p className="last__meta">{race.isDream && 'Le rêve de Dom · '}{race.distance_km} km</p>
          {race.anecdote && <div className="last__story"><Markdown text={race.anecdote.split('\n\n')[0]} /></div>}
          <button type="button" className="btn btn--navy" onClick={onOpen}>Voir cette course</button>
          {next && <p className="last__next">Encore <strong>{missing} {missing > 1 ? 'Signaux' : 'Signal'}</strong> pour rallumer {next.isDream ? 'la dernière étoile, ' : ''}{next.name}.</p>}
        </div>
      </div>
    </section>
  )
}

function Routes() {
  const [tracks, setTracks] = useState({})
  useEffect(() => {
    fetch('/training-data.json').then((r) => r.json()).then((d) => {
      const all = Object.values(d).flat()
      setTracks(Object.fromEntries(ROUTES.map((r) => [r.date, all.find((t) => t.date === r.date)?.polyline ?? []])))
    }).catch(() => {})
  }, [])
  return (
    <section className="block block--white">
      <div className="wrap">
        <h2>Monter sur ses traces</h2>
        <p>Trois sorties que Dom a vraiment faites en passant par le Signal de Saint-André.</p>
        <div className="routes">
          {ROUTES.map((r) => (
            <article key={r.date}>
              <Trace points={tracks[r.date]} />
              <p className="routes__level">{r.niveau}</p>
              <h3>Au départ de {r.depart}</h3>
              <p className="routes__km">{r.km} km</p>
              <p>{r.note ? <>« {r.note} »<br /></> : null}<span className="routes__date">Sortie de Dom, {r.jour}</span></p>
            </article>
          ))}
        </div>
        <p className="todo">À refaire à pied avant de publier : les chemins ont pu changer.</p>
      </div>
    </section>
  )
}

function Trace({ points }) {
  if (!points?.length) return <div className="trace" />
  const k = Math.cos((45.64 * Math.PI) / 180)
  const P = points.map(([a, b]) => [b * k, -a])
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1])
  const [x0, y0] = [Math.min(...xs), Math.min(...ys)]
  const w = Math.max(...xs) - x0, h = Math.max(...ys) - y0
  const s = Math.min(230 / w, 120 / h)
  const at = ([x, y]) => [(x - x0) * s + (260 - w * s) / 2, (y - y0) * s + (150 - h * s) / 2]
  const [sx, sy] = at([4.5932366 * k, -45.6382459])
  return (
    <svg className="trace" viewBox="0 0 260 150" aria-hidden="true">
      <path d={P.map((p, i) => `${i ? 'L' : 'M'}${at(p).map((n) => n.toFixed(1)).join(',')}`).join(' ')} />
      <circle cx={sx} cy={sy} r="5" />
    </svg>
  )
}
