import { useState } from 'react'
import Dialog from '../components/Dialog'
import { preparePhoto } from '../lib/photo'
import { DOM_STARS, H, HILLS, SPARK, STAR, W, describePlace, nearestFree, randomFree } from './sky'
import '../styles/AddKmModal.css'

const CHOICES = [
  { value: 'or', titre: 'Le Signal de Saint-André', texte: "J'ai trouvé la boîte et son code." },
  { value: 'bleu', titre: 'Mon Signal, ailleurs', texte: 'Une colline, un col, un phare, une tour…' },
  { value: 'km', titre: 'Pas de sommet cette fois', texte: "J'ajoute seulement mes kilomètres." },
]

export default function SignalForm({ litCount, dedications, onClose, onAdd }) {
  const [type, setType] = useState('or')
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
    const dedicated = gift && type !== 'km'
    const fail = (id, text) => { setError({ id, text }); document.getElementById(id)?.focus() }
    if (type === 'or' && !f.code.trim()) return fail('sf-code', 'Entrez le code écrit sur la boîte.')
    if (type === 'bleu' && !f.lieu.trim()) return fail('sf-lieu', 'Donnez le nom de votre Signal, par exemple « Mont Verdun ».')
    if (dedicated && !f.dedie.trim()) return fail('sf-dedie', 'Entrez le prénom de la personne.')
    if (type === 'km' && km <= 0) return fail('sf-km', 'Entrez une distance en km supérieure à 0, par exemple 10.')
    const entry = {
      id: `apercu-${Date.now()}`,
      prenom: f.prenom.trim() || 'Anonyme',
      type: type === 'km' ? null : type,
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

  return (
    <Dialog labelledBy="sf-title" onClose={onClose}>
      <div className="addkm-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="addkm-modal signal-form">
          <button type="button" className="addkm-close" onClick={onClose} aria-label="Fermer">×</button>
          {done ? (
            <div className="signal-done">
              <SignalStar type={done.dedie ? 'dedie' : done.type} big />
              <h2 id="sf-title" tabIndex={-1} ref={(el) => el?.focus()}>
                {done.dedie ? `L'étoile de ${done.dedie} est allumée` : done.type ? 'Votre Signal est allumé' : 'Vos kilomètres sont ajoutés'}
              </h2>
              <p>Merci {done.prenom === 'Anonyme' ? 'à vous' : done.prenom}. {done.dedie ? 'Elle a sa place dans le ciel, à côté de celles de Dom.' : done.type ? 'Une lumière de plus brille sur les collines.' : 'Ils comptent dans le chemin commun.'}</p>
              <p className="signal-done__note">Aperçu : rien n'a été enregistré.</p>
              <button type="button" className="btn btn--gold" onClick={onClose}>Voir le ciel</button>
            </div>
          ) : (
            <>
              <div className="addkm-header">
                <h2 id="sf-title" className="addkm-header__title" tabIndex={-1} data-dialog-focus>Allumer mon Signal</h2>
                <p className="addkm-header__sub">Participer est gratuit. Le don reste libre.</p>
              </div>
              <form className="addkm-form" onSubmit={submit} noValidate>
                <fieldset className="signal-choice">
                  <legend className="addkm-label">Où êtes-vous monté ?</legend>
                  {CHOICES.map((c) => (
                    <label key={c.value} className={`signal-choice__item${type === c.value ? ' is-on' : ''}`}>
                      <input type="radio" name="type" value={c.value} checked={type === c.value} onChange={() => { setType(c.value); setError(null) }} />
                      <SignalStar type={c.value === 'km' ? null : c.value} />
                      <span><strong>{c.titre}</strong><span>{c.texte}</span></span>
                    </label>
                  ))}
                </fieldset>

                {type === 'or' && <Field id="sf-code" name="code" label="Le code de la boîte" need {...invalid('sf-code')} autoComplete="off" />}
                {type === 'bleu' && <Field id="sf-lieu" name="lieu" label="Le nom de votre Signal" need {...invalid('sf-lieu')} maxLength={60} />}

                {type !== 'km' && (
                  <div className="gift">
                    <label className="gift__check">
                      <input type="checkbox" checked={gift} onChange={(e) => { setGift(e.target.checked); setError(null) }} />
                      <SignalStar type="dedie" />
                      <span><strong>Je dédie ce Signal à quelqu'un</strong><span>Une nouvelle étoile naît dans le ciel, à son nom. Avec une photo et un texte, elle aura sa propre fiche.</span></span>
                    </label>
                    {gift && (
                      <>
                        <Field id="sf-dedie" name="dedie" label="Son prénom" need {...invalid('sf-dedie')} maxLength={30} />
                        <p className="addkm-privacy">Écrivez seulement son prénom, et demandez-lui son accord si vous le pouvez.</p>
                        <SkyPicker place={place} litCount={litCount} dedications={dedications} onPlace={setPlace} />
                      </>
                    )}
                  </div>
                )}

                <div className="addkm-km-row">
                  <Field id="sf-km" name="km" label="Distance en km" need={type === 'km'} type="number" min="0" step="0.1" {...invalid('sf-km')} />
                  <Field id="sf-denivele" name="denivele" label="Dénivelé en mètres" type="number" min="0" step="10" />
                </div>
                <Field id="sf-prenom" name="prenom" label="Prénom" autoComplete="given-name" maxLength={30} />
                <div className="addkm-field">
                  <label className="addkm-label" htmlFor="sf-message">{gift && type !== 'km' ? 'Votre texte pour cette personne' : 'Un mot pour Dominique'} <span className="addkm-optional">optionnel</span></label>
                  <textarea id="sf-message" name="message" className="addkm-input addkm-textarea" rows={gift ? 5 : 3} maxLength={gift ? 800 : 280} />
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
                    </>
                  )}
                  <span role="status" className="addkm-photo-status">{preparing ? 'Préparation de la photo…' : ''}</span>
                </div>
                <p className="addkm-privacy">Tout ce que vous écrivez ici sera visible par tout le monde sur ce site.</p>
                {error && <p id="sf-error" className="addkm-error" role="alert">{error.text}</p>}
                <button type="submit" className="btn btn--gold" disabled={preparing}>{preparing ? 'Préparation de la photo…' : type === 'km' ? 'Ajouter mes kilomètres' : 'Allumer mon Signal'}</button>
              </form>
            </>
          )}
        </div>
      </div>
    </Dialog>
  )
}

function Field({ id, label, need, ...props }) {
  return (
    <div className="addkm-field">
      <label className="addkm-label" htmlFor={id}>{label} <span className="addkm-optional">{need ? 'obligatoire' : 'optionnel'}</span></label>
      <input id={id} className="addkm-input" type="text" required={need} {...props} />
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
