import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import Dialog from '../Dialog'
import { getAllContributions } from '../../services/contributions'
import '../../styles/AllKmsPage.css'
import { relativeTime } from '../../lib/format'
import { ANONYMOUS, LOCALE, tr } from '../../lib/lang'

function buildTimeline(contributions, races) {
  const items = []
  let runningKm = 0
  const sortedRaces = [...races].sort((a, b) => a.cumulativeKm - b.cumulativeKm)
  let raceIdx = 0

  for (const c of contributions) {
    runningKm += c.km
    items.push({ type: 'contribution', data: c })

    while (raceIdx < sortedRaces.length && sortedRaces[raceIdx].cumulativeKm <= runningKm) {
      items.push({ type: 'race', data: sortedRaces[raceIdx] })
      raceIdx++
    }
  }

  return items
}

export default function AllKmsPage({ races, onClose }) {
  const [contributions, setContributions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAllContributions()
      .then(data => { setContributions(data); setLoading(false) })
      .catch(err => { console.error('[AllKmsPage]', err); setLoading(false) })
  }, [])

  const timeline = buildTimeline(contributions, races).reverse()
  const totalKm = contributions.reduce((s, c) => s + Number(c.km), 0)

  return (
    <Dialog labelledBy="akp-title" onClose={onClose}>
    <motion.div
      className="akp-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="akp-backdrop" onClick={onClose} aria-hidden />

      <motion.div
        className="akp-panel"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
      >
        <div className="akp-header">
          <div>
            <h2 id="akp-title" className="akp-header__title" tabIndex={-1} data-dialog-focus>{tr('Tous les messages', 'All messages')}</h2>
            {!loading && (
              <p className="akp-header__sub" role="status">
                {contributions.length} participant{contributions.length !== 1 ? 's' : ''} · {totalKm.toLocaleString(LOCALE)} {tr('km collectifs', 'km together')}
              </p>
            )}
          </div>
          <button type="button" className="akp-close" onClick={onClose} aria-label={tr('Fermer', 'Close')}>
            <X size={20} />
          </button>
        </div>

        <div className="akp-content">
          {loading ? (
            <div className="akp-loading" role="status">
              <div className="akp-spinner" />
              <p>{tr('Chargement des messages…', 'Loading messages…')}</p>
            </div>
          ) : contributions.length === 0 ? (
            <p className="akp-empty">{tr("Aucun message pour l'instant. Soyez le premier à ajouter vos km !", 'No messages yet. Be the first to add your km!')}</p>
          ) : (
            <div className="akp-timeline">
              <p className="akp-end"><span aria-hidden="true">🏁</span> {tr('Continuez à courir !', 'Keep running!')}</p>
              <ul role="list">

              {timeline.map((item) => {
                if (item.type === 'contribution') {
                  const c = item.data
                  return (
                    <motion.li
                      key={c.id}
                      className={`akp-entry${c.message ? ' has-message' : ''}`}
                      initial={{ opacity: 0, x: -14 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, margin: '-40px' }}
                      transition={{ duration: 0.25 }}
                    >
                      <span className="akp-entry__dot" />
                      <div className="akp-entry__body">
                        <div className="akp-entry__row">
                          <span className="akp-entry__name">{c.prenom || ANONYMOUS}</span>
                          <span className="akp-entry__stats">
                            <span className="akp-entry__km">+{c.km}&thinsp;km</span>
                            {!!c.denivele && (
                              <span className="akp-entry__denivele">↑{c.denivele.toLocaleString(LOCALE)}&thinsp;m</span>
                            )}
                          </span>
                          <span className="akp-entry__time">{relativeTime(c.created_at)}</span>
                        </div>
                        {c.message && (
                          <p className="akp-entry__message" lang="fr">{c.message}</p>
                        )}
                        {!!c.photo_url && (
                          <a
                            className="akp-entry__photo-link"
                            href={c.photo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <img
                              className="akp-entry__photo"
                              src={c.photo_url}
                              alt={tr(`Agrandir la photo envoyée par ${c.prenom || 'une personne anonyme'}`, `Enlarge the photo sent by ${c.prenom || 'an anonymous person'}`)}
                              loading="lazy"
                            />
                          </a>
                        )}
                      </div>
                    </motion.li>
                  )
                }

                if (item.type === 'race') {
                  const r = item.data
                  return (
                    <motion.li
                      key={`race-${r.id}`}
                      className="akp-milestone"
                      initial={{ opacity: 0, scale: 0.88 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true, margin: '-60px' }}
                      transition={{ duration: 0.4, ease: 'easeOut' }}
                    >
                      <span className="akp-milestone__line" aria-hidden />
                      <div className="akp-milestone__badge">
                        <span className="akp-milestone__icon" aria-hidden="true">⛰</span>
                        <span className="akp-milestone__name">{r.name}</span>
                        <span className="akp-milestone__dist">{r.distance_km}&thinsp;km</span>
                      </div>
                      <span className="akp-milestone__line akp-milestone__line--right" aria-hidden />
                    </motion.li>
                  )
                }

                return null
              })}
              </ul>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
    </Dialog>
  )
}
