import { useEffect, useState } from 'react'
import { FavoritesContext } from './FavoritesContext'
import { normalizeFavoriteId, readFavoriteIds, writeFavoriteIds } from '../services/favoriteStorage'
import { API_ENABLED, apiRequest } from '../services/api'
import { useAuth } from '../hooks/useAuth'

function loadInitialState() {
  if (API_ENABLED) return { ids: [], storageError: '' }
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
  const { user, ready } = useAuth()
  const [state, setState] = useState(loadInitialState)
  const [synced, setSynced] = useState(!API_ENABLED)

  useEffect(() => {
    if (!API_ENABLED || !ready) return undefined

    let active = true
    if (!user) {
      setState({ ids: [], storageError: '' })
      setSynced(true)
      return () => { active = false }
    }

    setSynced(false)
    apiRequest('/api/v1/favorites')
      .then((response) => {
        if (active) setState({
          ids: (response.data || []).map((listing) => String(listing.id)),
          storageError: '',
        })
      })
      .catch((error) => {
        if (active) setState({ ids: [], storageError: error.message })
      })
      .finally(() => {
        if (active) setSynced(true)
      })
    return () => { active = false }
  }, [ready, user])

  const isFavorite = (id) => {
    const normalizedId = normalizeFavoriteId(id)
    return normalizedId !== null && state.ids.includes(normalizedId)
  }

  const toggleFavorite = async (id) => {
    const normalizedId = normalizeFavoriteId(id)
    if (normalizedId === null) return

    if (API_ENABLED) {
      if (!user) {
        setState((current) => ({ ...current, storageError: 'Connectez-vous pour synchroniser vos favoris avec votre compte.' }))
        return
      }

      try {
        if (state.ids.includes(normalizedId)) {
          await apiRequest(`/api/v1/favorites/${normalizedId}`, { method: 'DELETE' })
          setState((current) => ({ ...current, ids: current.ids.filter((favoriteId) => favoriteId !== normalizedId), storageError: '' }))
        } else {
          await apiRequest(`/api/v1/favorites/${normalizedId}`, { method: 'POST' })
          setState((current) => ({ ...current, ids: [...new Set([...current.ids, normalizedId])], storageError: '' }))
        }
      } catch (error) {
        setState((current) => ({ ...current, storageError: error.message }))
      }
      return
    }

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

  const value = { favoriteIds: state.ids, favoritesSynced: synced, storageError: state.storageError, isFavorite, toggleFavorite }

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}
