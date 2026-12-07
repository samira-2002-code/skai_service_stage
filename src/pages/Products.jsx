import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSliders, faRotateLeft, faTableCellsLarge, faList } from '@fortawesome/free-solid-svg-icons'
import ProductCard from '../components/ProductCard'
import { listings, categories } from '../data/listings'
import './Products.css'

function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [view, setView] = useState('grid')
  const [filters, setFilters] = useState({
    query: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    city: searchParams.get('city') || '',
    min: '',
    max: '',
    condition: '',
  })

  const filtered = useMemo(() => {
    const result = listings.filter((item) => (
      (!filters.query || `${item.title} ${item.category}`.toLowerCase().includes(filters.query.toLowerCase())) &&
      (!filters.category || item.category === filters.category) &&
      (!filters.city || item.city === filters.city) &&
      (!filters.condition || item.condition === filters.condition) &&
      (!filters.min || item.price >= Number(filters.min)) &&
      (!filters.max || item.price <= Number(filters.max))
    ))
    return result.sort((a, b) => new Date(b.date) - new Date(a.date))
  }, [filters])

  const updateFilter = (key, value) => setFilters((current) => ({ ...current, [key]: value }))

  const resetFilters = () => {
    setFilters({ query: '', category: '', city: '', min: '', max: '', condition: '' })
    setSearchParams({})
  }

  return (
    <div className="catalog-page">
      <section className="catalog-header">
        <div className="container">
          <span>Catalogue</span>
          <h1>Pièces automobiles</h1>
          <p>Trouvez rapidement l’annonce adaptée à votre véhicule.</p>
        </div>
      </section>
      <div className="container catalog-layout">
        <aside className="filters-panel">
          <div className="filters-heading">
            <h2><FontAwesomeIcon icon={faSliders} /> Filtres</h2>
            <button type="button" onClick={resetFilters}><FontAwesomeIcon icon={faRotateLeft} /> Réinitialiser</button>
          </div>
          <label>Recherche<input value={filters.query} onChange={(e) => updateFilter('query', e.target.value)} placeholder="Pièce ou référence" /></label>
          <label>Catégorie
            <select value={filters.category} onChange={(e) => updateFilter('category', e.target.value)}>
              <option value="">Toutes</option>
              {categories.map((item) => <option key={item.name}>{item.name}</option>)}
            </select>
          </label>
          <label>Ville
            <select value={filters.city} onChange={(e) => updateFilter('city', e.target.value)}>
              <option value="">Toutes les villes</option>
              {[...new Set(listings.map((item) => item.city))].map((city) => <option key={city}>{city}</option>)}
            </select>
          </label>
          <fieldset>
            <legend>Prix (MAD)</legend>
            <div className="price-fields">
              <input type="number" value={filters.min} onChange={(e) => updateFilter('min', e.target.value)} placeholder="Minimum" />
              <input type="number" value={filters.max} onChange={(e) => updateFilter('max', e.target.value)} placeholder="Maximum" />
            </div>
          </fieldset>
          <label>État
            <select value={filters.condition} onChange={(e) => updateFilter('condition', e.target.value)}>
              <option value="">Tous les états</option>
              <option>Neuf</option>
              <option>Comme neuf</option>
              <option>Occasion</option>
            </select>
          </label>
        </aside>
        <section className="catalog-results">
          <div className="results-toolbar">
            <p><strong>{filtered.length}</strong> annonce{filtered.length > 1 ? 's' : ''} trouvée{filtered.length > 1 ? 's' : ''}</p>
            <div className="view-buttons" aria-label="Mode d’affichage">
              <button type="button" className={view === 'grid' ? 'active' : ''} onClick={() => setView('grid')} aria-label="Vue grille"><FontAwesomeIcon icon={faTableCellsLarge} /></button>
              <button type="button" className={view === 'list' ? 'active' : ''} onClick={() => setView('list')} aria-label="Vue liste"><FontAwesomeIcon icon={faList} /></button>
            </div>
          </div>
          {filtered.length ? (
            <div className={view === 'grid' ? 'product-grid catalog-grid' : 'catalog-list'}>
              {filtered.map((listing) => <ProductCard key={listing.id} listing={listing} />)}
            </div>
          ) : (
            <div className="empty-state"><h2>Aucune annonce trouvée</h2><p>Essayez d’élargir vos critères de recherche.</p><button type="button" onClick={resetFilters}>Effacer les filtres</button></div>
          )}
        </section>
      </div>
    </div>
  )
}

export default Products
