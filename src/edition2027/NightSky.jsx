import { useEffect, useMemo, useRef, useState } from 'react'
import { DOM_STARS, DUST, H, HILLS, HOMES, LINES, PLANETS, SIGNAL_X, SIGNAL_Y, SPARK, STAR, VILLAGES, W, signalLight } from './sky'

const HILL_COLORS = ['#2b4170', '#223560', '#1a2a50', '#132142', '#0d1833']
// Villages nommés sur le dessin ; les autres ont seulement leurs lumières
const NAMED = ['Saint-André-la-Côte', 'Taluyers', 'Orliénas', 'Mornant', 'Chaussan', 'Rontalon', 'Thurins', 'Messimy', 'Riverie', 'Yzeron', 'Chabanière', 'Brindas']

// Noms cachés sur téléphone, où les lettres doivent être plus grandes
const SMALL = ['Riverie', 'Chaussan', 'Rontalon', 'Messimy', 'Chabanière', 'Brindas']

export default function NightSky({ litCount, signals, dedications, birthday, onSelect, onSummit }) {
  // Les étoiles de Dom, puis celles que les participants ont ajoutées
  const stars = useMemo(() => [
    ...DOM_STARS.map((s) => ({ ...s, id: s.race.id, lit: s.rank < litCount })),
    ...dedications.map((d) => ({ ...d, s: 0.95, lit: true })),
  ], [litCount, dedications])
  const lights = useMemo(() => Array.from({ length: signals }, (_, i) => signalLight(i)), [signals])

  const [currentId, setCurrentId] = useState(DOM_STARS[0].race.id)
  const [shownId, setShownId] = useState(null)
  const [keyboard, setKeyboard] = useState(false)
  const svgRef = useRef(null)
  const boxRef = useRef(null)

  useEffect(() => {
    const hide = (e) => { if (e.key === 'Escape') setShownId(null) }
    window.addEventListener('keydown', hide)
    return () => window.removeEventListener('keydown', hide)
  }, [])

  // Sur téléphone, le ciel est un panorama : on commence sur le Signal
  useEffect(() => {
    const box = boxRef.current
    box.scrollLeft = (SIGNAL_X / W) * box.scrollWidth - box.clientWidth / 2
  }, [])

  const slide = (dir) => boxRef.current.scrollBy({ left: dir * boxRef.current.clientWidth * 0.7, behavior: 'smooth' })

  function onKey(e, i) {
    const to = { ArrowRight: i + 1, ArrowUp: i + 1, ArrowLeft: i - 1, ArrowDown: i - 1, Home: 0, End: stars.length - 1 }[e.key]
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onSelect(stars[i])
    } else if (to !== undefined) {
      e.preventDefault()
      const next = stars[to]
      if (next) svgRef.current.querySelector(`[data-star="${next.id}"]`)?.focus()
    }
  }

  const shown = stars.find((s) => s.id === shownId)

  return (
    <div className="sky-box">
    <div className="sky" ref={boxRef}>
      <svg
        ref={svgRef}
        className="sky__svg"
        viewBox={`0 -56 ${W} ${H + 92}`}
        preserveAspectRatio="xMidYMax meet"
        role="toolbar"
        aria-label="Le ciel : une étoile par course de Dominique, puis les étoiles dédiées"
        aria-describedby="sky-help"
      >
        <defs>
          <linearGradient id="night" gradientUnits="userSpaceOnUse" x1="0" y1="-56" x2="0" y2={H}>
            <stop offset="0" stopColor="#0b1230" />
            <stop offset="0.55" stopColor="#1D2B52" />
            <stop offset="0.86" stopColor="#3f5f8f" />
            <stop offset="1" stopColor="#7d93b0" />
          </linearGradient>
          <radialGradient id="halo">
            <stop offset="0" stopColor="#FFE680" stopOpacity="0.75" />
            <stop offset="0.35" stopColor="#FFD700" stopOpacity="0.28" />
            <stop offset="1" stopColor="#FFD700" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="halo-planet">
            <stop offset="0" stopColor="#fff" stopOpacity="0.6" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="halo-gift">
            <stop offset="0" stopColor="#FFB3D1" stopOpacity="0.7" />
            <stop offset="0.35" stopColor="#FF8FBB" stopOpacity="0.25" />
            <stop offset="1" stopColor="#FF8FBB" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g aria-hidden="true">
          <rect x={-W} y="-900" width={3 * W} height="1800" fill="url(#night)" />
          {DUST.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="#fff" opacity={d.o} />)}
          <path d={LINES} fill="none" stroke="#A0DDF3" strokeWidth="0.7" opacity="0.11" className={birthday ? 'sky__lines is-birthday' : 'sky__lines'} />
          {birthday && PLANETS.map((p) => (
            <g key={p.nom} className={`planet planet--${p.nom.toLowerCase()}`} transform={`translate(${p.x},${p.y})`}>
              <g className="planet__in">
                <circle r={p.nom === 'Jupiter' ? 26 : 17} fill="url(#halo-planet)" />
                <circle r={p.nom === 'Jupiter' ? 5.5 : 3.8} fill={p.nom === 'Jupiter' ? '#FFF6E0' : '#FF9A5C'} />
                <text y={p.nom === 'Jupiter' ? 24 : 21} textAnchor="middle" className="sky__village">{p.nom}</text>
              </g>
            </g>
          ))}
          {HILLS.map((d, i) => <path key={i} d={d} fill={HILL_COLORS[i]} />)}
          {HOMES.map((h, i) => <circle key={i} cx={h.x.toFixed(1)} cy={h.y.toFixed(1)} r="0.9" fill="#ffd9a0" opacity="0.55" />)}
          {lights.map((l, i) => (
            <g key={i} className="sky__signal" transform={`translate(${l.x.toFixed(1)},${l.y.toFixed(1)})`}>
              <circle r="5" fill="#FFD700" opacity="0.2" />
              <circle r="1.7" fill="#FFE680" />
            </g>
          ))}
          {VILLAGES.filter((v) => NAMED.includes(v.nom)).map((v) => (
            // Saint-André est juste sous le sommet : son nom va à gauche, hors des lumières dorées
            v.nom === 'Saint-André-la-Côte'
              ? <text key={v.nom} x={v.x - 20} y={v.y + 12} textAnchor="end" className="sky__village">{v.nom}</text>
              : <text key={v.nom} x={v.x} y={v.y + 17} textAnchor="middle" className={`sky__village${SMALL.includes(v.nom) ? ' sky__village--small' : ''}`}>{v.nom}</text>
          ))}
          <g className="sky__summit" transform={`translate(${SIGNAL_X},${SIGNAL_Y})`} onClick={onSummit}>
            <path d="M0,0 V-16" stroke="#fff" strokeWidth="1.6" />
            <circle cy="-18" r="3.2" fill="#FFD700" />
            <text y="-29" textAnchor="middle" className="sky__place">Signal de Saint-André, 934 m</text>
          </g>
        </g>

        {stars.map((star, i) => {
          const { id, race, x, y, s, lit } = star
          return (
            <g
              key={id}
              className={`star${lit ? ' star--lit' : ''}${race?.isDream ? ' star--dream' : ''}${race ? '' : ' star--gift'}`}
              transform={`translate(${x.toFixed(1)},${y.toFixed(1)})`}
              role="button"
              data-star={id}
              tabIndex={id === currentId ? 0 : -1}
              aria-label={starText(star).join(', ')}
              onClick={() => onSelect(star)}
              onKeyDown={(e) => onKey(e, i)}
              onMouseEnter={() => { setShownId(id); setKeyboard(false) }}
              onMouseLeave={() => setShownId(null)}
              onFocus={(e) => {
                setCurrentId(id)
                if (e.currentTarget.matches(':focus-visible')) { setShownId(id); setKeyboard(true) }
              }}
              onBlur={() => { setShownId(null); setKeyboard(false) }}
            >
              <circle className="star__hit" r={Math.max(13, 13 * s)} fill="transparent" />
              {lit && <circle className="star__halo" r={26 * s} fill={race ? 'url(#halo)' : 'url(#halo-gift)'} />}
              <path className="star__shape" d={race ? STAR : SPARK} transform={`scale(${s.toFixed(2)})`} />
              <g className="star__ring"><circle r={9 + 9 * s} fill="none" stroke="#fff" strokeWidth="2.5" /></g>
            </g>
          )
        })}

        {shown && <StarLabel star={shown} />}
      </svg>
    </div>
      <button type="button" className="sky__slide sky__slide--left" onClick={() => slide(-1)} aria-label="Voir le ciel à gauche">‹</button>
      <button type="button" className="sky__slide sky__slide--right" onClick={() => slide(1)} aria-label="Voir le ciel à droite">›</button>
      {/* La date sans dire pourquoi : l'anniversaire de Dom est gardé pour le 23 mai */}
      {birthday
        ? <p className="sky__date sky__date--birthday"><strong>Joyeux anniversaire Dom.</strong> <span>Ce soir à 23 h 30, Jupiter brille au-dessus du Signal.</span></p>
        : <p className="sky__date">Le ciel vu de Taluyers, le 23 mai 2027 à 23 h 30</p>}
      <ul className="sky__legend" role="list">
        <li><svg viewBox="-11 -11 22 22" aria-hidden="true"><path d={STAR} fill="#FFD700" /></svg>Une course de Dom</li>
        <li><svg viewBox="-11 -11 22 22" aria-hidden="true"><path d={SPARK} fill="#FF9EC4" /></svg>Une étoile dédiée</li>
      </ul>
      <p id="sky-help" className={keyboard ? 'sky__help is-visible' : 'sky__help'}>
        Flèches gauche et droite : changer d'étoile. Entrée : ouvrir l'étoile.
      </p>
    </div>
  )
}

function starText({ race, lit, dedie, prenom }) {
  if (!race) return [`Pour ${dedie}`, `étoile allumée par ${prenom}`]
  return [race.name, `${race.isDream ? 'le rêve de Dom, ' : ''}${race.distance_km} km, ${lit ? 'rallumée' : 'encore éteinte'}`]
}

function StarLabel({ star }) {
  const { x, y, s } = star
  const [title, sub] = starText(star)
  const w = Math.max(title.length * 8.1, sub.length * 6.6) + 26
  const left = Math.min(Math.max(x - w / 2, 6), W - w - 6)
  const top = y - 72 - 6 * s < 6 ? y + 22 + 8 * s : y - 66 - 6 * s
  return (
    <g aria-hidden="true" pointerEvents="none" transform={`translate(${left.toFixed(1)},${top.toFixed(1)})`}>
      <rect width={w} height="48" rx="8" fill="#fff" />
      <text x={w / 2} y="20" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1D2B52">{title}</text>
      <text x={w / 2} y="37" textAnchor="middle" fontSize="12" fill="#1D2B52">{sub}</text>
    </g>
  )
}
