import { useEffect, useState } from 'react'
import { apiRequest } from '../services/api'
import './Workspace.css'

const sectionTitles = {
  dashboard: 'Vue générale',
  users: 'Gestion des comptes',
  listings: 'Modération des annonces',
  categories: 'Gestion des catégories',
  reports: 'Signalements',
}

function AdminWorkspace({ section }) {
  const [data, setData] = useState(null)
  const [loadedFor, setLoadedFor] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [statusFilter, setStatusFilter] = useState(section === 'listings' ? 'pending' : '')
  const query = statusFilter && ['listings', 'reports'].includes(section)
    ? `?status=${encodeURIComponent(statusFilter)}`
    : ''
  const requestKey = `${section}${query}`
  const loading = loadedFor !== requestKey

  const load = async () => {
    const response = await apiRequest(`/api/v1/admin/${requestKey}`)
    const result = response.data
    setData(Array.isArray(result) ? result : result?.data || result)
  }

  useEffect(() => {
    let active = true
    apiRequest(`/api/v1/admin/${requestKey}`)
      .then((response) => {
        if (!active) return
        const result = response.data
        setData(Array.isArray(result) ? result : result?.data || result)
        setError('')
        setLoadedFor(requestKey)
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message)
          setLoadedFor(requestKey)
        }
      })
    return () => { active = false }
  }, [requestKey])

  const runAction = async (path, method, body, successMessage) => {
    setError('')
    setMessage('')
    try {
      await apiRequest(path, { method, body })
      setMessage(successMessage)
      await load()
      return true
    } catch (requestError) {
      setError(requestError.message)
      return false
    }
  }

  const createCategory = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form).entries())
    if (!values.parent_id) delete values.parent_id
    values.is_active = true
    const succeeded = await runAction('/api/v1/admin/categories', 'POST', values, 'Catégorie créée.')
    if (succeeded) form.reset()
  }

  let contents
  if (section === 'dashboard' && data) {
    const stats = [
      ['Comptes', data.users],
      ['Comptes suspendus', data.suspended_users],
      ['Annonces à valider', data.pending_listings],
      ['Annonces en ligne', data.active_listings],
      ['Signalements à traiter', data.pending_reports],
      ['Catégories', data.categories],
    ]
    contents = <div className="workspace-grid">{stats.map(([title, value]) => <article className="workspace-stat" key={title}><span>{title}</span><strong>{value}</strong></article>)}</div>
  } else if (section === 'users' && Array.isArray(data)) {
    contents = (
      <div className="workspace-table-wrap"><table className="workspace-table">
        <thead><tr><th>Nom</th><th>Email</th><th>Rôle</th><th>Statut</th><th>Action</th></tr></thead>
        <tbody>{data.map((user) => <tr key={user.id}>
          <td>{user.name}</td><td>{user.email}</td><td>{user.role}</td><td><span className="workspace-status">{user.status}</span></td>
          <td><button type="button" onClick={() => runAction(`/api/v1/admin/users/${user.id}/status`, 'PATCH', { status: user.status === 'active' ? 'suspended' : 'active' }, 'Statut du compte modifié.')}>{user.status === 'active' ? 'Suspendre' : 'Réactiver'}</button></td>
        </tr>)}</tbody>
      </table></div>
    )
  } else if (section === 'listings' && Array.isArray(data)) {
    contents = (
      <div className="workspace-table-wrap"><table className="workspace-table">
        <thead><tr><th>Annonce</th><th>Vendeur</th><th>Prix</th><th>Statut</th><th>Modération</th></tr></thead>
        <tbody>{data.map((listing) => <tr key={listing.id}>
          <td>{listing.title}</td><td>{listing.shop?.name}</td><td>{Number(listing.price).toLocaleString('fr-MA')} MAD</td><td><span className="workspace-status">{listing.status}</span></td>
          <td>
            <button type="button" onClick={() => runAction(`/api/v1/admin/listings/${listing.id}/moderation`, 'PATCH', { status: 'active' }, 'Annonce publiée.')}>Approuver</button>
            <button type="button" className="danger" onClick={() => {
              const note = window.prompt('Motif du refus de cette annonce :')
              if (note?.trim()) runAction(`/api/v1/admin/listings/${listing.id}/moderation`, 'PATCH', { status: 'rejected', note }, 'Annonce refusée.')
            }}>Refuser</button>
            <button type="button" className="danger" onClick={() => runAction(`/api/v1/admin/listings/${listing.id}/moderation`, 'PATCH', { status: 'suspended', note: 'Suspendue par un administrateur.' }, 'Annonce suspendue.')}>Suspendre</button>
          </td>
        </tr>)}</tbody>
      </table></div>
    )
  } else if (section === 'categories' && data) {
    const categories = Array.isArray(data) ? data : []
    contents = (
      <div className="workspace-grid">
        <form className="workspace-panel workspace-form" onSubmit={createCategory}>
          <h2>Ajouter une catégorie</h2>
          <label>Nom<input name="name" required maxLength="120" /></label>
          <label>Catégorie parente<select name="parent_id"><option value="">Aucune</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
          <button className="workspace-button" type="submit">Créer</button>
        </form>
        <div className="workspace-panel workspace-table-wrap"><table className="workspace-table">
          <thead><tr><th>Nom</th><th>Statut</th><th>Action</th></tr></thead>
          <tbody>{categories.map((category) => <tr key={category.id}>
            <td>{category.name}</td><td>{category.is_active ? 'Active' : 'Inactive'}</td>
            <td>
              <button type="button" onClick={() => runAction(`/api/v1/admin/categories/${category.id}`, 'PUT', { is_active: !category.is_active }, 'Catégorie mise à jour.')}>{category.is_active ? 'Désactiver' : 'Activer'}</button>
              <button className="danger" type="button" onClick={() => runAction(`/api/v1/admin/categories/${category.id}`, 'DELETE', undefined, 'Catégorie supprimée.')}>Supprimer</button>
            </td>
          </tr>)}</tbody>
        </table></div>
      </div>
    )
  } else if (section === 'reports' && Array.isArray(data)) {
    contents = (
      <div className="workspace-table-wrap"><table className="workspace-table">
        <thead><tr><th>Annonce</th><th>Signalé par</th><th>Motif</th><th>Statut</th><th>Action</th></tr></thead>
        <tbody>{data.map((report) => <tr key={report.id}>
          <td>{report.listing?.title}</td><td>{report.reporter?.name}</td><td>{report.reason}</td><td><span className="workspace-status">{report.status}</span></td>
          <td>
            <button type="button" onClick={() => runAction(`/api/v1/admin/reports/${report.id}/status`, 'PATCH', { status: 'reviewed' }, 'Signalement marqué comme traité.')}>Marquer traité</button>
            <button type="button" className="danger" onClick={() => runAction(`/api/v1/admin/reports/${report.id}/status`, 'PATCH', { status: 'actioned' }, 'Action appliquée au signalement.')}>Actionner</button>
            <button type="button" onClick={() => runAction(`/api/v1/admin/reports/${report.id}/status`, 'PATCH', { status: 'dismissed' }, 'Signalement classé sans suite.')}>Classer sans suite</button>
          </td>
        </tr>)}</tbody>
      </table></div>
    )
  }

  return (
    <section className="workspace-panel">
      <div className="workspace-toolbar">
        <h2>{sectionTitles[section]}</h2>
        {['listings', 'reports'].includes(section) && (
          <label>Statut
            <select className="workspace-search" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="pending">En attente</option>
              {section === 'listings'
                ? <><option value="active">En ligne</option><option value="rejected">Refusées</option><option value="suspended">Suspendues</option></>
                : <><option value="reviewed">Traitées</option><option value="dismissed">Classées</option><option value="actioned">Action appliquée</option></>}
            </select>
          </label>
        )}
      </div>
      {loading && <p role="status">Chargement…</p>}
      {error && <p className="workspace-error" role="alert">{error}</p>}
      {message && <p className="workspace-success" role="status">{message}</p>}
      {!loading && contents}
    </section>
  )
}

export default AdminWorkspace
