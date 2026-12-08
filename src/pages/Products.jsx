import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSliders, faRotateLeft, faTableCellsLarge, faList } from '@fortawesome/free-solid-svg-icons'
import ProductCard from '../components/ProductCard'
import { listings, categories } from '../data/listings'
import { filterListings, sortListings } from '../utils/listingSearch'
import { API_ENABLED, apiRequest } from '../services/api'
import { mapApiListing } from '../utils/apiListing'
import './Products.css'

const pageSize = 6
const filterKeys = ['q', 'category', 'brand', 'city', 'condition', 'min', 'max', 'sort', 'page']
const conditionValues = { Neuf: 'new', Occasion: 'used', 'Comme neuf': 'refurbished', Reconditionné: 'refurbished' }
const sortValues = { newest: 'latest', 'price-asc': 'price_asc', 'price-desc': 'price_desc' }

function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [view, setView] = useState('grid')
  const [remote, setRemote] = useState({ items: [], total: 0, lastPage: 1, loading: API_ENABLED, error: '' })
  const [remoteFilters, setRemoteFilters] = useState(null)
  const filters = useMemo(() => ({
    query: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    brand: searchParams.get('brand') || '',
    city: searchParams.get('city') || '',
    condition: searchParams.get('condition') || '',
    min: searchParams.get('min') || '',
    max: searchParams.get('max') || '',
  }), [searchParams])
  const sort = searchParams.get('sort') || 'newest'
  const requestedPage = Math.max(1, Number.parseInt(searchParams.get('page') || '1', 10) || 1)

  const sortedListings = useMemo(
    () => sortListings(filterListings(listings, filters), sort),
    [filters, sort],
  )
  const totalPages = Math.max(1, Math.ceil(sortedListings.length / pageSize))
  const page = Math.min(requestedPage, totalPages)
  const visibleListings = sortedListings.slice((page - 1) * pageSize, page * pageSize)
  const invalidPriceRange = filters.min !== '' && filters.max !== '' && Number(filters.min) > Number(filters.max)
  const searchKey = searchParams.toString()

  useEffect(() => {
    if (!API_ENABLED) return undefined

    let active = true
    const requestParams = new URLSearchParams()
    const currentParams = new URLSearchParams(searchKey)
    const queryMap = {
      q: 'q',
      category: 'category',
      brand: 'brand',
      city: 'city',
      min: 'min_price',
      max: 'max_price',
    }

    Object.entries(queryMap).forEach(([source, destination]) => {
      const value = currentParams.get(source)
      if (value) requestParams.set(destination, value)
    })
    const condition = currentParams.get('condition')
    if (condition && conditionValues[condition]) requestParams.set('condition', conditionValues[condition])
    requestParams.set('sort', sortValues[currentParams.get('sort')] || 'latest')
    requestParams.set('per_page', String(pageSize))
    requestParams.set('page', currentParams.get('page') || '1')

    Promise.resolve().then(() => {
      if (active) setRemote((current) => ({ ...current, loading: true, error: '' }))
      return invalidPriceRange
        ? { data: [], meta: { total: 0, last_page: 1 } }
        : apiRequest(`/api/v1/listings?${requestParams.toString()}`)
    }).then((response) => {
      if (!active) return
      setRemote({
        items: (response.data || []).map(mapApiListing),
        total: response.meta?.total || 0,
        lastPage: response.meta?.last_page || 1,
        loading: false,
        error: '',
      })
    }).catch((error) => {
      if (active) setRemote({ items: [], total: 0, lastPage: 1, loading: false, error: error.message })
    })

    return () => {
      active = false
    }
  }, [invalidPriceRange, searchKey])

  useEffect(() => {
    if (!API_ENABLED) return undefined

    let active = true
    apiRequest('/api/v1/listings/filters')
      .then((response) => {
        if (active) setRemoteFilters(response.data)
      })
      .catch(() => {
        if (active) setRemoteFilters({ brands: [], cities: [] })
      })

    return () => {
      active = false
    }
  }, [])

  const updateParameter = (key, value, { resetPage = true } = {}) => {
    const nextParams = new URLSearchParams(searchParams)
    if (value) nextParams.set(key, value)
    else nextParams.delete(key)
    if (resetPage && key !== 'page') nextParams.delete('page')
    setSearchParams(nextParams, { replace: true })
  }

  const resetFilters = () => {
    const nextParams = new URLSearchParams(searchParams)
    filterKeys.forEach((key) => nextParams.delete(key))
    setSearchParams(nextParams, { replace: true })
  }

  return (
    <div className="catalog-page">
      <section className="catalog-header">
        <div className="container">
          <span>Catalogue</span>
          <h1>Pièces automobiles</h1>
          <p>{API_ENABLED ? 'Annonces publiées sur la marketplace.' : 'Résultats de démonstration — activez l’API Laravel pour charger les annonces publiées.'}</p>
        </div>
      </section>
      <div className="container catalog-layout">
        <aside className="filters-panel">
          <div className="filters-heading">
            <h2><FontAwesomeIcon icon={faSliders} /> Filtres</h2>
            <button type="button" onClick={resetFilters}><FontAwesomeIcon icon={faRotateLeft} /> Réinitialiser</button>
          </div>
          <label>Recherche
            <input type="search" value={filters.query} onChange={(event) => updateParameter('q', event.target.value)} placeholder="Nom, marque ou référence" />
          </label>
          <label>Catégorie
            <select value={filters.category} onChange={(event) => updateParameter('category', event.target.value)}>
              <option value="">Toutes</option>
              {categories.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}
            </select>
          </label>
          <label>Marque
            <select value={filters.brand} onChange={(event) => updateParameter('brand', event.target.value)}>
              <option value="">Toutes les marques</option>
              {[...new Set((API_ENABLED ? remoteFilters?.brands || [] : listings.map((item) => item.brand)).filter(Boolean))].sort().map((brand) => (
                <option key={brand} value={brand}>{brand}</option>
              ))}
            </select>
          </label>
          <label>Ville
            <select value={filters.city} onChange={(event) => updateParameter('city', event.target.value)}>
              <option value="">Toutes les villes</option>
              {[...new Set(API_ENABLED ? remoteFilters?.cities || [] : listings.map((item) => item.city))].sort().map((city) => <option key={city} value={city}>{city}</option>)}
            </select>
          </label>
          <fieldset>
            <legend>Prix (MAD)</legend>
            <div className="price-fields">
              <label className="sr-only" htmlFor="minimum-price">Prix minimum</label>
              <input id="minimum-price" type="number" min="0" value={filters.min} onChange={(event) => updateParameter('min', event.target.value)} placeholder="Minimum" />
              <label className="sr-only" htmlFor="maximum-price">Prix maximum</label>
              <input id="maximum-price" type="number" min="0" value={filters.max} onChange={(event) => updateParameter('max', event.target.value)} placeholder="Maximum" />
            </div>
          </fieldset>
          <label>État
            <select value={filters.condition} onChange={(event) => updateParameter('condition', event.target.value)}>
              <option value="">Tous les états</option>
              <option value="Neuf">Neuf</option>
              <option value="Reconditionné">Reconditionné</option>
              <option value="Occasion">Occasion</option>
            </select>
          </label>
        </aside>
        <section className="catalog-results" aria-label="Résultats du catalogue">
          <div className="results-toolbar">
            <p><strong>{API_ENABLED ? remote.total : invalidPriceRange ? 0 : sortedListings.length}</strong> annonce{(API_ENABLED ? remote.total : sortedListings.length) !== 1 ? 's' : ''} trouvée{(API_ENABLED ? remote.total : sortedListings.length) !== 1 ? 's' : ''}</p>
            <label className="sort-control">Trier par
              <select value={sort} onChange={(event) => updateParameter('sort', event.target.value)}>
                <option value="newest">Plus récentes</option>
                <option value="price-asc">Prix croissant</option>
                <option value="price-desc">Prix décroissant</option>
              </select>
            </label>
            <div className="view-buttons" role="group" aria-label="Mode d’affichage">
              <button type="button" className={view === 'grid' ? 'active' : ''} onClick={() => setView('grid')} aria-label="Vue grille" aria-pressed={view === 'grid'}><FontAwesomeIcon icon={faTableCellsLarge} /></button>
              <button type="button" className={view === 'list' ? 'active' : ''} onClick={() => setView('list')} aria-label="Vue liste" aria-pressed={view === 'list'}><FontAwesomeIcon icon={faList} /></button>
            </div>
          </div>
          {API_ENABLED && remote.loading ? (
            <p className="empty-state" role="status">Chargement des annonces…</p>
          ) : API_ENABLED && remote.error ? (
            <div className="empty-state" role="alert">
              <h2>Le catalogue est indisponible</h2>
              <p>{remote.error}</p>
            </div>
          ) : invalidPriceRange ? (
            <div className="empty-state" role="alert">
              <h2>Plage de prix invalide</h2>
              <p>Le prix minimum doit être inférieur ou égal au prix maximum.</p>
            </div>
          ) : (API_ENABLED ? remote.items : visibleListings).length ? (
            <>
              <div className={view === 'grid' ? 'product-grid catalog-grid' : 'catalog-list'}>
                {(API_ENABLED ? remote.items : visibleListings).map((listing) => <ProductCard key={listing.id} listing={listing} />)}
              </div>
              {(API_ENABLED ? remote.lastPage : totalPages) > 1 && (
                <nav className="catalog-pagination" aria-label="Pagination">
                  <button type="button" disabled={page === 1} onClick={() => updateParameter('page', String(page - 1), { resetPage: false })}>Précédent</button>
                  <span aria-live="polite">Page {page} sur {API_ENABLED ? remote.lastPage : totalPages}</span>
                  <button type="button" disabled={page === (API_ENABLED ? remote.lastPage : totalPages)} onClick={() => updateParameter('page', String(page + 1), { resetPage: false })}>Suivant</button>
                </nav>
              )}
            </>
          ) : (
            <div className="empty-state">
              <h2>Aucune annonce trouvée</h2>
              <p>Essayez d’élargir vos critères de recherche.</p>
              <button type="button" onClick={resetFilters}>Effacer les filtres</button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default Products
