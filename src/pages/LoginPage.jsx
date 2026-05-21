import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authLogin, authRegister, setAuthToken } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'PLAYER' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const { login } = useAuth()
  const navigate = useNavigate()

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)

    if (!form.email || !form.password) {
      setError('Preencha email e senha.')
      return
    }
    if (mode === 'register' && !form.name.trim()) {
      setError('Preencha seu nome.')
      return
    }

    setLoading(true)
    try {
      let data
      if (mode === 'login') {
        data = await authLogin({ email: form.email, password: form.password })
      } else {
        data = await authRegister({
          name: form.name.trim(),
          email: form.email,
          password: form.password,
          role: form.role,
        })
      }
      // data = { token, name, email, role }
      setAuthToken(data.token)
      login(data)
      navigate('/', { replace: true })
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.top}>
        <div style={styles.logoWrap}>
          <div style={styles.logoIcon}>
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="14" stroke="#f97316" strokeWidth="2.5" />
              <path d="M10 16l4 4 8-8" stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span style={styles.logoText}>EasyRacha</span>
        </div>
        <p style={styles.tagline}>Organize seus rachas com facilidade</p>
      </div>

      <div style={styles.card}>
        {/* Tab switcher */}
        <div style={styles.tabs}>
          <button
            style={{ ...styles.tab, ...(mode === 'login' ? styles.tabActive : {}) }}
            onClick={() => { setMode('login'); setError(null) }}
          >
            Entrar
          </button>
          <button
            style={{ ...styles.tab, ...(mode === 'register' ? styles.tabActive : {}) }}
            onClick={() => { setMode('register'); setError(null) }}
          >
            Cadastrar
          </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {mode === 'register' && (
            <div style={styles.field}>
              <label style={styles.label}>Nome completo</label>
              <input
                style={styles.input}
                name="name"
                placeholder="Seu nome"
                value={form.name}
                onChange={handleChange}
                autoComplete="name"
              />
            </div>
          )}

          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input
              style={styles.input}
              name="email"
              type="email"
              placeholder="seu@email.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Senha</label>
            <input
              style={styles.input}
              name="password"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          </div>

          {mode === 'register' && (
            <div style={styles.field}>
              <label style={styles.label}>Tipo de conta</label>
              <div style={styles.roleRow}>
                <button
                  type="button"
                  style={{ ...styles.roleBtn, ...(form.role === 'PLAYER' ? styles.roleBtnActive : {}) }}
                  onClick={() => setForm((p) => ({ ...p, role: 'PLAYER' }))}
                >
                  Jogador
                </button>
                <button
                  type="button"
                  style={{ ...styles.roleBtn, ...(form.role === 'ADMIN' ? styles.roleBtnActive : {}) }}
                  onClick={() => setForm((p) => ({ ...p, role: 'ADMIN' }))}
                >
                  Admin
                </button>
              </div>
            </div>
          )}

          {error && <p style={styles.errorText}>{error}</p>}

          <button
            type="submit"
            style={{ ...styles.submitBtn, opacity: loading ? 0.7 : 1 }}
            disabled={loading}
          >
            {loading
              ? mode === 'login' ? 'Entrando...' : 'Cadastrando...'
              : mode === 'login' ? 'Entrar' : 'Criar conta'}
          </button>
        </form>
      </div>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    background: '#111111',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px 20px',
  },
  top: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: 32,
    gap: 8,
  },
  logoWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  logoIcon: {
    width: 52,
    height: 52,
    background: '#1c1c1c',
    borderRadius: 14,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 28,
    fontWeight: 800,
    color: '#f97316',
  },
  tagline: {
    fontSize: 14,
    color: '#6b7280',
  },
  card: {
    background: '#1c1c1c',
    borderRadius: 20,
    padding: '24px 20px',
    width: '100%',
    maxWidth: 400,
  },
  tabs: {
    display: 'flex',
    background: '#2a2a2a',
    borderRadius: 10,
    padding: 4,
    marginBottom: 24,
    gap: 4,
  },
  tab: {
    flex: 1,
    padding: '10px 0',
    borderRadius: 8,
    background: 'none',
    color: '#6b7280',
    fontWeight: 600,
    fontSize: 14,
    transition: 'all 0.2s',
  },
  tabActive: {
    background: '#f97316',
    color: '#fff',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  label: {
    fontSize: 13,
    color: '#9ca3af',
    fontWeight: 500,
  },
  input: {
    background: '#2a2a2a',
    border: '1px solid #3a3a3a',
    borderRadius: 10,
    padding: '14px 12px',
    color: '#fff',
    fontSize: 15,
    width: '100%',
  },
  roleRow: {
    display: 'flex',
    gap: 10,
  },
  roleBtn: {
    flex: 1,
    padding: '12px 0',
    borderRadius: 10,
    background: '#2a2a2a',
    border: '2px solid #3a3a3a',
    color: '#9ca3af',
    fontWeight: 600,
    fontSize: 14,
    transition: 'all 0.2s',
  },
  roleBtnActive: {
    borderColor: '#f97316',
    color: '#f97316',
    background: 'rgba(249,115,22,0.08)',
  },
  submitBtn: {
    background: '#f97316',
    color: '#fff',
    fontWeight: 700,
    fontSize: 16,
    borderRadius: 12,
    padding: '16px 0',
    width: '100%',
    marginTop: 4,
    transition: 'opacity 0.2s',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 14,
    textAlign: 'center',
    background: 'rgba(239,68,68,0.08)',
    borderRadius: 8,
    padding: '10px 12px',
  },
}
