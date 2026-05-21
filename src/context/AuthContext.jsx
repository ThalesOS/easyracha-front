import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'

const AuthContext = createContext(null)

const STORAGE_KEY = 'easyracha_auth'

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => loadFromStorage())

  const login = useCallback((data) => {
    // data = { token, name, email, role }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    setAuth(data)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem('easyracha_player')
    setAuth(null)
  }, [])

  useEffect(() => {
    if (auth?.token) {
      fetch('/api/auth/me', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${auth.token}`
        }
      })
      .then(res => {
        if (res.status === 401 || res.status === 403) {
          logout()
          throw new Error('Sessão expirada ou inválida')
        }
        if (!res.ok) throw new Error('Falha ao buscar perfil')
        return res.json()
      })
      .then(profile => {
        setAuth(prev => {
          if (!prev) return prev
          if (
            prev.playerId === profile.playerId && 
            prev.matchesCount === profile.matchesCount &&
            prev.phone === profile.phone
          ) {
            return prev
          }
          const updated = {
            ...prev,
            playerId: profile.playerId,
            matchesCount: profile.matchesCount,
            name: profile.name,
            email: profile.email,
            role: profile.role,
            phone: profile.phone
          }
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
          return updated
        })
      })
      .catch(err => console.warn('Erro ao atualizar dados do perfil:', err))
    }
  }, [auth?.token, logout])

  const isAdmin = auth?.role === 'ADMIN'
  const token = auth?.token ?? null

  return (
    <AuthContext.Provider value={{ auth, token, isAdmin, login, logout, setAuth }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
