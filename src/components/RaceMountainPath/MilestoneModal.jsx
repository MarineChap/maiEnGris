import { useEffect, useState, lazy, Suspense } from 'react'
import { motion } from 'framer-motion'
import Dialog from '../Dialog'
import Markdown from '../Markdown'
import { formatDate } from '../../lib/format'
import { photoAlt } from '../../data/photoAlts'
import GpxTrace from './GpxTrace'
import TrainingSection from './TrainingSection'
import '../../styles/MilestoneModal.css'

const RaceMap = lazy(() => import('./RaceMap'))

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.22 } },
  exit: { opacity: 0, transition: { duration: 0.18 } },
}

const cardVariants = {
  hidden: { opacity: 0, y: 60 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', damping: 22, stiffness: 260, delay: 0.05 },
  },
  exit: { opacity: 0, y: 40, transition: { duration: 0.18 } },
}

const dreamCardVariants = {
  hidden: { opacity: 0, scale: 0.92, y: 40 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: 'spring', damping: 20, stiffness: 220, delay: 0.08 },
  },
  exit: { opacity: 0, scale: 0.95, y: 30, transition: { duration: 0.22 } },
}

function LargeGpxTrace({ samples, distanceKm, partial }) {
  if (!samples || samples.length < 2) return null

  const W = 100, H = 42, PAD = 4

  const pts = samples.map((v, i) => ({
    x: (i / (samples.length - 1)) * W,
    y: H - v * (H - PAD),
  }))

  const areaD =
    `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}` +
    pts.slice(1).map(p => `L${p.x.toFixed(1)},${p.y.toFixed(1)}`).join('') +
    `L${W},${H}L0,${H}Z`

  const lineD =
    `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}` +
    pts.slice(1).map(p => `L${p.x.toFixed(1)},${p.y.toFixed(1)}`).join('')

  return (
    <div className="modal-gpx-large">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        className="modal-gpx-large__svg"
      >
        <path d={areaD} fill="var(--color-sky)" opacity={partial ? 0.25 : 0.35} />
        <path d={lineD} fill="none" stroke="var(--color-sky)" strokeWidth="0.8" opacity={partial ? 0.55 : 0.85} />
      </svg>
      <div className="modal-gpx-large__labels">
        <span>Départ</span>
        {distanceKm && <span>{distanceKm} km</span>}
      </div>
    </div>
  )
}

function formatStartTime(isoStr) {
  if (!isoStr) return null
  const d = new Date(isoStr)
  const h = String(d.getUTCHours()).padStart(2, '0')
  const m = String(d.getUTCMinutes()).padStart(2, '0')
  return `${h}h${m}`
}

function Gallery({ photos, raceName }) {
  const [photoIndex, setPhotoIndex] = useState(0)
  return (
    <div className="modal-gallery">
      <img
        key={photos[photoIndex]}
        src={photos[photoIndex]}
        alt={photoAlt(photos[photoIndex], `${raceName}, photo ${photoIndex + 1}`)}
        className="modal-photo"
        onError={(e) => { e.target.style.display = 'none' }}
      />
      {photos.length > 1 && (
        <div className="modal-gallery__controls">
          <button
            type="button"
            className="modal-gallery__arrow"
            onClick={() => setPhotoIndex(i => (i - 1 + photos.length) % photos.length)}
            aria-label="Photo précédente"
          >‹</button>
          <p className="modal-gallery__count" role="status">Photo {photoIndex + 1} sur {photos.length}</p>
          <button
            type="button"
            className="modal-gallery__arrow"
            onClick={() => setPhotoIndex(i => (i + 1) % photos.length)}
            aria-label="Photo suivante"
          >›</button>
        </div>
      )}
    </div>
  )
}

export default function MilestoneModal({ race, races, note, onNavigate, onClose }) {
  const currentIndex = races.findIndex((r) => r.id === race.id)
  const prevRace = currentIndex > 0 ? races[currentIndex - 1] : null
  const nextRace = currentIndex < races.length - 1 ? races[currentIndex + 1] : null

  const photos = race.photos ?? []
  const [touchStartX, setTouchStartX] = useState(null)

  function handleTouchStart(e) {
    setTouchStartX(e.touches[0].clientX)
  }
  function handleTouchEnd(e) {
    if (touchStartX === null) return
    const dx = e.changedTouches[0].clientX - touchStartX
    if (Math.abs(dx) > 50) {
      if (dx > 0 && prevRace) onNavigate(prevRace)
      else if (dx < 0 && nextRace) onNavigate(nextRace)
    }
    setTouchStartX(null)
  }

  useEffect(() => {
    function onKey(e) {
      // Dans une carte, les flèches déplacent la carte
      if (e.target.closest?.('.leaflet-container')) return
      if (e.key === 'ArrowLeft' && prevRace) onNavigate(prevRace)
      if (e.key === 'ArrowRight' && nextRace) onNavigate(nextRace)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [prevRace, nextRace, onNavigate])

  const dream = race.isDream

  // La fenêtre reste ouverte d'une course à l'autre : seule la carte change (key)
  return (
    <Dialog labelledBy="race-title" onClose={onClose}>
    <motion.div
      className={`modal-backdrop${dream ? ' modal-backdrop--dream' : ''}`}
      variants={backdropVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      onClick={onClose}
    >
      <div className="modal-nav-row" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-nav-btn"
          onClick={() => prevRace && onNavigate(prevRace)}
          aria-disabled={!prevRace}
          aria-label="Course précédente"
        >
          ‹
        </button>

        <motion.div
          key={race.id}
          className={`modal-card${dream ? ' modal-card--dream' : ''}`}
          variants={dream ? dreamCardVariants : cardVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {dream ? (<>
            <div className="modal-header modal-header--dream">
              <div className="modal-header__info">
                <div className="modal-dream-badge">✦ l'objectif ultime ✦</div>
                <h2 id="race-title" tabIndex={-1} data-dialog-focus aria-live="polite" className="modal-header__title modal-header__title--dream">{race.name}</h2>
                <div className="modal-dream-subtitle">
                  {race.distance_km} km · +{race.denivele_m?.toLocaleString('fr-FR')} m D+ · Île de la Réunion
                </div>
              </div>
              <button type="button" className="modal-close modal-close--dream" onClick={onClose} aria-label="Fermer">✕</button>
            </div>

            <div className="modal-dream-landscape">
              <div className="modal-dream-landscape__stars" aria-hidden="true">
                {['✦','✧','✦','✧','✦','✧','✦','✧'].map((s, i) => (
                  <span key={i} className="modal-dream-star" style={{ '--i': i }}>{s}</span>
                ))}
              </div>
              <div className="modal-dream-landscape__content">
                <div className="modal-dream-landscape__distance">166 km</div>
                <div className="modal-dream-landscape__detail">9 570 m D+ · Île de la Réunion · Océan Indien</div>
                <div className="modal-dream-landscape__info">Du sud au nord · ~4 500 coureurs · 40 % de finishers</div>
              </div>
            </div>

            <div className="modal-body modal-body--dream">
              <div className="modal-anecdote modal-dream-anecdote">
                {race.anecdote && <Markdown text={race.anecdote} />}
              </div>
              {race.url && (
                <a
                  href={race.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="modal-race-link modal-race-link--dream"
                >
                  Site officiel de la course →
                </a>
              )}
            </div>
          </>) : (<>
        <div className="modal-header">
          <div className="modal-header__info">
            <div className="modal-header__title-row">
              <h2 id="race-title" tabIndex={-1} data-dialog-focus aria-live="polite" className="modal-header__title">{race.name}</h2>
              {race.suunto?.tracePartial && race.suunto.distanceKm && (
                <span className="modal-header__partial">
                  Tracé GPS partiel · {race.suunto.distanceKm} km / {race.distance_km} km
                </span>
              )}
            </div>
            <div className="modal-header__meta">
              <span>{formatDate(race.date)}</span>
              <span aria-hidden="true">·</span>
              <span>{race.distance_km} km</span>
              <span aria-hidden="true">·</span>
              {race.denivele_m != null && <span>+{race.denivele_m.toLocaleString('fr-FR')} m</span>}
              {race.suunto?.startTime && <>
                <span aria-hidden="true">·</span>
                <span>départ à {formatStartTime(race.suunto.startTime)}</span>
              </>}
              {race.suunto?.duration && <>
                <span aria-hidden="true">·</span>
                <span><span aria-hidden="true">⏱</span><span className="sr-only">durée</span> {race.suunto.tracePartial && (
                  <span
                    className="gpx-partial-marker"
                    >plus de </span>
                )}{race.suunto.duration}</span>
              </>}
              {race.suunto?.avgHeartRate && <>
                <span aria-hidden="true">·</span>
                <span><span aria-hidden="true">❤</span><span className="sr-only">fréquence cardiaque moyenne</span> {race.suunto.avgHeartRate} bpm</span>
              </>}
              {race.suunto?.elevationSamples && (
                <GpxTrace
                  samples={race.suunto.elevationSamples}
                  partial={race.suunto.tracePartial}
                />
              )}
            </div>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Fermer">✕</button>
        </div>

        {photos.length > 0 && <Gallery photos={photos} raceName={race.name} />}
        {photos.length === 0 && race.polyline ? (
          <div className="modal-race-map-wrap">
            <p className="sr-only">Carte du tracé GPS : {race.name}, {race.distance_km} km.</p>
            <Suspense fallback={<div className="modal-race-map-wrap" />}>
              <RaceMap polyline={race.polyline} />
            </Suspense>
          </div>
        ) : photos.length === 0 && race.suunto?.elevationSamples ? (
          <LargeGpxTrace
            samples={race.suunto.elevationSamples}
            distanceKm={race.suunto.distanceKm ?? race.distance_km}
            partial={race.suunto.tracePartial}
          />
        ) : null}

        {(race.anecdote || race.url || race.photoCredit) && (
        <div className="modal-body">
            {note && <p className="modal-note">{note}</p>}
          {race.anecdote && (
          <div className="modal-anecdote">
            <Markdown text={race.anecdote} />
          </div>
          )}
          {race.url && (
            <a
              href={race.url}
              target="_blank"
              rel="noopener noreferrer"
              className="modal-race-link"
            >
              Site officiel de la course →
            </a>
          )}
          {race.photoCredit && (
            <p className="modal-photo-credit">
              Nous n'avions pas de photo de cette édition — photo trouvée sur internet ·{' '}
              <a
                href={race.photoCreditUrl ?? `https://${race.photoCredit}`}
                target="_blank"
                rel="noopener noreferrer"
                className="modal-photo-credit__link"
              >
                © {race.photoCredit}
              </a>
            </p>
          )}
        </div>
        )}
        <TrainingSection raceKey={race.date} />
          </>)}
        </motion.div>

        <button
          type="button"
          className="modal-nav-btn"
          onClick={() => nextRace && onNavigate(nextRace)}
          aria-disabled={!nextRace}
          aria-label="Course suivante"
        >
          ›
        </button>
      </div>
    </motion.div>
    </Dialog>
  )
}
