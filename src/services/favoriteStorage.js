const STORAGE_KEY = 'piesty-auto:favorites:v1'

export function normalizeFavoriteId(id) {
  if (typeof id !== 'string' && typeof id !== 'number') return null
  const normalized = String(id).trim()
  return normalized || null
}

function normalizeFavoriteIds(ids) {
  return [...new Set(ids.map(normalizeFavoriteId).filter(Boolean))]
}

export function readFavoriteIds() {
  const storedValue = window.localStorage.getItem(STORAGE_KEY)
  if (storedValue === null) return []

  const parsedValue = JSON.parse(storedValue)
  if (!Array.isArray(parsedValue)) {
    throw new TypeError('Les favoris enregistrés ne sont pas dans un format valide.')
  }

  return normalizeFavoriteIds(parsedValue)
}

export function writeFavoriteIds(ids) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizeFavoriteIds(ids)))
}
