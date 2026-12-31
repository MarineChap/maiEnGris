import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import '../../styles/RecentWalks.css'
import { relativeTime } from '../../lib/format'
import { ANONYMOUS, tr } from '../../lib/lang'

export default function RecentWalks({ contributions, totalCount, onSeeAll }) {
  const [open, setOpen] = useState(false)

  if (!contributions || contributions.length === 0) return null

  const displayCount = totalCount ?? contributions.length

  return (
    <div className="recent-walks">
      <button
        type="button"
        className={`recent-walks__toggle ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className="recent-walks__icon" aria-hidden="true">🏃</span>
        <span className="recent-walks__label">
          {tr('Balades récentes', 'Recent outings')}{' '}
          <span className="recent-walks__count">{displayCount}</span>
        </span>
        <ChevronDown className="recent-walks__chevron" size={15} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="recent-walks__dropdown"
            initial={{ opacity: 0, y: -6, scaleY: 0.88 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: -6, scaleY: 0.88 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            style={{ originY: 0 }}
          >
            <ul className="recent-walks__list" role="list">
              {contributions.map((c) => (
                <li key={c.id} className={`recent-walks__item${c.message ? ' has-message' : ''}`}>
                  <span className="recent-walks__name">
                    {c.prenom || ANONYMOUS}
                  </span>
                  <span className="recent-walks__km">+{c.km}&nbsp;km</span>
                  <span className="recent-walks__time">
                    {relativeTime(c.created_at)}
                  </span>
                  {c.message && (
                    <p className="recent-walks__message" lang="fr">{c.message}</p>
                  )}
                  {!!c.photo_url && (
                    <a
                      className="recent-walks__photo-link"
                      href={c.photo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        className="recent-walks__photo"
                        src={c.photo_url}
                        alt={tr(`Agrandir la photo envoyée par ${c.prenom || 'une personne anonyme'}`, `Enlarge the photo sent by ${c.prenom || 'an anonymous person'}`)}
                        loading="lazy"
                      />
                    </a>
                  )}
                </li>
              ))}
            </ul>

            <div className="recent-walks__footer">
              <button
                className="recent-walks__see-all"
                onClick={() => onSeeAll?.()}
              >
                {tr(`Voir les ${displayCount} messages →`, `See all ${displayCount} messages →`)}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
