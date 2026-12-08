import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { apiRequest } from '../services/api'
import './Workspace.css'

function SellerShop() {
  const { updateShop } = useAuth()
  const [shop, setShop] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    apiRequest('/api/v1/seller/shop')
      .then((response) => {
        if (active) setShop(response.data)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
    return () => { active = false }
  }, [])

  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form).entries())
    try {
      const response = await apiRequest('/api/v1/seller/shop', { method: 'PUT', body: values })
      setShop(response.data)
      updateShop(response.data)
      setMessage('Les informations de votre boutique ont été enregistrées.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  if (!shop && !error) return <p role="status">Chargement de la boutique…</p>
  if (error && !shop) return <p className="workspace-error" role="alert">{error}</p>

  return (
    <section className="workspace-panel">
      <h2>Informations de la boutique</h2>
      <form className="workspace-form" onSubmit={save}>
        <label>Nom de la boutique<input name="name" required maxLength="120" defaultValue={shop.name} /></label>
        <label>Description<textarea name="description" maxLength="3000" defaultValue={shop.description || ''} /></label>
        <div className="workspace-form-row">
          <label>Téléphone<input name="phone" type="tel" defaultValue={shop.phone || ''} /></label>
          <label>Ville<input name="city" maxLength="100" defaultValue={shop.city || ''} /></label>
        </div>
        {error && <p className="workspace-error" role="alert">{error}</p>}
        {message && <p className="workspace-success" role="status">{message}</p>}
        <button className="workspace-button" type="submit" disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer la boutique'}</button>
      </form>
    </section>
  )
}

export default SellerShop
