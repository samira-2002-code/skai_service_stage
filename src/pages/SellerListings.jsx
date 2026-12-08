import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { apiRequest } from '../services/api'
import './Workspace.css'

function SellerListings() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [listings, setListings] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([
      apiRequest('/api/v1/seller/listings'),
      apiRequest('/api/v1/categories'),
    ]).then(([listingResponse, categoryResponse]) => {
      if (!active) return
      setListings(listingResponse.data)
      setCategories(categoryResponse.data)
      setLoading(false)
    }).catch((requestError) => {
      if (active) {
        setError(requestError.message)
        setLoading(false)
      }
    })
    return () => { active = false }
  }, [])

  const editing = listings.find((listing) => String(listing.id) === id)

  const saveListing = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const body = new FormData(form)
    setSaving(true)
    setError('')
    setMessage('')

    try {
      if (id) {
        body.append('_method', 'PUT')
        await apiRequest(`/api/v1/seller/listings/${id}`, { method: 'POST', body })
        setMessage('Annonce mise à jour. Elle repasse en attente de validation.')
      } else {
        await apiRequest('/api/v1/seller/listings', { method: 'POST', body })
        setMessage('Annonce créée. Elle sera visible après validation.')
        form.reset()
      }
      const response = await apiRequest('/api/v1/seller/listings')
      setListings(response.data)
      if (id) navigate('/seller/listings', { replace: true })
    } catch (requestError) {
      const fieldError = Object.values(requestError.errors || {})[0]?.[0]
      setError(fieldError || requestError.message)
    } finally {
      setSaving(false)
    }
  }

  const changeStatus = async (listing, status) => {
    setError('')
    try {
      await apiRequest(`/api/v1/seller/listings/${listing.id}/status`, {
        method: 'PATCH',
        body: { status },
      })
      const response = await apiRequest('/api/v1/seller/listings')
      setListings(response.data)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const deleteListing = async (listing) => {
    if (!window.confirm(`Supprimer l’annonce « ${listing.title} » ?`)) return
    setError('')
    try {
      await apiRequest(`/api/v1/seller/listings/${listing.id}`, { method: 'DELETE' })
      setListings((current) => current.filter((item) => item.id !== listing.id))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  if (loading) return <p role="status">Chargement de vos annonces…</p>
  if (error && !categories.length) return <p className="workspace-error" role="alert">{error}</p>
  if (id && !editing) {
    return (
      <section className="workspace-panel">
        <h2>Modification d’annonce</h2>
        {error && <p className="workspace-error" role="alert">{error}</p>}
        <p>Cette annonce n’existe pas dans votre boutique ou n’est pas accessible.</p>
        <Link to="/seller/listings">Retour à mes annonces</Link>
      </section>
    )
  }

  return (
    <div className="workspace-grid">
      <section className="workspace-panel">
        <div className="workspace-toolbar">
          <h2>{id ? 'Modifier une annonce' : 'Mes annonces'}</h2>
          {id && <Link to="/seller/listings">Annuler</Link>}
        </div>
        {!id && (
          <div className="workspace-table-wrap">
            <table className="workspace-table">
              <thead><tr><th>Annonce</th><th>Prix</th><th>Statut</th><th>Actions</th></tr></thead>
              <tbody>
                {listings.map((listing) => (
                  <tr key={listing.id}>
                    <td>{listing.title}</td>
                    <td>{Number(listing.price).toLocaleString('fr-MA')} MAD</td>
                    <td><span className="workspace-status">{listing.status}</span>{listing.moderation_note && <p className="workspace-muted">{listing.moderation_note}</p>}</td>
                    <td>
                      <Link to={`/seller/listings/${listing.id}/edit`}>Modifier</Link>
                      {listing.status === 'active' && <button type="button" onClick={() => changeStatus(listing, 'unavailable')}>Mettre en pause</button>}
                      {['draft', 'unavailable', 'rejected'].includes(listing.status) && <button type="button" onClick={() => changeStatus(listing, 'pending')}>Soumettre</button>}
                      <button className="danger" type="button" onClick={() => deleteListing(listing)}>Supprimer</button>
                    </td>
                  </tr>
                ))}
                {!listings.length && <tr><td colSpan="4">Aucune annonce pour le moment.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="workspace-panel">
        <h2>{id ? 'Détails de l’annonce' : 'Créer une annonce'}</h2>
        <form className="workspace-form" onSubmit={saveListing} key={editing?.id || 'new'}>
          <div className="workspace-form-row">
            <label>Titre<input name="title" required maxLength="180" defaultValue={editing?.title || ''} /></label>
            <label>Catégorie<select name="category_id" required defaultValue={editing?.category?.id || ''}><option value="">Choisir</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
          </div>
          <label>Description<textarea name="description" required minLength="20" maxLength="10000" defaultValue={editing?.description || ''} /></label>
          <div className="workspace-form-row">
            <label>Prix en MAD<input name="price" type="number" min="0" step="0.01" required defaultValue={editing?.price || ''} /></label>
            <label>Ville<input name="city" required maxLength="100" defaultValue={editing?.city || ''} /></label>
          </div>
          <div className="workspace-form-row">
            <label>État<select name="condition" required defaultValue={editing?.condition || 'used'}><option value="new">Neuf</option><option value="used">Occasion</option><option value="refurbished">Reconditionné</option></select></label>
            <label>Quantité<input name="quantity" type="number" min="1" defaultValue={editing?.quantity || 1} /></label>
          </div>
          <div className="workspace-form-row">
            <label>Marque<input name="brand" maxLength="100" defaultValue={editing?.brand || ''} /></label>
            <label>Référence<input name="reference" maxLength="100" defaultValue={editing?.reference || ''} /></label>
          </div>
          <label>Compatibilité<input name="compatibility" maxLength="255" defaultValue={editing?.compatibility || ''} /></label>
          <label>Photos (6 maximum, JPEG/PNG/WebP)<input name="images[]" type="file" accept="image/jpeg,image/png,image/webp" multiple /></label>
          {error && <p className="workspace-error" role="alert">{error}</p>}
          {message && <p className="workspace-success" role="status">{message}</p>}
          <button className="workspace-button" type="submit" disabled={saving}>{saving ? 'Enregistrement…' : id ? 'Enregistrer et soumettre' : 'Créer et soumettre'}</button>
        </form>
      </section>
    </div>
  )
}

export default SellerListings
