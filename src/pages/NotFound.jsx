import { Link } from 'react-router-dom'
import './NotFound.css'

function NotFound() {
  return (
    <main className="not-found-page container">
      <span>Erreur 404</span>
      <h1>Page introuvable</h1>
      <p>La page demandée n’existe pas ou a été déplacée.</p>
      <Link to="/">Retour à l’accueil</Link>
    </main>
  )
}

export default NotFound
