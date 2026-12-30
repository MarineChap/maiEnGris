import { useState, useEffect, useCallback } from 'react'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import SiteHeader from './components/layout/SiteHeader'
import HeroSection from './components/layout/HeroSection'
import SiteFooter from './components/layout/SiteFooter'
import RaceMountainPath from './components/RaceMountainPath'
import AddKmModal from './components/layout/AddKmModal'
import UpdateBanner from './components/layout/UpdateBanner'
import AllKmsPage from './components/AllKmsPage'
import { RACES, CURRENT_KM, FINAL_PEAK_KM, DONATION_URL } from './data/races'
import { getAlvarumAmount, refreshAlvarum, getStats, getRecentContributions } from './services/contributions'

const POLL_MS = 60_000

// initial : totaux lus pendant la construction du site (voir scripts/prerender.mjs)
export default function App({ initial }) {
  const [showAddKm, setShowAddKm] = useState(false)
  const [showAllKms, setShowAllKms] = useState(false)
  const [totalDonations, setTotalDonations] = useState(initial?.amount ?? null)
  const [dbKm, setDbKm] = useState(initial?.totalKm ?? 0)
  const [contributions, setContributions] = useState([])
  const [contributionsCount, setContributionsCount] = useState(initial?.count ?? 0)
  const fetchAll = useCallback(async () => {
    try {
      const { totalKm, count } = await getStats()
      setDbKm(totalKm)
      setContributionsCount(count)
      const recent = await getRecentContributions(15)
      setContributions(recent)
    } catch (err) {
      console.error('[mai-en-gris] Erreur chargement:', err)
    }
  }, [])

  // Chargement initial + polling
  useEffect(() => {
    fetchAll()
    const id = setInterval(fetchAll, POLL_MS)
    return () => clearInterval(id)
  }, [fetchAll])

  // Montant Alvarum : le dernier connu tout de suite, puis le vrai. Relu chaque minute,
  // et dès que la personne revient sur l'onglet, par exemple après son don
  useEffect(() => {
    const show = (amount) => { if (amount) setTotalDonations(amount) }
    const refresh = () => { if (!document.hidden) refreshAlvarum().then((a) => show(a?.amount)) }
    getAlvarumAmount().then(show).finally(refresh)
    const id = setInterval(refresh, POLL_MS)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  function handleSuccess(contribution) {
    // Mise à jour optimiste immédiate
    setDbKm(prev => prev + contribution.km)
    setContributions(prev => [{
      id: `optimistic-${Date.now()}`,
      created_at: new Date().toISOString(),
      prenom: contribution.prenom,
      km: contribution.km,
      message: contribution.message,
    }, ...prev].slice(0, 15))
    setContributionsCount(prev => prev + 1)
  }

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#contenu">Aller au contenu</a>
      <SiteHeader />
      <UpdateBanner />
      <main id="contenu" tabIndex={-1}>
        <HeroSection />
        <RaceMountainPath
          races={RACES}
          currentKm={CURRENT_KM}
          dbKm={dbKm}
          contributions={contributions}
          contributionsCount={contributionsCount}
          finalPeakKm={FINAL_PEAK_KM}
          totalDonations={totalDonations}
          onDonate={DONATION_URL}
          onAddKm={() => setShowAddKm(true)}
          onSeeAll={() => setShowAllKms(true)}
        />
      </main>
      <SiteFooter />

      <AnimatePresence>
        {showAddKm && (
          <AddKmModal
            key="add-km-modal"
            onClose={() => setShowAddKm(false)}
            onSuccess={handleSuccess}
          />
        )}
        {showAllKms && (
          <AllKmsPage
            key="all-kms-page"
            races={RACES}
            onClose={() => setShowAllKms(false)}
          />
        )}
      </AnimatePresence>
    </MotionConfig>
  )
}
