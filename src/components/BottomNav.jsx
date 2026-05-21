import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

const tabs = [
  {
    key: 'matches',
    label: 'Matches',
    path: '/',
    icon: (active) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="3" width="7" height="7" rx="1.5" fill={active ? '#f97316' : '#6b7280'} />
        <rect x="14" y="3" width="7" height="7" rx="1.5" fill={active ? '#f97316' : '#6b7280'} />
        <rect x="3" y="14" width="7" height="7" rx="1.5" fill={active ? '#f97316' : '#6b7280'} />
        <rect x="14" y="14" width="7" height="7" rx="1.5" fill={active ? '#f97316' : '#6b7280'} />
      </svg>
    ),
  },
  {
    key: 'perfil',
    label: 'Perfil',
    path: '/perfil',
    icon: (active) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="8" r="4" fill={active ? '#f97316' : '#6b7280'} />
        <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke={active ? '#f97316' : '#6b7280'} strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    key: 'analytics',
    label: 'Analytics',
    path: '/analytics',
    icon: (active) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="12" width="4" height="9" rx="1" fill={active ? '#f97316' : '#6b7280'} />
        <rect x="10" y="7" width="4" height="14" rx="1" fill={active ? '#f97316' : '#6b7280'} />
        <rect x="17" y="3" width="4" height="18" rx="1" fill={active ? '#f97316' : '#6b7280'} />
      </svg>
    ),
  },
]

export default function BottomNav() {
  const navigate = useNavigate()
  const location = useLocation()

  // Don't show on checkin/rateio pages
  const hide = ['/checkin', '/rateio'].some((p) => location.pathname.startsWith(p))
  if (hide) return null

  return (
    <nav style={styles.nav}>
      {tabs.map((tab) => {
        const active = location.pathname === tab.path
        return (
          <button
            key={tab.key}
            onClick={() => navigate(tab.path)}
            style={styles.tab}
            aria-label={tab.label}
          >
            {tab.icon(active)}
            <span style={{ ...styles.label, color: active ? '#f97316' : '#6b7280' }}>
              {tab.label}
            </span>
          </button>
        )
      })}
    </nav>
  )
}

const styles = {
  nav: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    height: 64,
    background: '#1c1c1c',
    borderTop: '1px solid #2e2e2e',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-around',
    zIndex: 100,
  },
  tab: {
    background: 'none',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    padding: '6px 20px',
  },
  label: {
    fontSize: 11,
    fontWeight: 500,
  },
}
