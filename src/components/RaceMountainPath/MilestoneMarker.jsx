import { useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { LOCALE, tr } from '../../lib/lang'

function computeStarPoints(outerR, innerR, numPoints) {
  return Array.from({ length: numPoints * 2 }, (_, i) => {
    const angle = (Math.PI / numPoints) * i - Math.PI / 2
    const r = i % 2 === 0 ? outerR : innerR
    return `${(Math.cos(angle) * r).toFixed(2)},${(Math.sin(angle) * r).toFixed(2)}`
  }).join(' ')
}

const STAR_POINTS = computeStarPoints(9, 4, 5)
const DREAM_STAR_POINTS = computeStarPoints(6, 2.5, 5)

// Split long names at a space near the midpoint
function splitName(name) {
  if (name.length <= 22) return [name, null]
  const mid = Math.floor(name.length / 2)
  for (let r = 0; r <= mid; r++) {
    if (name[mid + r] === ' ') return [name.slice(0, mid + r), name.slice(mid + r + 1)]
    if (mid - r >= 0 && name[mid - r] === ' ') return [name.slice(0, mid - r), name.slice(mid - r + 1)]
  }
  return [name, null]
}

function FocusRing({ r }) {
  return (
    <g className="milestone-ring">
      <circle r={r} fill="none" stroke="white" strokeWidth={6} />
      <circle r={r} fill="none" stroke="var(--color-navy)" strokeWidth={3} />
    </g>
  )
}

export default function MilestoneMarker({
  x,
  y,
  race,
  state,
  currentKm,
  onClick,
  isActiveRef,
  mode = 'all', // 'dot' | 'label' | 'all'
  focused = false, // étoile sélectionnée au clavier : son nom reste affiché
  buttonProps,     // rend l'étoile utilisable au clavier (couche des points)
}) {
  const groupRef = useRef(null)

  useEffect(() => {
    if (state === 'active' && groupRef.current && isActiveRef) {
      isActiveRef.current = groupRef.current
    }
  }, [state, isActiveRef])

  const textAnchor = x < 120 ? 'start' : x > 880 ? 'end' : 'middle'

  // Label goes below near the summit (low y) to avoid going off the top edge
  const labelOffset = y < 100 ? 48 : -48
  const isTop = labelOffset < 0
  const connectorEnd = isTop ? -10 : 10
  const connectorLabelEdge = labelOffset + (isTop ? 10 : -4)

  const [line1, line2] = splitName(race.name)
  const textY = isTop ? labelOffset - (line2 ? 5 : 0) : labelOffset + 4

  const showDot = mode === 'all' || mode === 'dot'
  const showLabel = mode === 'all' || mode === 'label'

  // ── Dream race: objectif ultime ──────────────────────────────────────
  if (race.isDream) {
    return (
      <motion.g
        ref={groupRef}
        {...buttonProps}
        className={`milestone-g${focused ? ' is-focused' : ''}`}
        style={{ x, y, cursor: 'pointer' }}
        onClick={onClick}
        whileHover={{ scale: 1.08 }}
        initial={false}
        transition={{ duration: 0 }}
      >
        {showDot && <FocusRing r={18} />}
        {showDot && (
          <>
            {/* Outer slow pulse ring */}
            <motion.circle r={28} fill="transparent" stroke="#FFD700" strokeWidth={1}
              opacity={0.2}
              animate={{ scale: [1, 1.9, 1], opacity: [0.2, 0, 0.2] }}
              transition={{ duration: 4.5, ease: 'easeInOut' }} />

            {/* Mid pulse ring */}
            <motion.circle r={19} fill="transparent" stroke="#FFD700" strokeWidth={1.5}
              opacity={0.45}
              animate={{ scale: [1, 1.55, 1], opacity: [0.45, 0.05, 0.45] }}
              transition={{ duration: 3.5, ease: 'easeInOut', delay: 1.1 }} />

            {/* Active boost ring */}
            {state === 'active' && (
              <motion.circle r={14} fill="transparent" stroke="#FFD700" strokeWidth={2}
                opacity={0.7}
                animate={{ scale: [1, 1.35, 1], opacity: [0.7, 0.2, 0.7] }}
                transition={{ duration: 1.8, repeat: 1, ease: 'easeInOut' }} />
            )}

            {/* Hit area */}
            <circle r={14} fill="transparent" />

            {/* Glow halo */}
            <circle r={13} fill="white" filter="url(#dreamGlow)" />

            {/* Golden orb */}
            <circle r={11} fill={state === 'completed' ? '#FFD700' : '#FFB300'} />

            {/* Rotating inner star */}
            <motion.polygon
              points={DREAM_STAR_POINTS}
              fill="white"
              opacity={0.9}
              animate={{ rotate: 360 }}
              transition={{ duration: 4.5, ease: 'easeOut' }}
            />
          </>
        )}

        {showLabel && (
          <g>
            {/* Connector going upward from dot to label */}
            <line x1={0} y1={-12} x2={0} y2={-42}
              stroke="#FFD700" strokeWidth={1} opacity={0.7} />

            {/* Subtitle — topmost */}
            <text y={line2 ? -44 : -36} textAnchor={textAnchor}
              fill="#B8860B" fontSize={8} fontStyle="italic"
              fontFamily="var(--font-primary)">
              {tr('— le rêve de Dom —', "— Dom's dream —")}
            </text>

            {/* Race name — above the dot */}
            {line2 ? (
              <>
                <text y={-30} textAnchor={textAnchor}
                  fill="var(--color-navy)" fontSize={10} fontWeight="800"
                  fontFamily="var(--font-primary)"
                  style={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  {line1}
                </text>
                <text y={-18} textAnchor={textAnchor}
                  fill="var(--color-navy)" fontSize={10} fontWeight="800"
                  fontFamily="var(--font-primary)"
                  style={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  {line2}
                </text>
              </>
            ) : (
              <text y={-24} textAnchor={textAnchor}
                fill="var(--color-navy)" fontSize={10} fontWeight="800"
                fontFamily="var(--font-primary)"
                style={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {line1}
              </text>
            )}

            {/* Countdown below the dot when active */}
            {state === 'active' && (
              <text y={26} textAnchor={textAnchor}
                fill="var(--color-navy)" fontSize={9} fontWeight="800"
                fontFamily="var(--font-primary)"
                style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {tr('Plus que', 'Only')} {(race.cumulativeKm - currentKm).toLocaleString(LOCALE)} {tr('km !', 'km to go!')}
              </text>
            )}
          </g>
        )}
      </motion.g>
    )
  }

  // ── Regular race markers ─────────────────────────────────────────────
  return (
    <motion.g
      ref={groupRef}
      {...buttonProps}
      className={`milestone-g${focused ? ' is-focused' : ''}`}
      style={{ x, y, cursor: 'pointer' }}
      onClick={onClick}
      whileHover={{ scale: 1.1 }}
      initial={false}
      transition={{ duration: 0 }}
    >
      {showDot && <FocusRing r={14} />}

      {/* Hit area restricted to the dot size to avoid overlapping neighbours */}
      <circle r={10} fill="transparent" />

      {state === 'locked' && (
        <>
          {showDot && (
            <circle r={8} fill="var(--color-locked)" stroke="white" strokeWidth={1.5} />
          )}
          {/* Label — visible on hover only (CSS), masqué avec Échap */}
          {showLabel && (
            <g className="milestone-label">
              {/* Zone invisible : la souris peut passer du point au nom sans le perdre */}
              <rect x={-9} width={18} y={isTop ? labelOffset : 0} height={Math.abs(labelOffset)} fill="transparent" />
              <line x1={0} y1={connectorEnd} x2={0} y2={connectorLabelEdge}
                stroke="var(--color-locked)" strokeWidth={1} strokeDasharray="2,2" opacity={0.6} />
              <text y={textY} textAnchor={textAnchor}
                fill="var(--color-locked-text)" fontSize={8} fontWeight="500"
                fontFamily="var(--font-primary)">
                <tspan x="0">{line1}</tspan>
                {line2 && <tspan x="0" dy="10">{line2}</tspan>}
              </text>
            </g>
          )}
        </>
      )}

      {state === 'active' && showDot && (
        <circle r={8} fill="var(--color-locked)" stroke="white" strokeWidth={1.5} />
      )}

      {state === 'completed' && (
        <>
          {showDot && (
            <motion.polygon points={STAR_POINTS} fill="var(--color-gold)"
              stroke="white" strokeWidth={1.5} filter="url(#markerGlow)" />
          )}
          {/* Label — visible on hover only (CSS), masqué avec Échap */}
          {showLabel && (
            <g className="milestone-label">
              {/* Zone invisible : la souris peut passer du point au nom sans le perdre */}
              <rect x={-9} width={18} y={isTop ? labelOffset : 0} height={Math.abs(labelOffset)} fill="transparent" />
              <line x1={0} y1={connectorEnd} x2={0} y2={connectorLabelEdge}
                stroke="var(--color-navy)" strokeWidth={1} opacity={0.6} />
              <text y={textY} textAnchor={textAnchor}
                fill="var(--color-navy)" fontSize={8} fontWeight="600"
                fontFamily="var(--font-primary)">
                <tspan x="0">{line1}</tspan>
                {line2 && <tspan x="0" dy="10">{line2}</tspan>}
              </text>
            </g>
          )}
        </>
      )}
    </motion.g>
  )
}
