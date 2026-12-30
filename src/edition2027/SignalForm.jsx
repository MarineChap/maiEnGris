import { useState } from 'react'
import Dialog from '../components/Dialog'
import { preparePhoto } from '../lib/photo'
import { DOM_STARS, H, HILLS, SPARK, STAR, W, describePlace, nearestFree, randomFree } from './sky'
import { GOAL, SIGNALS_PER_STAR } from './config'
import '../styles/AddKmModal.css'

const CHOICES = [
  { value: 'or', titre: 'Le Signal de Saint-André', texte: "J'ai trouvé la boîte et son code." },
  { value: 'bleu', titre: 'Mon Signal, ailleurs', texte: 'Une colline, un col, un phare, une tour…' },
  { value: 'mot', titre: 'Je ne peux pas monter', texte: "J'allume une lumière avec un mot, ou quelques kilomètres." },
]

export default function SignalForm({ signals, litCount, dedications, onClose, onAdd, onDonate }) {
  const [type, setType] = useState(null)
  const [gift, setGift] = useState(false)
  const [place, setPlace] = useState(() => randomFree(dedications))
  const [photo, setPhoto] = useState(null)
  const [preparing, setPreparing] = useState(false)
  const [error, setError] = useState(null)
  const [done, setDone] = useState(null)

  async function choosePhoto(e) {
    const file = e.target.files?.[0]
    if (!file || preparing) return
    setError(null)
    setPreparing(true)
    try {
      if (file.size > 20 * 1024 * 1024) throw new Error('trop lourde')
      setPhoto(URL.createObjectURL(await preparePhoto(file)))
    } catch {
      setError({ id: 'sf-photo', text: "Cette photo n'a pas pu être lue. Choisissez une image JPG, PNG ou HEIC de moins de 20 Mo." })
    } finally {
      setPreparing(false)
    }
  }

  function submit(e) {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget))
    const km = parseFloat(f.km) || 0
    const dedicated = gift
    const fail = (id, text) => { setError({ id, text }); document.getElementById(id)?.focus() }
    if (!type) {
      setError({ id: 'sf-type', text: 'Choisissez une des trois réponses.' })
      return document.querySelector('.signal-choice input')?.focus()
    }
    if (type === 'or' && !f.code.trim()) return fail('sf-code', 'Entrez le code écrit sur la boîte.')
    if (type === 'bleu' && !f.lieu.trim()) return fail('sf-lieu', 'Donnez le nom de votre Signal, par exemple « Mont Verdun ».')
    if (dedicated && !f.dedie.trim()) return fail('sf-dedie', 'Entrez le prénom de la personne.')
    if (type === 'mot' && !f.message.trim() && km <= 0) return fail('sf-message', 'Écrivez un petit mot, ou ajoutez une distance.')
    const entry = {
      id: `apercu-${Date.now()}`,
      prenom: f.prenom.trim() || 'Anonyme',
      type,
      lieu: type === 'or' ? 'Signal de Saint-André' : type === 'bleu' ? f.lieu.trim() : null,
      km,
      denivele: parseFloat(f.denivele) || 0,
      ...(dedicated && { dedie: f.dedie.trim(), ...place }),
      message: f.message.trim(),
      photo,
      photoAlt: f.photoAlt?.trim(),
    }
    onAdd(entry)
    setDone(entry)
  }

  const invalid = (id) => (error?.id === id ? { 'aria-invalid': true, 'aria-describedby': 'sf-error' } : {})
  const errorAt = (id) => error?.id === id && <p id="sf-error" className="addkm-error" role="alert">{error.text}</p>

  return (
    <Dialog labelledBy="sf-title" onClose={onClose}>
      <div className="addkm-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="addkm-modal signal-form">
          <button type="button" className="addkm-close" onClick={onClose} aria-label="Fermer">×</button>
          {done ? (
            <div className="signal-done">
              <SignalStar type={done.dedie ? 'dedie' : 'or'} big />
              <h2 id="sf-title" tabIndex={-1} ref={(el) => el?.focus()}>
                {done.dedie ? `L'étoile de ${done.dedie} est allumée` : 'Votre lumière est allumée'}
              </h2>
              <p>Merci {done.prenom === 'Anonyme' ? 'à vous' : done.prenom}. {done.dedie ? 'Elle a sa place dans le ciel. ' : ''}{domStar(signals)}</p>
              <div className="signal-done__give">
                <p><strong>Donnez-lui encore plus de force</strong></p>
                <p>Le Signal est à 934 m. À 5 centimes par mètre, cela fait <strong>46,70 €</strong> pour la recherche, soit 15,88 € après impôt. Vous choisissez le montant.</p>
                <button type="button" className="btn btn--navy" onClick={onDonate}>Faire un don →</button>
              </div>
              <button type="button" className="signal-done__sky" onClick={onClose}>Voir le ciel</button>
              <p className="signal-done__note">Aperçu : rien n'a été enregistré.</p>
            </div>
          ) : (
            <>
              <div className="addkm-header">
                <h2 id="sf-title" className="addkm-header__title" tabIndex={-1} data-dialog-focus>Allumer mon Signal</h2>
                <p className="addkm-header__sub">À remplir après votre montée, ou pour participer de chez vous.</p>
              </div>
              <form className="addkm-form" onSubmit={submit} noValidate>
                <fieldset className="signal-choice">
                  <legend className="addkm-label">Où êtes-vous monté ?</legend>
                  {errorAt('sf-type')}
                  {CHOICES.map((c) => (
                    <label key={c.value} className={`signal-choice__item${type === c.value ? ' is-on' : ''}`}>
                      <input type="radio" name="type" value={c.value} checked={type === c.value} onChange={() => { setType(c.value); setError(null) }} {...invalid('sf-type')} />
                      <span><strong>{c.titre}</strong><span>{c.texte}</span></span>
                    </label>
                  ))}
                </fieldset>

                {type === 'or' && <Field error={errorAt('sf-code')} id="sf-code" name="code" label="Le code de la boîte" need {...invalid('sf-code')} autoComplete="off" />}
                {type === 'bleu' && <Field error={errorAt('sf-lieu')} id="sf-lieu" name="lieu" label="Le nom de votre Signal" need {...invalid('sf-lieu')} maxLength={60} />}

                  <div className="gift">
                    <label className="gift__check">
                      <input type="checkbox" checked={gift} onChange={(e) => { setGift(e.target.checked); setError(null) }} />
                      <SignalStar type="dedie" />
                      <span><strong>Je dédie ce Signal à quelqu'un</strong><span>Une étoile rose à son nom, à la place de votre choix.</span></span>
                    </label>
                    {gift && (
                      <>
                        <Field error={errorAt('sf-dedie')} id="sf-dedie" name="dedie" label="Son prénom" need {...invalid('sf-dedie')} maxLength={30} />
                        <p className="addkm-privacy">Écrivez seulement son prénom, et demandez-lui son accord si vous le pouvez.</p>
                        <SkyPicker place={place} litCount={litCount} dedications={dedications} onPlace={setPlace} />
                      </>
                    )}
                  </div>

                <div className="addkm-km-row">
                  <Field id="sf-km" name="km" label="Distance en km" type="number" min="0" step="0.1" />
                  <Field id="sf-denivele" name="denivele" label="Dénivelé en mètres" type="number" min="0" step="10" />
                </div>
                <Field id="sf-prenom" name="prenom" label="Prénom" autoComplete="given-name" maxLength={30} />
                <div className="addkm-field">
                  <label className="addkm-label" htmlFor="sf-message">{gift ? 'Votre texte pour cette personne' : 'Un mot pour Dominique'} <span className="addkm-optional">optionnel</span></label>
                  <textarea id="sf-message" name="message" className="addkm-input addkm-textarea" rows={gift ? 5 : 3} maxLength={gift ? 800 : 280} {...invalid('sf-message')} />
                  {errorAt('sf-message')}
                </div>
                <div className="addkm-field">
                  {photo ? (
                    <>
                      <span className="addkm-label">Votre photo</span>
                      <div className="photo-thumb">
                        <img src={photo} alt="Aperçu de votre photo" />
                        <button type="button" onClick={() => setPhoto(null)}>Retirer la photo</button>
                      </div>
                      <Field id="sf-photo-alt" name="photoAlt" label="Décrivez la photo, pour les personnes aveugles" maxLength={150} />
                    </>
                  ) : (
                    <>
                      <label className="addkm-label" htmlFor="sf-photo">Une photo <span className="addkm-optional">optionnel</span></label>
                      <input id="sf-photo" type="file" accept="image/*,.heic,.heif" onChange={choosePhoto} {...invalid('sf-photo')} />
                      {errorAt('sf-photo')}
                    </>
                  )}
                  <span role="status" className="addkm-photo-status">{preparing ? 'Préparation de la photo…' : ''}</span>
                </div>
                <p className="addkm-privacy">Tout ce que vous écrivez ici sera visible par tout le monde sur ce site.</p>
                <button type="submit" className="btn btn--gold" disabled={preparing}>{preparing ? 'Préparation de la photo…' : 'Allumer mon Signal'}</button>
              </form>
            </>
          )}
        </div>
      </div>
    </Dialog>
  )
}

/** Ce que cette lumière apporte aux étoiles de Dom. */
function domStar(signals) {
  if (signals >= GOAL) return 'Toutes les étoiles de Dom sont rallumées.'
  const missing = SIGNALS_PER_STAR - (signals % SIGNALS_PER_STAR)
  if (missing === SIGNALS_PER_STAR) return "Grâce à elle, une étoile de Dom vient de se rallumer."
  return `Encore ${missing} ${missing > 1 ? 'lumières' : 'lumière'}, et une nouvelle étoile de Dom se rallume.`
}

function Field({ id, label, need, error, ...props }) {
  return (
    <div className="addkm-field">
      <label className="addkm-label" htmlFor={id}>{label} <span className="addkm-optional">{need ? 'obligatoire' : 'optionnel'}</span></label>
      <input id={id} className="addkm-input" type="text" required={need} {...props} />
      {error}
    </div>
  )
}

/** Choix de la place : on touche le ciel, ou on déplace l'étoile avec les boutons. */
function SkyPicker({ place, litCount, dedications, onPlace }) {
  const move = (dx, dy) => {
    // Avance jusqu'à trouver une place libre différente dans cette direction
    for (let k = 1; k < 30; k++) {
      const p = nearestFree(place.x + dx * k, place.y + dy * k, dedications)
      if ((p.x - place.x) * dx + (p.y - place.y) * dy > 0) return onPlace(p)
    }
  }
  function pick(e) {
    const box = e.currentTarget.getBoundingClientRect()
    onPlace(nearestFree(((e.clientX - box.left) / box.width) * W, ((e.clientY - box.top) / box.height) * H, dedications))
  }
  return (
    <div className="picker" role="group" aria-labelledby="picker-title">
      <p id="picker-title" className="addkm-label">Où placer son étoile ?</p>
      <p className="addkm-privacy">Touchez le ciel, ou utilisez les boutons.</p>
      <svg className="picker__sky" viewBox={`0 0 ${W} ${H}`} onClick={pick} aria-hidden="true">
        <rect width={W} height={H} fill="#1D2B52" />
        {HILLS.map((d) => <path key={d.length + d.slice(8, 30)} d={d} fill="#0b1230" />)}
        {DOM_STARS.map((s) => (
          <path key={s.race.id} d={STAR} transform={`translate(${s.x},${s.y}) scale(${s.s * 1.3})`} fill={s.rank < litCount ? '#FFD700' : 'none'} stroke={s.rank < litCount ? 'none' : '#a9b8d6'} />
        ))}
        {dedications.map((d) => <path key={d.id} d={SPARK} transform={`translate(${d.x},${d.y}) scale(1.2)`} fill="#FF9EC4" />)}
        <g transform={`translate(${place.x},${place.y})`}>
          <circle r="34" fill="none" stroke="#fff" strokeWidth="4" />
          <path d={SPARK} transform="scale(2.4)" fill="#FF9EC4" />
        </g>
      </svg>
      <div className="picker__buttons">
        <button type="button" onClick={() => move(-40, 0)}>Gauche</button>
        <button type="button" onClick={() => move(40, 0)}>Droite</button>
        <button type="button" onClick={() => move(0, -40)}>Haut</button>
        <button type="button" onClick={() => move(0, 40)}>Bas</button>
        <button type="button" onClick={() => onPlace(randomFree(dedications))}>Au hasard</button>
      </div>
      <p role="status" className="addkm-privacy">Son étoile est {describePlace(place)}.</p>
    </div>
  )
}

export function SignalStar({ type, big }) {
  return (
    <svg className={`signal-star signal-star--${type ?? 'km'}${big ? ' signal-star--big' : ''}`} viewBox="-11 -11 22 22" aria-hidden="true">
      <path d={type === 'dedie' ? SPARK : STAR} />
    </svg>
  )
}
