import { useState } from 'react'
import Dialog from '../Dialog'
import { preparePhoto } from '../../lib/photo'
import { motion, AnimatePresence } from 'framer-motion'
import { addContribution } from '../../services/contributions'
import { DONATION_URL } from '../../data/races'
import '../../styles/AddKmModal.css'
import { LEGAL_URL, tr } from '../../lib/lang'

export default function AddKmModal({ onClose, onSuccess }) {
  const [step, setStep] = useState('choice') // 'choice' | 'form'
  const [km, setKm] = useState('')
  const [denivele, setDenivele] = useState('')
  const [prenom, setPrenom] = useState('')
  const [message, setMessage] = useState('')
  const [photo, setPhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [preparing, setPreparing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [submittedData, setSubmittedData] = useState(null)

  async function handlePhotoChange(e) {
    const original = e.target.files?.[0]
    if (!original || preparing) return
    if (original.size > 20 * 1024 * 1024) {
      setError({ field: 'photo', text: tr('La photo ne doit pas dépasser 20 Mo.', 'The photo must be no larger than 20 MB.') })
      return
    }
    let file
    setError(null)
    setPreparing(true)
    try {
      file = await preparePhoto(original)
    } catch {
      setError({ field: 'photo', text: tr("Cette photo n'a pas pu être lue. Choisissez une image JPG, PNG ou HEIC.", 'This photo could not be read. Choose a JPG, PNG or HEIC image.') })
      return
    } finally {
      setPreparing(false)
    }
    setPhoto(file)
    setPhotoPreview(URL.createObjectURL(file))
    setError(null)
  }

  function removePhoto() {
    setPhoto(null)
    if (photoPreview) URL.revokeObjectURL(photoPreview)
    setPhotoPreview(null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const kmNum = parseFloat(km)
    if (!kmNum || kmNum <= 0) {
      setError({ field: 'km', text: tr('Entrez une distance en km supérieure à 0, par exemple 10.', 'Enter a distance in km greater than 0, for example 10.') })
      document.getElementById('addkm-km')?.focus()
      return
    }
    setLoading(true)
    setError(null)
    try {
      const deniveleNum = parseFloat(denivele) || null
      const contribution = await addContribution({ prenom, km: kmNum, denivele: deniveleNum, message, photo })
      setSubmittedData({ km: kmNum, prenom: prenom.trim() || null })
      setSubmitted(true)
      onSuccess?.(contribution)
    } catch (err) {
      console.error('[AddKmModal]', err)
      setError({ field: 'envoi', text: tr('Une erreur est survenue. Réessayez dans quelques instants.', 'Something went wrong. Please try again in a moment.') })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog labelledBy="addkm-title" onClose={onClose}>
    <div
      className="addkm-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        className="addkm-modal"
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.95 }}
        transition={{ type: 'spring', damping: 20, stiffness: 300 }}
      >
        <button type="button" className="addkm-close" onClick={onClose} aria-label={tr('Fermer', 'Close')}>
          ×
        </button>

        <AnimatePresence mode="wait">
          {submitted ? (
            <motion.div
              key="success"
              className="addkm-success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <div className="addkm-success__icon" aria-hidden="true">🏃</div>
              <h2 id="addkm-title" className="addkm-success__title" tabIndex={-1} ref={(el) => el?.focus()}>
                {tr('Merci', 'Thank you')}{submittedData?.prenom ? ` ${submittedData.prenom}` : ''}{tr(<>&nbsp;!</>, '!')}
              </h2>
              <p className="addkm-success__text">
                {tr(
                  <>Vos <strong>{submittedData?.km} km</strong> ont été ajoutés au compteur collectif. Vous contribuez à honorer la mémoire de Dominique.</>,
                  <>Your <strong>{submittedData?.km} km</strong> have been added to the shared total. You are helping to honour Dominique's memory.</>,
                )}
              </p>
              <button className="addkm-btn" onClick={onClose}>
                {tr('Fermer', 'Close')}
              </button>
            </motion.div>
          ) : step === 'choice' ? (
            <motion.div
              key="choice"
              className="addkm-choice"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="addkm-header">
                <div className="addkm-header__icon" aria-hidden="true">🏔️</div>
                <h2 id="addkm-title" className="addkm-header__title" tabIndex={-1} data-dialog-focus>{tr('Ajouter mes kilomètres', 'Add my kilometres')}</h2>
                <p className="addkm-header__sub">
                  {tr(<>Avant de continuer, une question&nbsp;:</>, 'Before you go on, one question:')}
                </p>
              </div>
              <div className="addkm-choice__buttons">
                <a
                  className="addkm-choice-btn addkm-choice-btn--donate"
                  href={DONATION_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="addkm-choice-btn__icon" aria-hidden="true">❤️</span>
                  <span className="addkm-choice-btn__label">{tr("Je n'ai pas encore fait de don", "I haven't donated yet")}</span>
                  <span className="addkm-choice-btn__sub">{tr('Soutenir la recherche →', 'Support research →')}</span>
                </a>
                <button
                  type="button"
                  className="addkm-choice-btn addkm-choice-btn--already"
                  onClick={() => setStep('form')}
                >
                  <span className="addkm-choice-btn__icon" aria-hidden="true">✓</span>
                  <span className="addkm-choice-btn__label">{tr("J'ai déjà fait un don", 'I have already donated')}</span>
                  <span className="addkm-choice-btn__sub">{tr('Ajouter mes kilomètres →', 'Add my kilometres →')}</span>
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="addkm-header">
                <div className="addkm-header__icon" aria-hidden="true">🏔️</div>
                <h2 id="addkm-title" className="addkm-header__title">{tr('Ajouter mes kilomètres', 'Add my kilometres')}</h2>
                <p className="addkm-header__sub">
                  {tr('Chaque km compte pour honorer le parcours de Dominique', "Every km counts to honour Dominique's journey")}
                </p>
              </div>

              <form className="addkm-form" onSubmit={handleSubmit} noValidate>
                <div className="addkm-km-row">
                  <div className="addkm-field">
                    <label className="addkm-label" htmlFor="addkm-km">
                      {tr('Distance en km', 'Distance in km')} <span className="addkm-optional">{tr('obligatoire', 'required')}</span>
                    </label>
                    <input
                      id="addkm-km"
                      className="addkm-input addkm-input--km"
                      type="number"
                      min="0.1"
                      step="0.1"
                      placeholder={tr('ex: 10', 'e.g. 10')}
                      value={km}
                      onChange={(e) => setKm(e.target.value)}
                      required
                      aria-invalid={error?.field === 'km'}
                      aria-describedby={error?.field === 'km' ? 'addkm-error' : undefined}
                      autoFocus
                    />
                  </div>
                  <div className="addkm-field">
                    <label className="addkm-label" htmlFor="addkm-denivele">
                      {tr('Dénivelé en mètres', 'Elevation gain in metres')} <span className="addkm-optional">{tr('optionnel', 'optional')}</span>
                    </label>
                    <input
                      id="addkm-denivele"
                      className="addkm-input addkm-input--km"
                      type="number"
                      min="0"
                      step="10"
                      placeholder={tr('ex: 500', 'e.g. 500')}
                      value={denivele}
                      onChange={(e) => setDenivele(e.target.value)}
                    />
                  </div>
                </div>

                <div className="addkm-field">
                  <label className="addkm-label" htmlFor="addkm-prenom">
                    {tr('Prénom', 'First name')}&nbsp;<span className="addkm-optional">{tr('optionnel', 'optional')}</span>
                  </label>
                  <input
                    id="addkm-prenom"
                    className="addkm-input"
                    type="text"
                    maxLength={30}
                    autoComplete="given-name"
                    placeholder={tr('ex: Marie', 'e.g. Marie')}
                    value={prenom}
                    onChange={(e) => setPrenom(e.target.value)}
                  />
                </div>

                <div className="addkm-field">
                  <label className="addkm-label" htmlFor="addkm-message">
                    {tr('Un mot pour Dominique', 'A few words for Dominique')}&nbsp;<span className="addkm-optional">{tr('optionnel', 'optional')}</span>
                  </label>
                  <textarea
                    id="addkm-message"
                    className="addkm-input addkm-textarea"
                    maxLength={280}
                    rows={3}
                    placeholder={tr('Un souvenir, une pensée…', 'A memory, a thought…')}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                  <span className="addkm-char-count">{message.length}/280<span className="sr-only">{tr(' caractères', ' characters')}</span></span>
                </div>

                <div className="addkm-field">
                  <span className="addkm-label" id="addkm-photo-label">
                    {tr('Une photo', 'A photo')}&nbsp;<span className="addkm-optional">{tr('optionnel', 'optional')}</span>
                  </span>
                  {photoPreview ? (
                    <div className="addkm-photo-preview">
                      <img src={photoPreview} alt={tr('Aperçu de votre photo', 'Preview of your photo')} className="addkm-photo-preview__img" />
                      <button
                        type="button"
                        className="addkm-photo-preview__remove"
                        onClick={removePhoto}
                        aria-label={tr('Supprimer la photo', 'Remove the photo')}
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <label className="addkm-photo-upload" htmlFor="addkm-photo">
                      <span className="addkm-photo-upload__icon" aria-hidden="true">📷</span>
                      <span className="addkm-photo-upload__text">{tr('Choisir une photo', 'Choose a photo')}</span>
                      <input
                        id="addkm-photo"
                        type="file"
                        accept="image/*,.heic,.heif"
                        className="addkm-photo-upload__input"
                        aria-describedby={error?.field === 'photo' ? 'addkm-error' : undefined}
                        onChange={handlePhotoChange}
                      />
                    </label>
                  )}
                  <span role="status" className="addkm-photo-status">{preparing ? tr('Préparation de la photo…', 'Preparing the photo…') : ''}</span>
                </div>

                <p className="addkm-privacy">
                  {tr('Votre prénom, votre message et votre photo seront visibles par tout le monde sur ce site.', 'Your first name, message and photo will be visible to everyone on this site.')}{' '}
                  <a href={LEGAL_URL} target="_blank" rel="noopener">{tr('En savoir plus (nouvelle fenêtre)', 'Find out more (new window)')}</a>
                </p>

                {error && <p id="addkm-error" className="addkm-error" role="alert">{error.text}</p>}

                <button className="addkm-btn" type="submit" disabled={loading || preparing}>
                  {loading ? tr('Envoi…', 'Sending…') : preparing ? tr('Préparation de la photo…', 'Preparing the photo…') : tr('+ Ajouter ces km', '+ Add these km')}
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
    </Dialog>
  )
}
