import '../../styles/layout.css'
import { LEGAL_URL, tr } from '../../lib/lang'

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <p className="site-footer__main">
        © 2026 Mai en Gris — {tr("Les dons sont directement collectés par l'association", 'Donations are collected directly by the charity')} Des Étoiles Dans La Mer - Vaincre Le Glioblastome
      </p>
      <p className="site-footer__note">
        {tr('Site non-officiel, créé avec ♥ en hommage.', 'Unofficial site, created with ♥ in tribute.')}{' '}
        <a href={LEGAL_URL}>{tr('Mentions légales et données personnelles', 'Legal notice and personal data')}</a>
      </p>
    </footer>
  )
}
