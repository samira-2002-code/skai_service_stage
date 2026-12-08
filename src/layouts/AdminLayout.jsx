import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import '../pages/Workspace.css'

function AdminLayout() {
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
        <div><span className="workspace-eyebrow">Administration</span><h1>Bonjour, {user?.name}</h1></div>
      </header>
      <nav className="workspace-nav" aria-label="Navigation administration">
        <NavLink to="/admin/dashboard">Vue générale</NavLink>
        <NavLink to="/admin/users">Comptes</NavLink>
        <NavLink to="/admin/listings">Annonces</NavLink>
        <NavLink to="/admin/categories">Catégories</NavLink>
        <NavLink to="/admin/reports">Signalements</NavLink>
        <button type="button" onClick={handleLogout}>Déconnexion</button>
      </nav>
      {error && <p className="workspace-error" role="alert">{error}</p>}
      <Outlet />
    </div>
  )
}

export default AdminLayout
