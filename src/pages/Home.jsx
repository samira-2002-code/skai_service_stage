import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faMagnifyingGlass,
  faLocationDot,
  faCrosshairs,
  faShieldHalved,
  faTags,
  faHeadset,
  faArrowRight,
  faCarBurst,
  faLightbulb,
  faCompactDisc,
  faScrewdriverWrench,
  faMicrochip,
} from '@fortawesome/free-solid-svg-icons'
import ProductCard from '../components/ProductCard'
import { listings, categories } from '../data/listings'
import { API_ENABLED, apiRequest } from '../services/api'
import { mapApiListing } from '../utils/apiListing'
import { useAuth } from '../hooks/useAuth'
import './Home.css'

const categoryIcons = [faCarBurst, faCompactDisc, faCarBurst, faLightbulb, faScrewdriverWrench, faMicrochip]

function Home() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [query, setQuery] = useState('')
  const [city, setCity] = useState('')
  const [locationMessage, setLocationMessage] = useState('')
  const [remote, setRemote] = useState({ listings: [], categories: [], loading: API_ENABLED, error: '' })

  useEffect(() => {
    if (!API_ENABLED) return undefined

    let active = true
    Promise.all([
      apiRequest('/api/v1/listings?per_page=4&sort=latest'),
      apiRequest('/api/v1/categories'),
    ]).then(([listingResponse, categoryResponse]) => {
      if (active) {
        setRemote({
          listings: (listingResponse.data || []).map(mapApiListing),
          categories: categoryResponse.data || [],
          loading: false,
          error: '',
        })
      }
    }).catch((error) => {
      if (active) setRemote({ listings: [], categories: [], loading: false, error: error.message })
    })
    return () => { active = false }
  }, [])

  const submitSearch = (event) => {
    event.preventDefault()
    navigate(`/products?q=${encodeURIComponent(query)}&city=${encodeURIComponent(city)}`)
  }

  const geolocate = () => {
    setLocationMessage('La recherche par proximité sera disponible avec des annonces géolocalisées.')
  }

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">{API_ENABLED ? 'La marketplace des pièces au Maroc' : 'Démonstration de la marketplace Piesty Auto'}</span>
            <h1>Trouvez la pièce qu’il vous faut.</h1>
            <p>Comparez les annonces de particuliers et professionnels près de chez vous.</p>
            <form className="hero-search" onSubmit={submitSearch}>
              <label>
                <FontAwesomeIcon icon={faMagnifyingGlass} />
                <span className="sr-only">Pièce recherchée</span>
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nom de pièce, marque ou référence" />
              </label>
              <label>
                <FontAwesomeIcon icon={faLocationDot} />
                <span className="sr-only">Ville</span>
                <select value={city} onChange={(e) => setCity(e.target.value)}>
                  <option value="">Toutes les villes</option>
                  <option value="Casablanca">Casablanca</option>
                  <option value="Rabat">Rabat</option>
                  <option value="Marrakech">Marrakech</option>
                  <option value="Tanger">Tanger</option>
                  <option value="Agadir">Agadir</option>
                </select>
              </label>
              <button type="button" className="location-button" onClick={geolocate} title="Recherche par proximité">
                <FontAwesomeIcon icon={faCrosshairs} />
              </button>
              <button type="submit" className="hero-search-button">Rechercher</button>
            </form>
            {locationMessage && <p className="location-message" role="status">{locationMessage}</p>}
            <div className="popular-searches">
              <span>Populaire :</span>
              {['Filtre à huile', 'Plaquettes', 'Amortisseurs', 'Rétroviseur'].map((item) => (
                <button key={item} type="button" onClick={() => { setQuery(item); navigate(`/products?q=${encodeURIComponent(item)}`) }}>{item}</button>
              ))}
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-visual__ring"></div>
            <img
              className="hero-vehicle-image"
              src={listings[2].image}
              alt="Voiture présentée sur Piesty Auto"
            />
            <span className="hero-visual__badge"><FontAwesomeIcon icon={faShieldHalved} /> Pièces près de chez vous</span>
          </div>
        </div>
      </section>

      <section className="category-section">
        <div className="container">
          <div className="section-heading">
            <div><span>Explorer</span><h2>Par catégories</h2></div>
            <button type="button" onClick={() => navigate('/products')}>Voir tout <FontAwesomeIcon icon={faArrowRight} /></button>
          </div>
          <div className="category-grid">
            {(API_ENABLED ? remote.categories : categories).map((category, index) => (
              <button key={category.id || category.name} type="button" className="category-card" onClick={() => navigate(`/products?category=${encodeURIComponent(category.name)}`)}>
                <span className="category-card__icon"><FontAwesomeIcon icon={categoryIcons[index % categoryIcons.length]} /></span>
                <strong>{category.name}</strong>
                <small>{API_ENABLED ? category.listings_count || 0 : listings.filter((listing) => listing.category === category.name).length} {API_ENABLED ? 'annonces publiées' : 'annonces de démonstration'}</small>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="listings-section">
        <div className="container">
          <div className="section-heading">
            <div><span>À découvrir</span><h2>Annonces récentes</h2></div>
            <button type="button" onClick={() => navigate('/products')}>Toutes les annonces <FontAwesomeIcon icon={faArrowRight} /></button>
          </div>
          {API_ENABLED && remote.loading ? <p role="status">Chargement des annonces…</p>
            : API_ENABLED && remote.error ? <p className="location-message" role="alert">{remote.error}</p>
              : (API_ENABLED ? remote.listings : listings.slice(0, 4)).length
                ? <div className="product-grid">{(API_ENABLED ? remote.listings : listings.slice(0, 4)).map((listing) => <ProductCard key={listing.id} listing={listing} />)}</div>
                : <p className="location-message">{API_ENABLED ? 'Aucune annonce publiée actuellement.' : 'Aucune annonce de démonstration disponible.'}</p>}
        </div>
      </section>

      <section className="advantages">
        <div className="container advantage-grid">
          <article><span><FontAwesomeIcon icon={faShieldHalved} /></span><div><h3>Boutiques professionnelles</h3><p>Consultez les annonces et contactez directement les vendeurs.</p></div></article>
          <article><span><FontAwesomeIcon icon={faTags} /></span><div><h3>Meilleurs prix</h3><p>Comparez rapidement les offres disponibles.</p></div></article>
          <article><span><FontAwesomeIcon icon={faHeadset} /></span><div><h3>Support réactif</h3><p>Une assistance disponible pour vous guider.</p></div></article>
        </div>
      </section>

      <section className="seller-cta">
        <div className="container seller-cta__inner">
          <div><span>Vous avez des pièces à vendre ?</span><h2>Publiez votre annonce en quelques minutes.</h2></div>
          <button type="button" onClick={() => navigate(user?.role === 'seller' ? '/seller/listings' : '/register?role=professionnel')}><FontAwesomeIcon icon={faArrowRight} /> Publier une annonce</button>
        </div>
      </section>
    </div>
  )
}

export default Home