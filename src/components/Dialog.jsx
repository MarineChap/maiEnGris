import { useEffect, useRef } from 'react'
import '../styles/Dialog.css'

/**
 * Fenêtre modale native. Le navigateur garde la sélection dans la fenêtre ;
 * on la rend à l'élément d'origine à la fermeture.
 * L'élément marqué data-dialog-focus reçoit la sélection à l'ouverture.
 */
export default function Dialog({ labelledBy, className = '', onClose, children }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    const opener = document.activeElement
    dialog.showModal()
    dialog.querySelector('[data-dialog-focus]')?.focus()
    return () => {
      dialog.close()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      className={`app-dialog ${className}`}
      aria-labelledby={labelledBy}
      onCancel={(e) => {
        // Le sélecteur de fichier envoie aussi un évènement cancel
        if (e.target !== e.currentTarget) return
        e.preventDefault()
        onClose()
      }}
    >
      {children}
    </dialog>
  )
}
