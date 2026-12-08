import { useEffect, useState } from 'react'
import { API_ENABLED, apiRequest, ApiError } from '../services/api'
import { AuthContext } from './AuthContext'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(!API_ENABLED)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!API_ENABLED) return undefined

    let active = true
    apiRequest('/api/v1/auth/user')
      .then((response) => {
        if (active) setUser(response.data)
      })
      .catch((requestError) => {
        if (!active) return
        if (!(requestError instanceof ApiError) || requestError.status !== 401) {
          setError(requestError.message)
        }
      })
      .finally(() => {
        if (active) setReady(true)
      })

    return () => {
      active = false
    }
  }, [])

  const login = async (credentials) => {
    const response = await apiRequest('/api/v1/auth/login', { method: 'POST', body: credentials })
    setUser(response.data)
    setError('')
    return response.data
  }

  const register = async (details) => {
    const response = await apiRequest('/api/v1/auth/register', { method: 'POST', body: details })
    setUser(response.data)
    setError('')
    return response.data
  }

  const logout = async () => {
    await apiRequest('/api/v1/auth/logout', { method: 'POST' })
    setUser(null)
    setError('')
  }

  const updateShop = (shop) => {
    setUser((current) => current ? { ...current, shop } : current)
  }

  return (
    <AuthContext.Provider value={{ user, ready, error, apiEnabled: API_ENABLED, login, register, logout, updateShop }}>
      {children}
    </AuthContext.Provider>
  )
}
