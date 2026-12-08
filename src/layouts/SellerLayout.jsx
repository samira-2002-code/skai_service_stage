import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import '../pages/Workspace.css'

function SellerLayout() {
  const { logout, user } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <div className="workspace container">
      <header className="workspace-header">
        <div><span className="workspace-eyebrow">Espace vendeur</span><h1>{user?.shop?.name || 'Ma boutique'}</h1></div>
        <Link to={`/shops/${user?.shop?.slug || ''}`} className="workspace-public-link">Voir la boutique publique</Link>
      </header>
      <nav className="workspace-nav" aria-label="Navigation vendeur">
        <NavLink to="/seller/dashboard">Tableau de bord</NavLink>
        <NavLink to="/seller/shop">Boutique</NavLink>
        <NavLink to="/seller/listings">Annonces</NavLink>
        <NavLink to="/seller/contacts">Messages acheteurs</NavLink>
        <button type="button" onClick={handleLogout}>Déconnexion</button>
      </nav>
      {error && <p className="workspace-error" role="alert">{error}</p>}
      <Outlet />
    </div>
  )
}

export default SellerLayout
