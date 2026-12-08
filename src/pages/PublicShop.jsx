import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { API_ENABLED, apiRequest } from '../services/api'
import { mapApiListing } from '../utils/apiListing'
import './Workspace.css'

function PublicShop() {
  const { slug } = useParams()
  const [state, setState] = useState(() => API_ENABLED
    ? { loading: true, shop: null, listings: [], error: '' }
    : { loading: false, shop: null, listings: [], error: 'La boutique publique sera disponible après activation de l’API.' })

  useEffect(() => {
    let active = true
    if (!API_ENABLED) return undefined

    apiRequest(`/api/v1/shops/${encodeURIComponent(slug)}`)
      .then((response) => {
        if (active) {
          setState({
            loading: false,
            shop: response.data.shop,
            listings: (response.data.listings.data || []).map(mapApiListing),
            error: '',
          })
        }
      })
      .catch((error) => {
        if (active) setState({ loading: false, shop: null, listings: [], error: error.message })
      })
    return () => { active = false }
  }, [slug])

  if (state.loading) return <section className="container workspace" role="status">Chargement de la boutique…</section>
  if (!state.shop) {
    return <section className="container workspace"><h1>Boutique indisponible</h1><p role="alert">{state.error}</p><Link to="/products">Retour au catalogue</Link></section>
  }

  return (
    <section className="container workspace">
      <header className="workspace-header">
        <div><span className="workspace-eyebrow">Boutique publique</span><h1>{state.shop.name}</h1><p>{state.shop.city || 'Maroc'} · {state.shop.description || 'Vendeur sur Piesty Auto'}</p></div>
      </header>
      {state.listings.length
        ? <div className="product-grid">{state.listings.map((listing) => <ProductCard key={listing.id} listing={listing} />)}</div>
        : <div className="workspace-panel"><p>Aucune annonce publiée actuellement.</p></div>}
    </section>
  )
}

export default PublicShop
