import { useState } from 'react'
import { FavoritesContext } from './FavoritesContext'
import { normalizeFavoriteId, readFavoriteIds, writeFavoriteIds } from '../services/favoriteStorage'

function loadInitialState() {
  try {
    return { ids: readFavoriteIds(), storageError: '' }
  } catch {
    return {
      ids: [],
      storageError: 'Impossible de lire les favoris enregistrés dans ce navigateur.',
    }
  }
}

export function FavoritesProvider({ children }) {
  const [state, setState] = useState(loadInitialState)

  const isFavorite = (id) => {
    const normalizedId = normalizeFavoriteId(id)
    return normalizedId !== null && state.ids.includes(normalizedId)
  }

  const toggleFavorite = (id) => {
    const normalizedId = normalizeFavoriteId(id)
    if (normalizedId === null) return

    const nextIds = state.ids.includes(normalizedId)
      ? state.ids.filter((favoriteId) => favoriteId !== normalizedId)
      : [...state.ids, normalizedId]

    try {
      writeFavoriteIds(nextIds)
      setState({ ids: nextIds, storageError: '' })
    } catch {
      setState({
        ids: nextIds,
        storageError: 'Les favoris ont changé pour cette session, mais n’ont pas pu être enregistrés.',
      })
    }
  }

  const value = { favoriteIds: state.ids, storageError: state.storageError, isFavorite, toggleFavorite }

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}
