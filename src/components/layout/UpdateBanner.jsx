import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import '../../styles/UpdateBanner.css'

const CURRENT_VERSION = 'v3'

export default function UpdateBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem('app_version')
    if (!stored || stored !== CURRENT_VERSION) {
      setVisible(true)
    }
  }, [])

  function dismiss() {
    localStorage.setItem('app_version', CURRENT_VERSION)
    setVisible(false)
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          aria-label="Nouveauté"
          className="update-banner"
          initial={{ opacity: 0, y: -32 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -32 }}
          transition={{ type: 'spring', damping: 22, stiffness: 280 }}
        >
          <span className="update-banner__icon" aria-hidden="true">🗺️</span>
          <p className="update-banner__text">
            <strong>Nouveauté —</strong> Les sorties d'entraînement de Dom sont maintenant visibles dans chaque étape, depuis 2015&nbsp;!
          </p>
          <button
            className="update-banner__close"
            onClick={dismiss}
            aria-label="Fermer"
          >
            ×
          </button>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
