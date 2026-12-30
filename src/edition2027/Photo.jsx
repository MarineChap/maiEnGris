import Dialog from '../components/Dialog'
import '../styles/AddKmModal.css'
import './Photo.css'

export function PhotoButton({ m, onClick }) {
  return (
    <button type="button" className="photo-btn" onClick={onClick}>
      <span className="sr-only">Agrandir la photo de {m.prenom} : </span>
      <img src={m.photo} alt={m.photoAlt || 'sans description'} />
    </button>
  )
}

export function PhotoView({ m, onClose }) {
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
