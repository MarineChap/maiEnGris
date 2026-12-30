// Aperçu local de l'édition 2027. Cette page n'est pas dans le site publié
// (seul index.html est construit) et n'utilise pas la base de données.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../styles/theme.css'
import './edition2027.css'
import App2027 from './App2027'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App2027 />
  </StrictMode>,
)
