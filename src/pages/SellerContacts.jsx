import { useEffect, useState } from 'react'
import { apiRequest } from '../services/api'
import './Workspace.css'

function SellerContacts() {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/api/v1/seller/contacts')
      .then((response) => {
        if (active) setContacts(response.data)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const updateStatus = async (contact, status) => {
    setError('')
    try {
      const response = await apiRequest(`/api/v1/seller/contacts/${contact.id}/status`, {
        method: 'PATCH',
        body: { status },
      })
      setContacts((current) => current.map((item) => item.id === contact.id ? response.data : item))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  if (loading) return <p role="status">Chargement des messages…</p>

  return (
    <section className="workspace-panel">
      <h2>Demandes reçues</h2>
      {error && <p className="workspace-error" role="alert">{error}</p>}
      {!contacts.length && <p className="workspace-muted">Aucun message reçu.</p>}
      <div className="workspace-grid">
        {contacts.map((contact) => (
          <article className="workspace-stat" key={contact.id}>
            <h3>{contact.listing?.title || 'Annonce'}</h3>
            <p><strong>{contact.sender_name}</strong> · {contact.sender_email} · {contact.sender_phone}</p>
            <p>{contact.message}</p>
            <p><span className="workspace-status">{contact.status}</span></p>
            {contact.status === 'new' && <button type="button" onClick={() => updateStatus(contact, 'read')}>Marquer comme lu</button>}
            {contact.status !== 'closed' && <button type="button" onClick={() => updateStatus(contact, 'closed')}>Clôturer</button>}
          </article>
        ))}
      </div>
    </section>
  )
}

export default SellerContacts
