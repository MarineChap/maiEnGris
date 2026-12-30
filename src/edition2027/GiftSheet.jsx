import Dialog from '../components/Dialog'
import { SignalStar } from './SignalForm'
import '../styles/MilestoneModal.css'

/** Fiche d'une étoile dédiée avec photo, dans le style des fiches des courses de Dom. */
export default function GiftSheet({ star, gifts, onNavigate, onClose }) {
  const list = gifts.filter((g) => g.photo)
  const i = list.findIndex((g) => g.id === star.id)
  const prev = list[i - 1]
  const next = list[i + 1]
  const { dedie, prenom, lieu, km, message, photo, photoAlt } = star
  return (
    <Dialog labelledBy="gift-title" onClose={onClose}>
      <div className="modal-backdrop" onClick={onClose}>
        <div className="modal-nav-row" onClick={(e) => e.stopPropagation()}>
          <button type="button" className="modal-nav-btn" aria-label="Étoile dédiée précédente" aria-disabled={!prev} onClick={() => prev && onNavigate(prev)}>‹</button>
          <div className="modal-card">
            <div className="modal-header modal-header--gift">
              <SignalStar type="dedie" />
              <div className="modal-header__info">
                <h2 id="gift-title" className="modal-header__title" tabIndex={-1} data-dialog-focus aria-live="polite">Pour {dedie}</h2>
                <div className="modal-header__meta">
                  <span>Étoile allumée par {prenom}</span>
                  {lieu && <><span aria-hidden="true">·</span><span>{lieu}</span></>}
                  {km > 0 && <><span aria-hidden="true">·</span><span>{km.toLocaleString('fr-FR')} km</span></>}
                </div>
              </div>
              <button type="button" className="modal-close" onClick={onClose} aria-label="Fermer">✕</button>
            </div>
            <div className="modal-gallery">
              <img key={photo} src={photo} alt={photoAlt || `Photo choisie par ${prenom} pour ${dedie}`} className="modal-photo" />
            </div>
            {message && (
              <div className="modal-body">
                <div className="modal-anecdote">{message.split(/\n+/).map((t, k) => <p key={k}>{t}</p>)}</div>
              </div>
            )}
          </div>
          <button type="button" className="modal-nav-btn" aria-label="Étoile dédiée suivante" aria-disabled={!next} onClick={() => next && onNavigate(next)}>›</button>
        </div>
      </div>
    </Dialog>
  )
}
