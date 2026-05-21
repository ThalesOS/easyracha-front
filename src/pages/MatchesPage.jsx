import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getMatches, getRateio } from '../services/api'
import { formatDateTime, formatCurrency, getConfirmedCount } from '../utils/format'
import BottomNav from '../components/BottomNav'
import NovaPartidaModal from '../components/NovaPartidaModal'
import { useAuth } from '../context/AuthContext'

export default function MatchesPage() {
  const [matches, setMatches] = useState([])
  const [rateios, setRateios] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()
  const { isAdmin, auth } = useAuth()

  async function loadMatches() {
    setLoading(true)
    setError(null)
    try {
      const data = await getMatches()
      setMatches(data)
      const results = await Promise.allSettled(
        data.map((m) => getRateio(m.id).then((v) => ({ id: m.id, value: v })))
      )
      const map = {}
      results.forEach((r) => {
        if (r.status === 'fulfilled') map[r.value.id] = r.value.value
      })
      setRateios(map)
    } catch (e) {
      setError('Erro ao carregar partidas: ' + e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadMatches() }, [])

  // Filter by ID or location
  const filtered = matches.filter((m) => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    return (
      String(m.id).includes(q) ||
      m.location.toLowerCase().includes(q)
    )
  })

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <span style={styles.logo}>EasyRacha</span>
          {auth?.name && <p style={styles.userName}>Olá, {auth.name.split(' ')[0]}</p>}
        </div>
        {isAdmin && (
          <button style={styles.addBtn} aria-label="Nova partida" onClick={() => setShowModal(true)}>
            <span style={{ fontSize: 22, lineHeight: 1 }}>+</span>
          </button>
        )}
      </header>

      <h1 style={styles.title}>Rachas Disponíveis</h1>

      {/* Search bar */}
      <div style={styles.searchWrap}>
        <SearchIcon />
        <input
          style={styles.searchInput}
          placeholder="Buscar por ID ou local..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button style={styles.clearBtn} onClick={() => setSearch('')} aria-label="Limpar">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6l12 12" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </div>

      <div style={styles.list}>
        {loading && <p style={styles.info}>Carregando partidas...</p>}
        {error && (
          <>
            <p style={styles.errorText}>{error}</p>
            <button style={styles.retryBtn} onClick={loadMatches}>Tentar novamente</button>
          </>
        )}
        {!loading && !error && filtered.length === 0 && (
          <p style={styles.info}>
            {search ? `Nenhuma partida encontrada para "${search}".` : 'Nenhuma partida disponível.'}
          </p>
        )}
        {filtered.map((match) => (
          <MatchCard
            key={match.id}
            match={match}
            rateio={rateios[match.id]}
            isAdmin={isAdmin}
            onCheckin={() => navigate(`/checkin/${match.id}`)}
            onRateio={() => navigate(`/rateio/${match.id}`)}
            onRefresh={loadMatches}
          />
        ))}
      </div>

      <BottomNav />

      {showModal && (
        <NovaPartidaModal
          onClose={() => setShowModal(false)}
          onCreated={() => { setShowModal(false); loadMatches() }}
        />
      )}
    </div>
  )
}

function MatchCard({ match, rateio, isAdmin, onCheckin, onRateio, onRefresh }) {
  const confirmed = getConfirmedCount(match.attendances)
  const { date, timeRange } = formatDateTime(match.dateTime)
  const progress = Math.min((confirmed / match.maxPlayers) * 100, 100)
  const { auth } = useAuth()

  // Verifica se o jogador logado já está confirmado nesta partida
  const isAlreadyConfirmed = match.attendances?.some(
    (a) => a.confirmed && a.player?.id === auth?.playerId
  )

  return (
    <div style={styles.card}>
      {/* ID badge + header */}
      <div style={styles.cardHeader}>
        <div style={styles.idBadge}>
          <span style={styles.idText}>#{match.id}</span>
        </div>
        <h2 style={styles.cardTitle}>{match.location}</h2>
        {(isAdmin || isAlreadyConfirmed) && (
          <button style={styles.rateioLink} onClick={onRateio}>Rateio</button>
        )}
      </div>

      <div style={styles.cardRow}>
        <CalendarIcon />
        <span style={styles.cardMeta}>{date} ({timeRange})</span>
      </div>

      <div style={styles.cardRow}>
        <span style={styles.costLabel}>
          Custo:{' '}
          <span style={styles.costValue}>
            {rateio != null
              ? `${formatCurrency(parseFloat(rateio))}/pessoa`
              : `${formatCurrency(match.courtCost / (match.maxPlayers || 1))}/pessoa`}
          </span>
        </span>
      </div>

      {match.creatorName && (
        <div style={{ ...styles.cardRow, marginTop: -2, marginBottom: 4 }}>
          <span style={{ fontSize: 13, color: '#9ca3af' }}>
            Criado(a) por: <span style={{ color: '#fff', fontWeight: 600 }}>{match.creatorName}</span>
          </span>
        </div>
      )}

      <div style={styles.progressWrapper}>
        <div style={styles.progressBg}>
          <div style={{ ...styles.progressFill, width: `${progress}%`, background: progress >= 100 ? '#22c55e' : '#f97316' }} />
        </div>
        <span style={styles.progressLabel}>{confirmed}/{match.maxPlayers} Confirmados</span>
      </div>

      {isAlreadyConfirmed ? (
        <button style={{ ...styles.confirmBtn, background: '#22c55e', boxShadow: 'none' }} onClick={onRateio}>
          Presença Confirmada (Ver Rateio)
        </button>
      ) : (
        <button style={styles.confirmBtn} onClick={onCheckin}>
          Confirmar Presença
        </button>
      )}
    </div>
  )
}

// ── Icons ──────────────────────────────────────────────────────────────────────

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
      <circle cx="11" cy="11" r="8" stroke="#6b7280" strokeWidth="2" />
      <path d="M21 21l-4.35-4.35" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function CalendarIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ marginRight: 4, flexShrink: 0 }}>
      <rect x="3" y="4" width="18" height="18" rx="2" stroke="#9ca3af" strokeWidth="2" />
      <path d="M16 2v4M8 2v4M3 10h18" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

// ── Styles ─────────────────────────────────────────────────────────────────────

const styles = {
  page: { minHeight: '100vh', background: '#111111', paddingBottom: 80 },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 20px 8px',
  },
  logo: { color: '#f97316', fontWeight: 700, fontSize: 18 },
  userName: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  addBtn: {
    background: '#f97316',
    color: '#fff',
    width: 36,
    height: 36,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: 22,
  },
  title: { fontSize: 26, fontWeight: 800, padding: '4px 20px 12px', color: '#fff' },
  searchWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    margin: '0 16px 16px',
    background: '#1c1c1c',
    borderRadius: 12,
    padding: '12px 14px',
    border: '1px solid #2e2e2e',
  },
  searchInput: {
    flex: 1,
    background: 'none',
    border: 'none',
    color: '#fff',
    fontSize: 14,
    outline: 'none',
  },
  clearBtn: { background: 'none', padding: 0, display: 'flex' },
  list: { display: 'flex', flexDirection: 'column', gap: 12, padding: '0 16px' },
  card: {
    background: '#1c1c1c',
    borderRadius: 14,
    padding: '14px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  cardHeader: { display: 'flex', alignItems: 'center', gap: 8 },
  idBadge: {
    background: '#2a2a2a',
    borderRadius: 6,
    padding: '2px 7px',
    flexShrink: 0,
  },
  idText: { fontSize: 11, color: '#f97316', fontWeight: 700 },
  cardTitle: { fontSize: 15, fontWeight: 700, color: '#fff', flex: 1 },
  rateioLink: {
    background: 'none',
    color: '#f97316',
    fontSize: 12,
    fontWeight: 600,
    whiteSpace: 'nowrap',
  },
  cardRow: { display: 'flex', alignItems: 'center' },
  cardMeta: { fontSize: 13, color: '#9ca3af' },
  costLabel: { fontSize: 13, color: '#9ca3af' },
  costValue: { color: '#fff', fontWeight: 600 },
  progressWrapper: { display: 'flex', alignItems: 'center', gap: 10, marginTop: 2 },
  progressBg: { flex: 1, height: 6, background: '#2e2e2e', borderRadius: 99, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 99, transition: 'width 0.4s ease' },
  progressLabel: { fontSize: 12, color: '#9ca3af', whiteSpace: 'nowrap' },
  confirmBtn: {
    marginTop: 4,
    background: '#f97316',
    color: '#fff',
    fontWeight: 700,
    fontSize: 15,
    borderRadius: 12,
    padding: '13px 0',
    width: '100%',
  },
  retryBtn: {
    background: 'none',
    color: '#f97316',
    fontSize: 14,
    fontWeight: 600,
    padding: '8px 0',
    display: 'block',
    margin: '4px auto 0',
  },
  info: { color: '#9ca3af', textAlign: 'center', padding: '40px 0' },
  errorText: { color: '#ef4444', textAlign: 'center', padding: '20px 0 4px', fontSize: 14 },
}
