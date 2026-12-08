import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { useFavorites } from '../hooks/useFavorites'
import { listings } from '../data/listings'
import { API_ENABLED, apiRequest } from '../services/api'
import { mapApiListing } from '../utils/apiListing'
import { useAuth } from '../hooks/useAuth'
import './Favorites.css'

function Favorites() {
  const { favoriteIds, favoritesSynced } = useFavorites()
  const { user, ready } = useAuth()
  const [remote, setRemote] = useState({ loading: API_ENABLED, listings: [], error: '' })
  useEffect(() => {
    if (!API_ENABLED || !ready || !user) return undefined

    let active = true
    apiRequest('/api/v1/favorites')
      .then((response) => {
        if (active) setRemote({ loading: false, listings: (response.data || []).map(mapApiListing), error: '' })
      })
      .catch((error) => {
        if (active) setRemote({ loading: false, listings: [], error: error.message })
      })
    return () => { active = false }
  }, [ready, user])

  const favoriteIdSet = new Set(favoriteIds)
  const favoriteListings = API_ENABLED
    ? remote.listings.filter((listing) => favoriteIdSet.has(String(listing.id)))
    : listings.filter((listing) => favoriteIdSet.has(String(listing.id)))

  return (
    <section className="favorites-page">
      <div className="container">
        <header className="favorites-heading">
          <span>Votre sélection</span>
          <h1>Mes favoris</h1>
          <p>{API_ENABLED ? 'Retrouvez les annonces liées à votre compte.' : 'Retrouvez ici les annonces que vous avez enregistrées sur cet appareil.'}</p>
        </header>

        {API_ENABLED && !ready ? (
          <p role="status">Vérification de la session…</p>
        ) : API_ENABLED && !user ? (
          <div className="favorites-empty"><h2>Connectez-vous pour voir vos favoris</h2><Link to="/login">Se connecter</Link></div>
        ) : remote.loading || !favoritesSynced ? (
          <p role="status">Chargement des favoris…</p>
        ) : remote.error ? (
          <div className="favorites-empty" role="alert"><p>{remote.error}</p></div>
        ) : favoriteListings.length > 0 ? (
          <div className="product-grid">
            {favoriteListings.map((listing) => <ProductCard key={listing.id} listing={listing} />)}
          </div>
        ) : (
          <div className="favorites-empty">
            <h2>Aucun favori pour le moment</h2>
            <p>Ajoutez des annonces avec le bouton cœur pour les retrouver ici.</p>
            <Link to="/products">Parcourir les annonces</Link>
          </div>
        )}
      </div>
    </section>
  )
}

export default Favorites
