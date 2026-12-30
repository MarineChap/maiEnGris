import { useEffect, useMemo, useState, useRef } from 'react'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import MilestoneModal from '../components/RaceMountainPath/MilestoneModal'
import Dialog from '../components/Dialog'
import SiteHeader from '../components/layout/SiteHeader'
import { photoAlt } from '../data/photoAlts'
import { ASSOCIATION_URL, RACES } from '../data/races'
import NightSky from './NightSky'
import { LIGHTING } from './sky'
import GiftSheet from './GiftSheet'
import StarDialog from './StarDialog'
import SignalForm, { SignalStar } from './SignalForm'
import Edition2026 from './Edition2026'
import { BILAN_2026, DEDICACES, EXEMPLES, GOAL, ROUTES, SIGNALS_PER_STAR, SIGNAUX, litBy, OBJECTIF_DONS, PROJETS_2026_URL, SOUTIENS } from './config'

const nf = (n) => Math.round(n).toLocaleString('fr-FR')

// Le 23 mai 2027, heure de Paris : les planètes et le message pour Dom apparaissent
const isBirthday = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' }) === '2027-05-23'

export default function App2027() {
  const [phase, setPhase] = useState('pendant') // 'avant' | 'pendant' | 'apres'
  const [demo, setDemo] = useState(87)
  const [demoGifts, setDemoGifts] = useState(18)
  const [birthday, setBirthday] = useState(isBirthday)
  const [star, setStar] = useState(null)
  const [photo, setPhoto] = useState(null) // photo agrandie, et la fenêtre où revenir
  const [panel, setPanel] = useState(null) // 'monter' | 'messages'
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

  const demoSignals = phase === 'avant' ? 0 : phase === 'apres' ? GOAL : demo
  const signals = phase !== 'pendant' ? demoSignals : demo + added.length
  const litCount = Math.min(RACES.length, Math.floor(signals / SIGNALS_PER_STAR))
  // Un Signal dédié fait les deux : il aide à rallumer une course et ajoute une étoile rose
  const gifts = useMemo(() => {
    const n = phase === 'avant' ? 0 : phase === 'apres' ? 60 : demoGifts
    return [...DEDICACES.slice(0, n), ...(phase === 'avant' ? [] : added.filter((a) => a.dedie))]
  }, [phase, demoGifts, added])
  // Les cinq Signaux qui ont rallumé cette course
  const noteFor = (r) => {
    const k = LIGHTING.findIndex((x) => x.id === r.id) * SIGNALS_PER_STAR
    const all = phase === 'pendant' ? [...SIGNAUX.slice(0, demo), ...added] : SIGNAUX
    return litBy(all.slice(k, k + SIGNALS_PER_STAR))
  }

  function openStar(s) {
    if (s.race && s.lit) setRace(s.race)
    else setStar(s)
  }

  const raised = demoSignals * 27 // inventé pour l'aperçu, ne dépend pas des Signaux ajoutés
  const shared = [...added].reverse().concat(EXEMPLES).filter((m) => m.message || m.photo)
  const archive = page === '#2026'

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#contenu" onClick={(e) => { e.preventDefault(); document.getElementById('contenu').focus() }}>Aller au contenu</a>
      <SiteHeader />

      {archive ? <Edition2026 races={RACES} onSelect={setRace} onPhoto={(m) => setPhoto({ m, back: null })} /> : (
        <main id="contenu" tabIndex={-1}>
          <Hero raised={phase === 'avant' ? null : raised} done={phase === 'apres'} />

          <section id="defi" className="challenge" aria-labelledby="defi-title">
            <NightSky litCount={litCount} signals={signals} dedications={gifts} birthday={birthday} onSelect={openStar} onSummit={() => setPanel('monter')} />
            <div className="side">
              <div className="side__title">
                <h2 id="defi-title">{phase === 'apres' ? 'Son ciel est rallumé. Merci.' : 'Rallumons le ciel de ses courses'}</h2>
                {phase === 'avant' && <p>Rendez-vous le 1<sup>er</sup> mai 2027.</p>}
                {phase === 'pendant' && <p>{SIGNALS_PER_STAR} Signaux rallument une course.</p>}
                {phase === 'apres' && <p>Nous avons terminé la Diagonale des Fous ensemble, pour lui.</p>}
              </div>

              {phase !== 'avant' && (
                <div className="side__signals">
                  <p><strong>{signals}</strong> Signaux sur {GOAL}</p>
                  <Gauge value={signals / GOAL} />
                  {phase === 'pendant' && <button type="button" className="btn btn--gold" onClick={() => setShowForm(true)}>Allumer mon Signal</button>}
                </div>
              )}

              <div className="side__money">
                {phase === 'avant'
                  ? <p><strong>{nf(OBJECTIF_DONS)} €</strong> à réunir en mai</p>
                  : <><p><strong>{nf(raised)} €</strong> sur {nf(OBJECTIF_DONS)}</p><Gauge value={raised / OBJECTIF_DONS} /></>}
                {phase === 'pendant' && <button type="button" className="btn btn--navy" onClick={noDonationYet}>Faire un don</button>}
              </div>

              {phase !== 'avant' && (
                <ul className="tally" role="list">
                  <li><strong>{litCount}</strong> courses rallumées sur {RACES.length}</li>
                  <li><strong>{gifts.length}</strong> étoiles dédiées</li>
                  <li><strong>{nf(demoSignals * 11.4 + added.reduce((t, a) => t + a.km, 0))}</strong> km parcourus</li>
                </ul>
              )}
              <div className="side__links">
                <button type="button" className="plain" onClick={() => setPanel('monter')}>Monter au Signal</button>
              </div>
              {phase !== 'avant' && (
                <div className="side__messages">
                  <div className="side__head">
                    <h3>Derniers messages</h3>
                    <button type="button" className="plain" onClick={() => setPanel('messages')}>Tout lire<span className="sr-only"> : messages</span></button>
                  </div>
                  <Latest messages={shared.slice(0, 8)} onPhoto={(m) => setPhoto({ m, back: null })} />
                </div>
              )}
            </div>
          </section>
        </main>
      )}

      <footer className="site-footer">
        <p className="site-footer__main">Les dons vont directement à l'association Des Étoiles Dans La Mer - Vaincre Le Glioblastome.</p>
        <p className="site-footer__note">
          <a href="#2026">Édition 2026</a> · <a href="mailto:marine@surlestracesdedom.fr">Devenir partenaire</a> · <a href="mailto:marine@surlestracesdedom.fr">Nous écrire</a> · <a href="/mentions-legales.html">Mentions légales</a>
        </p>
      </footer>

      <aside aria-label="Réglages de l'aperçu"><details className="demo">
        <summary>Réglages de l'aperçu</summary>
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
        <label><input type="checkbox" checked={birthday} onChange={(e) => setBirthday(e.target.checked)} /> C'est le 23 mai</label>
        <span>Chiffres inventés</span>
      </details></aside>

      {panel === 'monter' && (
        <Panel title="Monter au Signal" onClose={() => setPanel(null)}><Routes /></Panel>
      )}
      {panel === 'messages' && (
        <Panel title="Vos messages" onClose={() => setPanel(null)}>
          <ul className="feed" role="list">
            {shared.map((m) => (
              <li key={m.id}>
                <SignalStar type={m.dedie ? 'dedie' : 'or'} />
                <div>
                  <p><strong>{m.prenom}</strong>{m.dedie && `, pour ${m.dedie}`}</p>
                  {m.message && <p>{m.message}</p>}
                  {m.photo && <PhotoButton m={m} onClick={() => { setPanel(null); setPhoto({ m, back: 'messages' }) }} />}
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      )}
      {photo && (
        <PhotoView m={photo.m} onClose={() => { setPhoto(null); setPanel(photo.back) }} />
      )}
      {showForm && <SignalForm signals={signals} onDonate={noDonationYet} litCount={litCount} dedications={gifts} onClose={() => setShowForm(false)} onAdd={(a) => setAdded((l) => [...l, a])} />}
      {star?.photo && <GiftSheet star={star} gifts={gifts} onNavigate={setStar} onClose={() => setStar(null)} />}
      {star && !star.photo && <StarDialog star={star} signals={signals} onClose={() => setStar(null)} />}
      <AnimatePresence>
        {race && <MilestoneModal key="race-modal" race={race} note={archive ? null : noteFor(race)} races={archive ? RACES : LIGHTING.slice(0, litCount)} onNavigate={setRace} onClose={() => setRace(null)} />}
      </AnimatePresence>
    </MotionConfig>
  )
}

const noDonationYet = () => window.alert("Aperçu : le lien vers la collecte 2027 n'existe pas encore.")

function Gauge({ value }) {
  return <div className="gauge" aria-hidden="true"><span style={{ width: `${Math.min(100, value * 100)}%` }} /></div>
}

function toChallenge(e) {
  e.preventDefault()
  document.getElementById('defi').scrollIntoView()
}

function PhotoButton({ m, onClick }) {
  return (
    <button type="button" className="photo-btn" onClick={onClick}>
      <span className="sr-only">Agrandir la photo de {m.prenom} : </span>
      <img src={m.photo} alt={m.photoAlt || 'sans description'} />
    </button>
  )
}

/** Derniers messages. Ceux qui ne tiennent pas en entier sont cachés, aussi pour le clavier. */
function Latest({ messages, onPhoto }) {
  const list = useRef(null)
  useEffect(() => {
    const box = list.current
    const observer = new ResizeObserver(() => {
      const { right, bottom } = box.getBoundingClientRect()
      for (const li of box.children) {
        const r = li.getBoundingClientRect()
        li.style.visibility = r.left > right - 5 || r.bottom > bottom + 1 ? 'hidden' : ''
      }
    })
    observer.observe(box)
    for (const li of box.children) observer.observe(li)
    return () => observer.disconnect()
  }, [messages.length])
  return (
    <ul className="latest" role="list" ref={list}>
      {messages.map((m) => (
        <li key={m.id}>
          {m.photo && <PhotoButton m={m} onClick={() => onPhoto(m)} />}
          <div>
            <strong>{m.prenom}</strong>{m.dedie && `, pour ${m.dedie}`}
            <p>{m.message || m.lieu}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}

function PhotoView({ m, onClose }) {
  return (
    <Dialog labelledBy="photo-title" onClose={onClose}>
      <div className="addkm-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="addkm-modal photo-view">
          <button type="button" className="addkm-close" onClick={onClose} aria-label="Fermer">×</button>
          <img src={m.photo} alt={m.photoAlt || 'Photo sans description'} />
          <div className="photo-view__text">
            <h2 id="photo-title" tabIndex={-1} data-dialog-focus>{m.prenom}{m.dedie && `, pour ${m.dedie}`}</h2>
            {m.lieu && <p>{m.lieu}</p>}
            {m.message && <p>{m.message}</p>}
          </div>
        </div>
      </div>
    </Dialog>
  )
}

function Panel({ title, onClose, children }) {
  return (
    <Dialog labelledBy="panel-title" onClose={onClose}>
      <div className="addkm-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="addkm-modal panel">
          <button type="button" className="addkm-close" onClick={onClose} aria-label="Fermer">×</button>
          <h2 id="panel-title" tabIndex={-1} data-dialog-focus>{title}</h2>
          {children}
        </div>
      </div>
    </Dialog>
  )
}

/** Même présentation qu'en 2026, avec la cause en premier et en plus grand. */
const SLIDE_TIME = 12000 // le temps de lire un volet
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)')

function Hero({ raised, done }) {
  // Sur téléphone, les deux moitiés sont des volets à faire glisser
  const slides = useRef(null)
  const [slide, setSlide] = useState(0)
  const [playing, setPlaying] = useState(() => !calm().matches)
  const show = (i) => slides.current.scrollTo({ left: i * slides.current.clientWidth, behavior: calm().matches ? 'auto' : 'smooth' })
  const stop = () => setPlaying(false)

  // S'arrête aussi si la personne demande moins d'animations pendant sa visite
  useEffect(() => {
    const query = calm()
    const onChange = () => query.matches && setPlaying(false)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => {
      const box = slides.current
      const oneByOne = box.scrollWidth > box.clientWidth + 10 // volets : téléphone seulement
      if (oneByOne && !document.hidden && box.getBoundingClientRect().bottom > 200) show(slide === 0 ? 1 : 0)
    }, SLIDE_TIME)
    return () => clearInterval(timer)
  }, [playing, slide])

  return (
    <section className="hero-wrapper">
      <div className="call">
        <p>{done
          ? 'Le ciel des courses de Dom est rallumé. Merci à toutes et à tous.'
          : 'En mai, montez sur une hauteur, près de chez vous ou à Saint-André, et allumez une lumière pour Dom.'}</p>
        <a href="#defi" onClick={toChallenge}>Voir le défi ↓</a>
      </div>
      <div className="hero-tabs">
        {['La cause', 'Dom'].map((t, i) => (
          <button key={t} type="button" aria-pressed={slide === i} onClick={() => { stop(); show(i) }}>{t}</button>
        ))}
        <button type="button" className="hero-tabs__play" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Arrêter le défilement' : 'Lancer le défilement'}>
          <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d={playing ? 'M5 3h4v14H5zM11 3h4v14h-4z' : 'M5 3l12 7-12 7z'} fill="currentColor" /></svg>
        </button>
      </div>
      <div className="hero-split" ref={slides} onPointerDown={stop} onFocus={stop} onScroll={(e) => setSlide(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        <div className="hero-split__content">
          <div className="hero-assoc cause">
            <h1 className="cause__title">Financer la recherche contre le glioblastome</h1>
            <p className="hero-assoc__desc">Ce cancer du cerveau ne se vaincra que par la science.</p>
            <div className="cause__goal">
              {raised === null
                ? <p><strong>{nf(OBJECTIF_DONS)} €</strong> à réunir en mai 2027</p>
                : <><p><strong>{nf(raised)} €</strong> récoltés sur {nf(OBJECTIF_DONS)} €</p><Gauge value={raised / OBJECTIF_DONS} /></>}
            </div>
            <button type="button" className="btn btn--navy" onClick={noDonationYet}>Faire un don →</button>
            <p className="cause__tax">Un don de <strong>100 €</strong> vous revient à <strong>34 €</strong> après impôt.</p>
            <p><a href={ASSOCIATION_URL}>Découvrir l'association et la maladie</a></p>
            <div className="impact">
              <div className="impact__head">
                <h2>En 2026, grâce à vous</h2>
                <a className="impact__open" href="#2026">Revoir l'édition 2026 →</a>
              </div>
              <ul role="list">
                <li><strong>{nf(BILAN_2026.dons)} €</strong> réunis ensemble</li>
                <li><strong>{nf(BILAN_2026.km)} km</strong> pour Dom</li>
                <li><strong>{BILAN_2026.participations}</strong> participations</li>
              </ul>
              <p>Vos dons ont aidé à financer l'un des 16 projets de recherche soutenus par l'association. <a href={PROJETS_2026_URL}>Voir les projets</a></p>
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
            <p className="hero__intro">
              L'un de ses points de repère, quand il courait, était le Signal de Saint-André (934&nbsp;m),
              l'un des plus hauts points des monts du Lyonnais.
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
      <div className="support">
        {SOUTIENS.map((g) => (
          <section key={g.titre} aria-label={`${g.titre} qui nous soutiennent`}>
            <h2>{g.titre}</h2>
            <ul role="list">
              {g.liste.map((p) => (
                <li key={p.nom}><a href={p.url}>{p.logo ? <img src={p.logo} alt={p.nom} /> : p.nom}</a></li>
              ))}
              {g.liste.length === 0 && Array.from({ length: g.places }, (_, i) => <li key={i} className="support__free">{g.libre}</li>)}
            </ul>
          </section>
        ))}
        <a className="support__join" href="mailto:marine@surlestracesdedom.fr">Nous soutenir</a>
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
    <>
      <p>Trois sorties de Dom. Au sommet, une boîte avec des pins à emporter.</p>
      <ul className="routes" role="list">
        {ROUTES.map((r) => (
          <li key={r.date}>
            <Trace points={tracks[r.date]} />
            <p><strong>{r.km} km</strong><br />depuis {r.depart}</p>
          </li>
        ))}
      </ul>
      <p className="todo">Aperçu : parcours à refaire à pied avant de publier.</p>
    </>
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
