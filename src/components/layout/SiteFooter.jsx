import '../../styles/layout.css'

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <p className="site-footer__main">
        © 2026 Mai en Gris — Les dons sont directement collectés par l'association Des Étoiles Dans La Mer - Vaincre Le Glioblastome
      </p>
      <p className="site-footer__note">
        Site non-officiel, créé avec ♥ en hommage.{' '}
        <a href="/mentions-legales.html">Mentions légales et données personnelles</a>
      </p>
    </footer>
  )
}
