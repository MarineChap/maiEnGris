import Dialog from '../components/Dialog'
import { SIGNALS_PER_STAR } from './config'
import { SignalStar } from './SignalForm'

/** Petite fenêtre d'une étoile dédiée, ou d'une course encore éteinte. */
export default function StarDialog({ star, signals, onClose }) {
  const { race, dedie, prenom, lieu, km, message } = star
  const missing = race ? (star.rank + 1) * SIGNALS_PER_STAR - signals : 0
  return (
    <Dialog labelledBy="star-title" onClose={onClose}>
      <div className="addkm-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="addkm-modal star-card">
          <SignalStar type={race ? null : 'dedie'} big />
          <h2 id="star-title" tabIndex={-1} data-dialog-focus>{race ? race.name : `Pour ${dedie}`}</h2>
          {race ? (
            <p>Cette étoile est encore éteinte. Il manque <strong>{missing} {missing > 1 ? 'Signaux' : 'Signal'}</strong> pour la rallumer et découvrir son histoire.</p>
          ) : (
            <>
              <p>Étoile allumée par <strong>{prenom}</strong>{lieu && `, ${lieu}`}{km > 0 && `, ${km.toLocaleString('fr-FR')} km`}.</p>
              {message && <p className="star-card__message">{message}</p>}
            </>
          )}
          <button type="button" className="btn btn--navy" onClick={onClose}>Fermer</button>
        </div>
      </div>
    </Dialog>
  )
}
