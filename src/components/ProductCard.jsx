import { Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faHeart, faLocationDot, faShieldHalved } from '@fortawesome/free-solid-svg-icons'
import { useFavorites } from '../hooks/useFavorites'
import './ProductCard.css'

function ProductCard({ listing, compact = false }) {
  const { isFavorite, toggleFavorite } = useFavorites()
  const favorite = isFavorite(listing.id)

  return (
    <article className={`product-card ${compact ? 'product-card--compact' : ''}`}>
      <Link className="product-card__image" to={`/products/${listing.id}`}>
        <img src={listing.image} alt={listing.title} loading="lazy" decoding="async" />
        <span className="product-card__condition">{listing.condition}</span>
      </Link>
      <button
        type="button"
        className={`product-card__favorite ${favorite ? 'is-favorite' : ''}`}
        onClick={() => toggleFavorite(listing.id)}
        aria-pressed={favorite}
        aria-label={`${favorite ? 'Retirer' : 'Ajouter'} ${listing.title} ${favorite ? 'des' : 'aux'} favoris`}
      >
        <FontAwesomeIcon icon={faHeart} />
      </button>
      <div className="product-card__body">
        <p className="product-card__category">{listing.category}</p>
        <Link to={`/products/${listing.id}`} className="product-card__title">
          {listing.title}
        </Link>
        <div className="product-card__meta">
          <span><FontAwesomeIcon icon={faLocationDot} /> {listing.city}</span>
          {listing.isPro && <span className="seller-pro"><FontAwesomeIcon icon={faShieldHalved} /> Professionnel</span>}
        </div>
        <div className="product-card__footer">
          <strong>{listing.price.toLocaleString('fr-MA')} MAD</strong>
          <Link to={`/products/${listing.id}`}>Voir l’annonce</Link>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
