import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import BottomNav from '../components/BottomNav'
import { getProfile } from '../services/api'

export default function PerfilPage() {
  const { auth, logout, setAuth } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Fetch the latest profile data on mount to ensure matchesCount is fresh
  useEffect(() => {
    if (!auth?.token) return
    setLoading(true)
    getProfile()
    .then(profile => {
      setAuth(prev => {
        if (!prev) return prev
        return {
          ...prev,
          playerId: profile.playerId,
          matchesCount: profile.matchesCount,
          name: profile.name,
          email: profile.email,
          role: profile.role,
          phone: profile.phone
        }
      })
    })
    .catch(err => {
      console.warn(err)
      setError('Não foi possível carregar as estatísticas mais recentes.')
    })
    .finally(() => setLoading(false))
  }, [auth?.token])

  const initials = auth?.name
    ? auth.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
    : 'U'

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.title}>Meu Perfil</h1>
      </header>

      <div style={styles.profileCard}>
        <div style={styles.avatarWrapper}>
          <div style={styles.avatar}>{initials}</div>
          <div style={styles.roleBadge}>
            {auth?.role === 'ADMIN' ? 'Administrador' : 'Jogador'}
          </div>
        </div>

        <h2 style={styles.name}>{auth?.name || 'Carregando...'}</h2>
        <p style={styles.email}>{auth?.email || '—'}</p>
      </div>

      <div style={styles.statsSection}>
        <h3 style={styles.sectionTitle}>Suas Estatísticas</h3>
        
        <div style={styles.statCard}>
          <div style={styles.statIconWrap}>
            <SoccerIcon />
          </div>
          <div style={styles.statDetails}>
            <span style={styles.statValue}>
              {loading ? '...' : auth?.matchesCount ?? 0}
            </span>
            <span style={styles.statLabel}>Rachas Inscritos</span>
          </div>
        </div>
        {error && <p style={styles.errorText}>{error}</p>}
      </div>

      <div style={styles.actionSection}>
        <button style={styles.logoutBtn} onClick={logout}>
          <LogoutIcon />
          Sair da Conta
        </button>
      </div>

      <BottomNav />
    </div>
  )
}

function SoccerIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="#f97316" strokeWidth="2" />
      <path d="M12 2v20M2 12h20M12 12l-7-7M12 12l7 7M12 12l-7 7M12 12l7-7" stroke="#f97316" strokeWidth="1" strokeDasharray="3 3" />
      <circle cx="12" cy="12" r="4" stroke="#f97316" strokeWidth="2" fill="#1c1c1c" />
    </svg>
  )
}

function LogoutIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ marginRight: 8 }}>
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    background: '#111111',
    paddingBottom: 80,
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  header: {
    padding: '24px 20px 8px',
  },
  title: {
    fontSize: 26,
    fontWeight: 800,
    color: '#fff',
  },
  profileCard: {
    background: '#1c1c1c',
    borderRadius: 20,
    margin: '0 16px',
    padding: '24px 16px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    border: '1px solid #2e2e2e',
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #f97316, #d97706)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 28,
    fontWeight: 850,
    color: '#fff',
    boxShadow: '0 4px 12px rgba(249, 115, 22, 0.2)',
  },
  roleBadge: {
    position: 'absolute',
    bottom: -6,
    left: '50%',
    transform: 'translateX(-50%)',
    background: '#2a2a2a',
    border: '1px solid #3a3a3a',
    borderRadius: 20,
    padding: '3px 12px',
    fontSize: 11,
    fontWeight: 600,
    color: '#f97316',
    whiteSpace: 'nowrap',
  },
  name: {
    fontSize: 20,
    fontWeight: 800,
    color: '#fff',
    marginTop: 8,
  },
  email: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 4,
  },
  statsSection: {
    margin: '0 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: '#fff',
    paddingLeft: 4,
  },
  statCard: {
    background: '#1c1c1c',
    border: '1px solid #2e2e2e',
    borderRadius: 14,
    padding: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: 16,
  },
  statIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 12,
    background: 'rgba(249, 115, 22, 0.08)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statDetails: {
    display: 'flex',
    flexDirection: 'column',
  },
  statValue: {
    fontSize: 22,
    fontWeight: 800,
    color: '#fff',
  },
  statLabel: {
    fontSize: 13,
    color: '#9ca3af',
  },
  actionSection: {
    margin: 'auto 16px 16px',
  },
  logoutBtn: {
    width: '100%',
    background: 'rgba(239, 68, 68, 0.08)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    borderRadius: 12,
    padding: '14px 0',
    color: '#ef4444',
    fontSize: 15,
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s',
  },
  errorText: {
    color: '#f97316',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
}
