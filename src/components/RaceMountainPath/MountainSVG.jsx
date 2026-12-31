import { useRef, useState, useEffect, useLayoutEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import MilestoneMarker from './MilestoneMarker'
import BirthdayStars from './BirthdayStars'
import { LOCALE, tr } from '../../lib/lang'

// The mountain path — ascends from bottom-left to the summit (top-right)
const MOUNTAIN_PATH_D =
  'M 0,450 C 60,440 100,380 160,320 C 210,270 240,300 290,280 ' +
  'C 340,260 360,200 420,180 C 465,165 510,195 560,195 ' +
  'C 610,195 640,140 700,120 C 750,105 760,150 800,130 ' +
  'C 830,115 845,90 880,70 C 910,55 960,45 1000,40'

// Mountain silhouette fill (same path closed to the bottom)
const MOUNTAIN_FILL_D = MOUNTAIN_PATH_D + ' L 1000,460 L 0,460 Z'

// Frieze zone constants (SVG user units, below mountain fill at y=460)
const DIVIDER_Y  = 466   // thin horizontal separator line
const TICK_END_Y = 476   // bottom of tick marks
const BRACKET_Y  = 476   // horizontal bracket connecting multi-race year ticks
const LABEL_Y    = 492   // year text baseline

const FONT = 'var(--font-primary)'

export default function MountainSVG({
  races,
  currentKm,
  finalPeakKm,
  getMilestoneState,
  onMilestoneClick,
  nextRace,
}) {
  const pathRef = useRef(null)        // plain <path> for measurement
  const svgRef = useRef(null)         // SVG root for coordinate transforms
  const containerRef = useRef(null)   // scroll container for mobile auto-scroll
  const activeGroupRef = useRef(null) // the active marker DOM node
  const [markerPositions, setMarkerPositions] = useState([])
  const [runnerPos, setRunnerPos] = useState({ x: 0, y: 450 })

  // Échap masque le nom affiché au survol ; il revient au survol suivant
  const [labelsOff, setLabelsOff] = useState(false)
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setLabelsOff(true) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const progress = Math.min(currentKm / finalPeakKm, 1)

  // Clavier : Tab arrive sur une seule étoile, les flèches passent de l'une à l'autre
  const [currentId, setCurrentId] = useState(races[0]?.id)
  const [focusedId, setFocusedId] = useState(null)

  function handleStarKey(e, race) {
    const i = races.indexOf(race)
    const target = {
      ArrowRight: races[i + 1],
      ArrowUp: races[i + 1],
      ArrowLeft: races[i - 1],
      ArrowDown: races[i - 1],
      Home: races[0],
      End: races.at(-1),
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onMilestoneClick(race)
    } else if (e.key in target) {
      e.preventDefault()
      const next = target[e.key]
      if (next) svgRef.current.querySelector(`[data-race="${next.id}"]`)?.focus()
    }
  }

  // Find the nearest marker to the click point (SVG coordinates)
  // This avoids z-order issues where overlapping hit circles intercept the wrong click
  function handleSVGClick(e) {
    e.stopPropagation()
    const svg = svgRef.current
    if (!svg || markerPositions.length === 0) return

    // Clic envoyé par un lecteur d'écran : pas de position de souris
    if (e.detail === 0) {
      const id = e.target.closest('[data-race]')?.getAttribute('data-race')
      const race = races.find((r) => r.id === id)
      if (race) onMilestoneClick(race)
      return
    }

    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const svgPt = pt.matrixTransform(svg.getScreenCTM().inverse())

    let nearest = null
    let minDist = Infinity
    for (const pos of markerPositions) {
      const d = Math.hypot(pos.x - svgPt.x, pos.y - svgPt.y)
      if (d < 10 && d < minDist) {
        minDist = d
        nearest = pos
      }
    }

    if (nearest) {
      const race = races.find((r) => r.id === nearest.id)
      if (race) onMilestoneClick(race)
    }
  }

  // Compute marker positions once the SVG path is in the DOM
  useLayoutEffect(() => {
    if (!pathRef.current) return
    const totalLen = pathRef.current.getTotalLength()
    if (totalLen <= 0) return

    const positions = races.map((race) => {
      const pct = race.cumulativeKm / finalPeakKm
      const pt = pathRef.current.getPointAtLength(pct * totalLen)
      return { id: race.id, x: pt.x, y: pt.y }
    })
    setMarkerPositions(positions)
  }, [races, finalPeakKm])

  // Compute runner position separately
  useLayoutEffect(() => {
    if (!pathRef.current) return
    const totalLen = pathRef.current.getTotalLength()
    if (totalLen <= 0) return

    const runnerPt = pathRef.current.getPointAtLength(progress * totalLen)
    setRunnerPos({ x: runnerPt.x, y: runnerPt.y })
  }, [progress])


  // Center scroll on the active race (mobile only)
  useLayoutEffect(() => {
    if (markerPositions.length === 0 || !nextRace) return
    const container = containerRef.current
    if (!container || container.scrollWidth <= container.clientWidth) return
    const activePos = markerPositions.find((pos) => pos.id === nextRace.id)
    if (!activePos) return
    // viewBox starts at x=-5, SVG is 1035px wide → pixelX = svgX + 5
    container.scrollLeft = activePos.x + 5 - container.clientWidth / 2
  }, [markerPositions, nextRace])

  // Group marker x positions by year for the frieze
  const yearGroups = useMemo(() => {
    if (markerPositions.length === 0) return []

    const map = {}
    markerPositions.forEach((pos) => {
      const race = races.find((r) => r.id === pos.id)
      if (!race) return
      const year = race.date.slice(0, 4)
      if (!map[year]) map[year] = { year, xs: [], completedCount: 0, total: 0 }
      map[year].xs.push(pos.x)
      map[year].total++
      if (currentKm >= race.cumulativeKm) map[year].completedCount++
    })

    return Object.values(map)
      .map((g) => {
        const sorted = [...g.xs].sort((a, b) => a - b)
        return {
          year: g.year,
          xs: sorted,
          xMin: sorted[0],
          xMax: sorted[sorted.length - 1],
          xCenter: sorted.reduce((a, b) => a + b, 0) / sorted.length,
          status:
            g.completedCount === g.total ? 'completed' :
            g.completedCount > 0        ? 'partial'   : 'locked',
        }
      })
      .sort((a, b) => Number(a.year) - Number(b.year))
  }, [markerPositions, races, currentKm])

  return (
    <div className={`mountain-container${labelsOff ? ' labels-off' : ''}`} ref={containerRef}>
      <svg
        ref={svgRef}
        viewBox="-5 -20 1035 535"
        xmlns="http://www.w3.org/2000/svg"
        className="mountain-svg"
        role="toolbar"
        aria-label={tr('Le parcours de Dominique : une étoile par course', "Dominique's route: one star per race")}
        aria-describedby="star-help"
        onMouseOver={(e) => { if (labelsOff && !e.target.closest('.milestone-g')) setLabelsOff(false) }}
        onClickCapture={handleSVGClick}
      >
        <defs>
          {/* Sky gradient background */}
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D6F0FB" />
            <stop offset="100%" stopColor="#F4F7F6" />
          </linearGradient>

          {/* Summit haze / altitude glow */}
          <radialGradient id="summitHaze" cx="90%" cy="15%" r="40%">
            <stop offset="0%" stopColor="white" stopOpacity="0.55" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>

          {/* Glow filter for active/completed markers */}
          <filter id="markerGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          {/* Golden glow filter for the dream race marker */}
          <filter id="dreamGlow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Pattern for mountain texture */}
          <pattern id="mountainPattern" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
            <path d="M0 100 L50 0 L100 100 Z" fill="rgba(29, 43, 82, 0.03)" />
          </pattern>

          {/* Soft glow for birthday stars */}
          <filter id="starGlow" x="-300%" y="-300%" width="700%" height="700%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3.5" result="glow" />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g aria-hidden="true">
        {/* Sky — extended to cover frieze zone */}
        <rect x="-5" y="-20" width="1035" height="535" fill="url(#skyGrad)" />

        {/* Birthday stars — rendered just above sky, below mountain and labels */}
        <BirthdayStars runnerX={runnerPos.x} />

        {/* Mountain silhouette fill */}
        <path d={MOUNTAIN_FILL_D} fill="rgba(29, 43, 82, 0.07)" />
        <path d={MOUNTAIN_FILL_D} fill="url(#mountainPattern)" />

        {/* Background (locked) path — also used for measurement */}
        <path
          ref={pathRef}
          d={MOUNTAIN_PATH_D}
          stroke="var(--color-locked)"
          strokeWidth={6}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Progress path — animated sky blue */}
        <motion.path
          d={MOUNTAIN_PATH_D}
          stroke="var(--color-sky)"
          strokeWidth={6}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: progress }}
          transition={{ duration: 1.4, ease: [0.25, 0.46, 0.45, 0.94] }}
        />

        {/* Current position indicator */}
        <motion.g
          animate={{ x: runnerPos.x, y: runnerPos.y }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        >
          <motion.circle r={16} fill="transparent" stroke="var(--color-sky)" strokeWidth={2}
            opacity={0.5}
            animate={{ scale: [1, 1.8, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2, repeat: 1, ease: 'easeInOut' }} />
          <circle r={12} fill="var(--color-white)" filter="url(#markerGlow)" />
          <motion.circle r={10} fill="var(--color-sky)" stroke="var(--color-white)" strokeWidth={2}
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 1.2, repeat: 2, ease: 'easeInOut' }} />
          {nextRace && (() => {
            const remaining = (nextRace.cumulativeKm - currentKm).toLocaleString(LOCALE)
            const anchor = runnerPos.x < 120 ? 'start' : runnerPos.x > 880 ? 'end' : 'middle'
            const above = runnerPos.y > 100
            return (
              <g>
                <line x1={0} y1={above ? -12 : 12} x2={0} y2={above ? -28 : 28}
                  stroke="var(--color-navy)" strokeWidth={1} opacity={0.6} />
                <text y={above ? -48 : 38} textAnchor={anchor}
                  fill="var(--color-navy)" fontSize={10} fontWeight="700"
                  fontFamily={FONT}>
                  {nextRace.name}
                </text>
                <text y={above ? -34 : 52} textAnchor={anchor}
                  fill="var(--color-navy)" fontSize={9} fontWeight="800"
                  fontFamily={FONT}
                  style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {tr(`Plus que ${remaining} km !`, `Only ${remaining} km to go!`)}
                </text>
              </g>
            )
          })()}
        </motion.g>

        {/* Summit altitude haze overlay */}
        <rect x="-5" y="-20" width="1035" height="535" fill="url(#summitHaze)" />


        </g>

        {/* Milestone markers — two passes so labels always render above all dots.
            Clicks are handled at SVG level (onClickCapture) so z-order doesn't affect them. */}
        {markerPositions.map((pos) => {
          const race = races.find((r) => r.id === pos.id)
          if (!race) return null
          const state = getMilestoneState(race)
          return (
            <MilestoneMarker
              key={pos.id}
              x={pos.x}
              y={pos.y}
              race={race}
              state={state}
              currentKm={currentKm}
              onClick={() => {}}
              isActiveRef={state === 'active' ? activeGroupRef : null}
              mode="dot"
              buttonProps={{
                role: 'button',
                tabIndex: race.id === currentId ? 0 : -1,
                'data-race': race.id,
                'aria-label': race.isDream
                  ? `${race.name}, ${tr('le rêve de Dom', "Dom's dream")}, ${race.distance_km} km`
                  : `${race.name}, ${race.date.slice(0, 4)}, ${race.distance_km} km`,
                onKeyDown: (e) => handleStarKey(e, race),
                onFocus: (e) => {
                  setCurrentId(race.id)
                  setLabelsOff(false)
                  if (e.currentTarget.matches(':focus-visible')) setFocusedId(race.id)
                },
                onBlur: () => setFocusedId(null),
              }}
            />
          )
        })}
        <g aria-hidden="true">
        {markerPositions.map((pos) => {
          const race = races.find((r) => r.id === pos.id)
          if (!race) return null
          const state = getMilestoneState(race)
          return (
            <MilestoneMarker
              key={`label-${pos.id}`}
              x={pos.x}
              y={pos.y}
              race={race}
              state={state}
              currentKm={currentKm}
              onClick={() => {}}
              isActiveRef={null}
              mode="label"
              focused={race.id === focusedId}
            />
          )
        })}

        {/* ─── Year Frieze ──────────────────────────────────────────── */}

        {/* Thin separator line */}
        <line
          x1="-5" y1={DIVIDER_Y}
          x2="1030" y2={DIVIDER_Y}
          stroke="rgba(29, 43, 82, 0.1)"
          strokeWidth="1"
        />

        {yearGroups.map((g) => {
          const isLocked    = g.status === 'locked'
          const isCompleted = g.status === 'completed'
          const tickColor   = isLocked ? 'var(--color-locked)' : 'var(--color-sky)'
          const textFill    = isLocked ? 'var(--color-locked-text)' : 'var(--color-navy)'
          const textOpacity = g.status === 'partial' ? 0.65 : 1

          return (
            <g key={g.year}>
              {/* Tick mark for each individual race of this year */}
              {g.xs.map((x, i) => (
                <line
                  key={i}
                  x1={x} y1={DIVIDER_Y}
                  x2={x} y2={TICK_END_Y}
                  stroke={tickColor}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              ))}

              {/* Horizontal bracket connecting multi-race years */}
              {g.xs.length > 1 && (
                <line
                  x1={g.xMin} y1={BRACKET_Y}
                  x2={g.xMax} y2={BRACKET_Y}
                  stroke={tickColor}
                  strokeWidth="1"
                  opacity="0.45"
                />
              )}

              {/* Year label anchored to the first race of the group */}
              <text
                x={g.xMin}
                y={LABEL_Y}
                textAnchor="middle"
                fontSize="8.5"
                fontWeight={isCompleted ? '700' : '600'}
                fontFamily={FONT}
                fontStyle="italic"
                fill={textFill}
                opacity={textOpacity}
                letterSpacing="0.04em"
                transform={`rotate(-55, ${g.xMin}, ${LABEL_Y})`}
              >
                {g.year}
              </text>
            </g>
          )
        })}
        </g>
      </svg>
      <p id="star-help" className={`star-help${focusedId ? ' is-visible' : ''}`}>
        {tr("Flèches gauche et droite : changer d'étoile. Entrée : ouvrir la course.", 'Left and right arrows: change star. Enter: open the race.')}
      </p>
    </div>
  )
}
