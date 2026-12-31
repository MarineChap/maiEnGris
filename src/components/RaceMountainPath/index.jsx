import { useState, useEffect, useRef } from 'react'
import { AnimatePresence } from 'framer-motion'
import StatsHeader from './StatsHeader'
import MountainSVG from './MountainSVG'
import MilestoneModal from './MilestoneModal'
import ConfettiEffect from './ConfettiEffect'
import RecentWalks from './RecentWalks'
import RaceList from './RaceList'
import '../../styles/RaceMountainPath.css'
import { tr } from '../../lib/lang'

export default function RaceMountainPath({ races, currentKm: baseKm, dbKm, contributions, contributionsCount, finalPeakKm, totalDonations, onDonate, onAddKm, onSeeAll }) {
  const [selectedRace, setSelectedRace] = useState(null)
  const [celebratingId, setCelebratingId] = useState(null)
  const prevKmRef = useRef(baseKm)

  const currentKm = baseKm + dbKm

  // Détecte les franchissements d'étapes pour déclencher les confettis
  useEffect(() => {
    const prev = prevKmRef.current
    if (prev === currentKm) return
    for (const race of races) {
      if (prev < race.cumulativeKm && currentKm >= race.cumulativeKm) {
        setCelebratingId(race.id)
        setTimeout(() => setCelebratingId(null), 2800)
        break
      }
    }
    prevKmRef.current = currentKm
  }, [currentKm, races])

  function getMilestoneState(race) {
    if (currentKm >= race.cumulativeKm) return 'completed'
    const nextRace = races.find((r) => r.cumulativeKm > currentKm)
    if (nextRace && race.id === nextRace.id) return 'active'
    return 'locked'
  }

  const nextRace = races.find((r) => r.cumulativeKm > currentKm) ?? null

  return (
    <div className="rmp-container">
      <StatsHeader
        currentKm={currentKm}
        finalPeakKm={finalPeakKm}
        totalDonations={totalDonations}
        nextRace={nextRace}
        onDonate={onDonate}
        onAddKm={onAddKm}
      />

      <h2 className="sr-only">{tr('Le parcours', 'The route')}</h2>
      <div className="rmp-svg-wrapper">
        <MountainSVG
          races={races}
          currentKm={currentKm}
          finalPeakKm={finalPeakKm}
          getMilestoneState={getMilestoneState}
          onMilestoneClick={setSelectedRace}
          nextRace={nextRace}
        />
        {celebratingId && <ConfettiEffect key={celebratingId} />}

        <RecentWalks contributions={contributions} totalCount={contributionsCount} onSeeAll={onSeeAll} />
      </div>

      <RaceList races={races} onSelect={setSelectedRace} />

      <AnimatePresence>
        {selectedRace && (
          <MilestoneModal
            key="race-modal"
            race={selectedRace}
            races={races}
            onNavigate={setSelectedRace}
            onClose={() => setSelectedRace(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
