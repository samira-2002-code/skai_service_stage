import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

function ProtectedRoute({ roles, children }) {
  const { user, ready, apiEnabled } = useAuth()
  const location = useLocation()

  if (!apiEnabled) {
    return (
      <section className="container empty-state" role="status">
        <h1>Service non configuré</h1>
        <p>Activez l’API Laravel dans le fichier .env du frontend pour accéder à cet espace.</p>
      </section>
    )
  }

  if (!ready) return <p className="container" role="status">Vérification de la session…</p>
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />

  return children
}

export default ProtectedRoute
