const BASE_URL = '/api'

// Token is injected by calling setAuthToken after login
let _token = null

export function setAuthToken(token) {
  _token = token
}

export function getAuthToken() {
  return _token
}

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(_token ? { Authorization: `Bearer ${_token}` } : {}),
    ...options.headers,
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  })

  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      localStorage.removeItem('easyracha_auth')
      localStorage.removeItem('easyracha_player')
      if (typeof window !== 'undefined') {
        window.location.href = '/login'
      }
    }

    let message = `Erro ${res.status}`
    try {
      const text = await res.text()
      if (text) {
        // Try to parse JSON error body (Spring Boot format)
        try {
          const json = JSON.parse(text)
          message = json.message || json.error || text
        } catch {
          message = text
        }
      }
    } catch (_) {}
    throw new Error(message)
  }

  const contentType = res.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    return res.json()
  }
  return res.text()
}

// ── Auth (público, sem token) ──────────────────────────────────────────────────
export const authRegister = (data) =>
  fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }).then(async (res) => {
    const text = await res.text()
    let body
    try { body = JSON.parse(text) } catch { body = { message: text } }
    if (!res.ok) throw new Error(body.message || `Erro ${res.status}`)
    return body
  })

export const authLogin = (data) =>
  fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }).then(async (res) => {
    const text = await res.text()
    let body
    try { body = JSON.parse(text) } catch { body = { message: text } }
    if (!res.ok) throw new Error(body.message || `Erro ${res.status}`)
    return body
  })

// ── Matches ───────────────────────────────────────────────────────────────────
export const getMatches = () => request('/matches')

export const getMatch = (matchId) => request(`/matches/${matchId}`)

export const getRateio = (matchId) => request(`/matches/${matchId}/rateio`)

export const createMatch = (data) =>
  request('/matches', { method: 'POST', body: JSON.stringify(data) })

export const updateMatch = (id, data) =>
  request(`/matches/${id}`, { method: 'PUT', body: JSON.stringify(data) })

export const deleteMatch = (id) =>
  request(`/matches/${id}`, { method: 'DELETE' })

// ── Attendances ───────────────────────────────────────────────────────────────
export const confirmAttendance = (playerId, matchId, phone) => {
  const query = phone ? `?phone=${encodeURIComponent(phone)}` : ''
  return request(`/attendances/${playerId}/${matchId}${query}`, { method: 'POST' })
}

export const cancelAttendance = (attendanceId) =>
  request(`/attendances/${attendanceId}`, { method: 'DELETE' })

export const getAttendancesByMatch = (matchId) =>
  request(`/attendances/match/${matchId}`)

export const getProfile = () => request('/auth/me')
