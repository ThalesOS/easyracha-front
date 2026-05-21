import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getMatch, getRateio, getAttendancesByMatch, cancelAttendance } from '../services/api'
import { formatCurrency, getConfirmedCount } from '../utils/format'
import { useAuth } from '../context/AuthContext'
import BackButton from '../components/BackButton'

export default function RateioPage() {
  const { matchId } = useParams()
  const navigate = useNavigate()
  const { isAdmin, auth } = useAuth()

  const [match, setMatch] = useState(null)
  const [rateio, setRateio] = useState(null)
  const [attendances, setAttendances] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  async function load() {
    try {
      const [matchData, rateioData, attendancesData] = await Promise.all([
        getMatch(matchId),
        getRateio(matchId),
        getAttendancesByMatch(matchId),
      ])
      setMatch(matchData)
      setRateio(parseFloat(rateioData))
      setAttendances(attendancesData)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [matchId])

  async function handleRemove(attendanceId) {
    if (!window.confirm('Deseja realmente cancelar esta presença?')) return
    try {
      setLoading(true)
      await cancelAttendance(attendanceId)
      await load()
    } catch (e) {
      alert('Erro ao remover presença: ' + e.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div style={styles.page}>
        <p style={styles.info}>Carregando rateio...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div style={styles.page}>
        <BackButton onClick={() => navigate(-1)} />
        <p style={styles.errorText}>{error}</p>
      </div>
    )
  }

  const confirmed = attendances.filter((a) => a.confirmed)
  const pending = match ? Math.max(0, match.maxPlayers - confirmed.length) : 0
  const courtCost = match?.courtCost ?? 0
  const arrecadado = rateio != null ? rateio * confirmed.length : 0

  const myAttendance = confirmed.find((a) => a.player?.id === auth?.playerId)

  if (!isAdmin && !myAttendance) {
    return (
      <div style={styles.page}>
        <BackButton onClick={() => navigate('/')} />
        <div style={{ ...styles.section, textAlign: 'center', margin: '40px 16px', padding: '32px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <h2 style={{ color: '#ef4444', fontSize: 18, fontWeight: 700 }}>Acesso Restrito</h2>
          <p style={{ color: '#9ca3af', fontSize: 14, lineHeight: '1.5', maxWidth: 280 }}>
            Você precisa confirmar presença nesta partida para visualizar os detalhes e divisão do rateio.
          </p>
          <button style={styles.confirmBtn} onClick={() => navigate(`/checkin/${matchId}`)}>
            Confirmar Presença
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={styles.page}>
      <BackButton onClick={() => navigate(-1)} />

      {/* Rateio header */}
      <div style={styles.rateioHeader}>
        <h2 style={{ fontSize: 18, fontWeight: 800, color: '#fff', marginBottom: 2 }}>{match?.location}</h2>
        {match?.creatorName && (
          <p style={{ fontSize: 13, color: '#9ca3af', marginBottom: 12 }}>
            Criado por: <span style={{ color: '#f97316', fontWeight: 600 }}>{match.creatorName}</span>
          </p>
        )}
        <h1 style={styles.rateioValue}>
          Rateio Atual: {rateio != null ? formatCurrency(rateio) : '—'}
        </h1>
        <p style={styles.rateioSub}>por pessoa</p>
      </div>

      {/* Donut chart */}
      <div style={styles.chartWrapper}>
        <DonutChart courtCost={courtCost} arrecadado={arrecadado} />
        <div style={styles.legend}>
          <LegendItem color="#f97316" label="Custo da Quadra" />
          <LegendItem color="#6b7280" label="Arrecadado" />
        </div>
      </div>

      {/* Confirmed players */}
      <Section title="Confirmados" icon={<CheckIcon />}>
        {confirmed.length === 0 ? (
          <p style={styles.emptyText}>Nenhum confirmado ainda.</p>
        ) : (
          <div style={styles.playerGrid}>
            {confirmed.map((a) => {
              const isSelf = auth?.playerId && auth.playerId === a.player?.id;
              const canRemove = isAdmin || isSelf;
              return (
                <PlayerAvatar 
                  key={a.id} 
                  player={a.player} 
                  confirmed 
                  canRemove={canRemove} 
                  onRemove={() => handleRemove(a.id)} 
                  showPhone={isAdmin}
                />
              )
            })}
          </div>
        )}
      </Section>

      {/* Pending slots */}
      <Section title="Faltam Confirmar" icon={<PersonAddIcon />}>
        {pending === 0 ? (
          <p style={styles.emptyText}>Partida completa!</p>
        ) : (
          <div style={styles.playerGrid}>
            {Array.from({ length: pending }).map((_, i) => (
              <EmptySlot key={i} />
            ))}
          </div>
        )}
      </Section>

      {/* Sair da Partida button */}
      {myAttendance && (
        <button style={styles.leaveMatchBtn} onClick={() => handleRemove(myAttendance.id)}>
          Sair da Partida
        </button>
      )}

      {/* Share button */}
      <button style={styles.shareBtn} onClick={handleShare}>
        Compartilhar Rateio
      </button>
    </div>
  )

  function handleShare() {
    const text = `EasyRacha 🟠\n${match?.location ?? ''}\nRateio: ${formatCurrency(rateio ?? 0)}/pessoa\nConfirmados: ${confirmed.length}/${match?.maxPlayers ?? 0}`
    if (navigator.share) {
      navigator.share({ title: 'EasyRacha', text }).catch(() => {})
    } else {
      navigator.clipboard.writeText(text).then(() => alert('Copiado para a área de transferência!'))
    }
  }
}

// ── Sub-components ─────────────────────────────────────────────────────────────



function Section({ title, icon, children }) {
  return (
    <div style={styles.section}>
      <div style={styles.sectionHeader}>
        <span style={styles.sectionTitle}>{title}</span>
        {icon}
      </div>
      {children}
    </div>
  )
}

function PlayerAvatar({ player, confirmed, canRemove, onRemove, showPhone }) {
  const initials = player?.name
    ? player.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
    : '?'

  const tooltip = player?.name 
    ? `${player.name}${player.phone ? ` (${player.phone})` : ''}` 
    : ''

  return (
    <div style={styles.avatarWrapper} title={tooltip}>
      <div style={styles.avatar}>{initials}</div>
      {confirmed && (
        <div style={styles.avatarBadge}>
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <circle cx="5" cy="5" r="5" fill="#22c55e" />
            <path d="M3 5l1.5 1.5L7 3.5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      )}
      {canRemove && (
        <button style={styles.removeBtn} onClick={onRemove} title="Remover presença" aria-label="Remover">
          <svg width="8" height="8" viewBox="0 0 24 24" fill="none">
            <path d="M18 6L6 18M6 6l12 12" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </button>
      )}
      <span style={styles.avatarName}>{player?.name?.split(' ')[0] ?? '?'}</span>
      {showPhone && player?.phone && player.phone !== 'Não informado' && (
        <span style={styles.avatarPhone}>{player.phone}</span>
      )}
    </div>
  )
}

function EmptySlot() {
  return (
    <div style={styles.avatarWrapper}>
      <div style={{ ...styles.avatar, background: '#2a2a2a', border: '2px dashed #3a3a3a' }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="8" r="4" stroke="#6b7280" strokeWidth="2" />
          <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <span style={{ ...styles.avatarName, color: '#6b7280' }}>—</span>
    </div>
  )
}

function LegendItem({ color, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <div style={{ width: 10, height: 10, borderRadius: '50%', background: color }} />
      <span style={{ fontSize: 12, color: '#9ca3af' }}>{label}</span>
    </div>
  )
}

function CheckIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="#22c55e" strokeWidth="2" />
      <path d="M8 12l3 3 5-5" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function PersonAddIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <circle cx="10" cy="8" r="4" stroke="#9ca3af" strokeWidth="2" />
      <path d="M2 20c0-4 3.6-7 8-7" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" />
      <path d="M19 12v6M16 15h6" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function DonutChart({ courtCost, arrecadado }) {
  const size = 160
  const cx = size / 2
  const cy = size / 2
  const r = 58
  const strokeWidth = 22
  const circumference = 2 * Math.PI * r

  const total = courtCost > 0 ? courtCost : 1
  const arrecadadoRatio = Math.min(arrecadado / total, 1)
  const courtRatio = 1 - arrecadadoRatio

  const courtDash = courtRatio * circumference
  const arrecadadoDash = arrecadadoRatio * circumference

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle
        cx={cx} cy={cy} r={r}
        fill="none"
        stroke="#2a2a2a"
        strokeWidth={strokeWidth}
      />
      <circle
        cx={cx} cy={cy} r={r}
        fill="none"
        stroke="#f97316"
        strokeWidth={strokeWidth}
        strokeDasharray={`${courtDash} ${circumference - courtDash}`}
        strokeDashoffset={circumference * 0.25}
        strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 0.6s ease' }}
      />
      <circle
        cx={cx} cy={cy} r={r}
        fill="none"
        stroke="#6b7280"
        strokeWidth={strokeWidth}
        strokeDasharray={`${arrecadadoDash} ${circumference - arrecadadoDash}`}
        strokeDashoffset={circumference * 0.25 - courtDash}
        strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 0.6s ease' }}
      />
      <rect x={cx - 14} y={cy - 2} width={6} height={14} rx={2} fill="#f97316" />
      <rect x={cx - 4} y={cy - 8} width={6} height={20} rx={2} fill="#9ca3af" />
      <rect x={cx + 6} y={cy - 14} width={6} height={26} rx={2} fill="#f97316" opacity="0.6" />
    </svg>
  )
}

// ── Styles ─────────────────────────────────────────────────────────────────────

const styles = {
  page: {
    minHeight: '100vh',
    background: '#111111',
    padding: '16px 20px 40px',
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  rateioHeader: {
    textAlign: 'center',
  },
  rateioValue: {
    fontSize: 22,
    fontWeight: 800,
    color: '#f97316',
  },
  rateioSub: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 2,
  },
  chartWrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 10,
  },
  legend: {
    display: 'flex',
    gap: 16,
  },
  section: {
    background: '#1c1c1c',
    borderRadius: 14,
    padding: '14px 16px',
  },
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: '#fff',
  },
  playerGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 12,
  },
  avatarWrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    position: 'relative',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: '50%',
    background: '#3a3a3a',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 16,
    fontWeight: 700,
    color: '#fff',
  },
  avatarBadge: {
    position: 'absolute',
    bottom: 18,
    right: -2,
  },
  removeBtn: {
    position: 'absolute',
    top: -2,
    right: -2,
    background: '#ef4444',
    border: 'none',
    borderRadius: '50%',
    width: 16,
    height: 16,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    padding: 0,
    boxShadow: '0 1px 3px rgba(0,0,0,0.5)',
  },
  avatarName: {
    fontSize: 11,
    color: '#9ca3af',
    maxWidth: 52,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    textAlign: 'center',
  },
  avatarPhone: {
    fontSize: 8.5,
    color: '#a1a1aa',
    maxWidth: 60,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    textAlign: 'center',
    marginTop: 1,
  },
  emptyText: {
    color: '#6b7280',
    fontSize: 14,
  },
  shareBtn: {
    background: '#1c1c1c',
    color: '#fff',
    fontWeight: 700,
    fontSize: 16,
    borderRadius: 12,
    padding: '16px 0',
    width: '100%',
    border: '1px solid #2e2e2e',
    marginTop: 4,
  },
  leaveMatchBtn: {
    width: '100%',
    background: 'rgba(239, 68, 68, 0.08)',
    border: '1px solid rgba(239, 68, 68, 0.3)',
    borderRadius: 12,
    padding: '16px 0',
    color: '#ef4444',
    fontSize: 16,
    fontWeight: 700,
    marginTop: 12,
    cursor: 'pointer',
  },
  confirmBtn: {
    background: '#f97316',
    color: '#fff',
    fontWeight: 700,
    fontSize: 16,
    borderRadius: 12,
    padding: '14px 28px',
    border: 'none',
    cursor: 'pointer',
    boxShadow: '0 4px 6px -1px rgba(249, 115, 22, 0.2)',
  },
  info: {
    color: '#9ca3af',
    textAlign: 'center',
    padding: '40px 0',
  },
  errorText: {
    color: '#ef4444',
    textAlign: 'center',
    padding: '40px 0',
  },
}
