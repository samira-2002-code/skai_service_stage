import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { useFavorites } from '../hooks/useFavorites'
import { listings } from '../data/listings'
import './Favorites.css'

function Favorites() {
  const { favoriteIds } = useFavorites()
  const favoriteIdSet = new Set(favoriteIds)
  const favoriteListings = listings.filter((listing) => favoriteIdSet.has(String(listing.id)))

  return (
    <section className="favorites-page">
      <div className="container">
        <header className="favorites-heading">
          <span>Votre sélection</span>
          <h1>Mes favoris</h1>
          <p>Retrouvez ici les annonces que vous avez enregistrées sur cet appareil.</p>
        </header>

        {favoriteListings.length > 0 ? (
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
