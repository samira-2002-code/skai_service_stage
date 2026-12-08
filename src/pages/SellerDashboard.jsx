import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../services/api'
import './Workspace.css'

function SellerDashboard() {
  const [state, setState] = useState({ loading: true, data: null, error: '' })

  useEffect(() => {
    let active = true
    apiRequest('/api/v1/seller/dashboard')
      .then((response) => {
        if (active) setState({ loading: false, data: response.data, error: '' })
      })
      .catch((error) => {
        if (active) setState({ loading: false, data: null, error: error.message })
      })
    return () => { active = false }
  }, [])

  if (state.loading) return <p role="status">Chargement du tableau de bord…</p>
  if (state.error) return <p className="workspace-error" role="alert">{state.error}</p>

  const counts = state.data.listings
  return (
    <section className="workspace-grid" aria-label="Statistiques vendeur">
      <article className="workspace-stat"><span>Annonces au total</span><strong>{counts.total}</strong></article>
      <article className="workspace-stat"><span>En attente de validation</span><strong>{counts.pending}</strong></article>
      <article className="workspace-stat"><span>En ligne</span><strong>{counts.active}</strong></article>
      <article className="workspace-stat"><span>Messages non lus</span><strong>{state.data.new_contacts}</strong></article>
      <div className="workspace-panel">
        <h2>Gérez votre activité</h2>
        <p className="workspace-muted">Les annonces sont vérifiées avant leur publication. Consultez le statut et les retours de modération depuis votre espace.</p>
        <Link className="workspace-button" to="/seller/listings">Gérer mes annonces</Link>
      </div>
    </section>
  )
}

export default SellerDashboard
