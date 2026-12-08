export const API_ENABLED = import.meta.env.VITE_API_ENABLED === 'true'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/+$/, '')
const unsafeMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

export class ApiError extends Error {
  constructor(message, status = 0, errors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

function csrfToken() {
  const cookie = document.cookie.split('; ').find((item) => item.startsWith('XSRF-TOKEN='))
  return cookie ? decodeURIComponent(cookie.slice('XSRF-TOKEN='.length)) : ''
}

async function fetchResponse(url, options) {
  try {
    return await fetch(url, options)
  } catch {
    throw new ApiError(`Impossible de joindre l’API Piesty Auto (${API_BASE_URL}). Vérifiez que le backend est démarré.`)
  }
}

async function parseResponse(response) {
  const text = await response.text()
  let payload = {}

  if (text) {
    try {
      payload = JSON.parse(text)
    } catch {
      throw new ApiError('L’API a renvoyé une réponse illisible.', response.status)
    }
  }

  if (!response.ok) {
    throw new ApiError(
      payload.message || `La requête a échoué (${response.status}).`,
      response.status,
      payload.errors || {},
    )
  }

  return payload
}

export async function apiRequest(path, { method = 'GET', body, headers: extraHeaders = {} } = {}) {
  if (!API_ENABLED) {
    throw new ApiError('L’API est désactivée. Activez VITE_API_ENABLED pour utiliser cette fonction.')
  }

  const normalizedMethod = method.toUpperCase()
  const headers = new Headers({ Accept: 'application/json', ...extraHeaders })
  let requestBody = body

  if (body && !(body instanceof FormData) && typeof body !== 'string') {
    headers.set('Content-Type', 'application/json')
    requestBody = JSON.stringify(body)
  }

  if (unsafeMethods.has(normalizedMethod)) {
    if (!csrfToken()) {
      const csrfResponse = await fetchResponse(`${API_BASE_URL}/sanctum/csrf-cookie`, {
        credentials: 'include',
        headers: { Accept: 'application/json' },
      })
      if (!csrfResponse.ok) {
        throw new ApiError('Impossible d’initialiser la session sécurisée auprès du backend.', csrfResponse.status)
      }
    }

    const token = csrfToken()
    if (!token) {
      throw new ApiError('Le cookie CSRF du backend est absent. Vérifiez la configuration Sanctum et CORS.')
    }
    headers.set('X-XSRF-TOKEN', token)
  }

  const response = await fetchResponse(`${API_BASE_URL}${path}`, {
    method: normalizedMethod,
    credentials: 'include',
    headers,
    body: requestBody,
  })

  return parseResponse(response)
}
