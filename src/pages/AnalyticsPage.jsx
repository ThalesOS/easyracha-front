import React, { useEffect, useState } from 'react'
import { getMatches, getRateio, getAttendancesByMatch } from '../services/api'
import { formatCurrency, formatDateTime, getConfirmedCount } from '../utils/format'
import BottomNav from '../components/BottomNav'
import { useAuth } from '../context/AuthContext'

export default function AnalyticsPage() {
  const [matches, setMatches] = useState([])
  const [selectedMatchId, setSelectedMatchId] = useState('')
  const [matchDetails, setMatchDetails] = useState(null)
  const [rateio, setRateio] = useState(null)
  const [attendances, setAttendances] = useState([])
  const [loadingList, setLoadingList] = useState(true)
  const [loadingDetails, setLoadingDetails] = useState(false)
  const [error, setError] = useState(null)

  const { auth, isAdmin } = useAuth()

  // Filtra as partidas visíveis para computação local
  const visibleMatches = isAdmin
    ? matches
    : matches.filter((m) =>
        m.attendances?.some((a) => a.confirmed && a.player?.id === auth?.playerId)
      )

  // Load all matches for the dropdown selection
  useEffect(() => {
    getMatches()
      .then((data) => {
        setMatches(data)
        
        // Determina quais partidas são visíveis para definir a seleção inicial
        const filtered = isAdmin
          ? data
          : data.filter((m) =>
              m.attendances?.some((a) => a.confirmed && a.player?.id === auth?.playerId)
            )

        if (filtered.length > 0) {
          setSelectedMatchId(filtered[0].id)
        }
      })
      .catch((e) => setError('Erro ao carregar lista de rachas: ' + e.message))
      .finally(() => setLoadingList(false))
  }, [isAdmin, auth?.playerId])

  // Load details of the selected match
  useEffect(() => {
    if (!selectedMatchId) return
    setLoadingDetails(true)
    setError(null)

    const selected = matches.find((m) => String(m.id) === String(selectedMatchId))
    setMatchDetails(selected)

    Promise.all([
      getRateio(selectedMatchId),
      getAttendancesByMatch(selectedMatchId)
    ])
    .then(([rateioVal, attendancesList]) => {
      setRateio(parseFloat(rateioVal))
      setAttendances(attendancesList)
    })
    .catch((e) => setError('Erro ao carregar detalhes do racha: ' + e.message))
    .finally(() => setLoadingDetails(false))
  }, [selectedMatchId, matches])

  const confirmedCount = getConfirmedCount(attendances)
  const maxPlayers = matchDetails?.maxPlayers || 1
  const courtCost = matchDetails?.courtCost || 0
  const arrecadado = rateio != null ? rateio * confirmedCount : 0
  const pendente = Math.max(0, courtCost - arrecadado)

  const fillingPercentage = Math.min((confirmedCount / maxPlayers) * 100, 100)
  const paymentPercentage = Math.min((arrecadado / (courtCost || 1)) * 100, 100)

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.title}>Análise Financeira</h1>
      </header>

      {loadingList ? (
        <p style={styles.info}>Carregando painel...</p>
      ) : visibleMatches.length === 0 ? (
        <div style={styles.emptyContainer}>
          <p style={styles.info}>
            {isAdmin 
              ? 'Nenhum racha disponível para análise.' 
              : 'Você ainda não está confirmado em nenhuma partida para visualizar análises.'}
          </p>
        </div>
      ) : (
        <div style={styles.content}>
          {/* Selector */}
          <div style={styles.selectorCard}>
            <label style={styles.selectorLabel}>Selecione um Racha:</label>
            <select
              style={styles.select}
              value={selectedMatchId}
              onChange={(e) => setSelectedMatchId(e.target.value)}
            >
              {visibleMatches.map((m) => {
                const { date, timeRange } = formatDateTime(m.dateTime)
                return (
                  <option key={m.id} value={m.id}>
                    #{m.id} - {m.location} ({date} das {timeRange})
                  </option>
                )
              })}
            </select>
          </div>

          {loadingDetails ? (
            <p style={styles.info}>Buscando dados da análise...</p>
          ) : (
            matchDetails && (
              <div style={styles.analyticsPanel}>
                {/* Informações da Partida */}
                <div style={styles.matchMetaInfo}>
                  <h2 style={styles.matchMetaLocation}>{matchDetails.location}</h2>
                  <p style={styles.matchMetaDateTime}>
                    {formatDateTime(matchDetails.dateTime).date} — {formatDateTime(matchDetails.dateTime).timeRange}
                  </p>
                  {matchDetails.creatorName && (
                    <p style={{ fontSize: 13, color: '#f97316', fontWeight: 600, marginTop: 4 }}>
                      Criado(a) por: <span style={{ color: '#fff' }}>{matchDetails.creatorName}</span>
                    </p>
                  )}
                </div>

                {/* Financial Summary */}
                <div style={styles.grid}>
                  <StatBox
                    label="Custo da Quadra"
                    value={formatCurrency(courtCost)}
                    color="#f97316"
                  />
                  <StatBox
                    label="Divisão por Pessoa"
                    value={rateio != null ? `${formatCurrency(rateio)}` : '—'}
                    color="#fff"
                  />
                </div>

                <div style={styles.grid}>
                  <StatBox
                    label="Arrecadado"
                    value={formatCurrency(arrecadado)}
                    color="#22c55e"
                  />
                  <StatBox
                    label="Restante"
                    value={formatCurrency(pendente)}
                    color={pendente > 0 ? '#ef4444' : '#22c55e'}
                  />
                </div>

                {/* Progress metrics */}
                <div style={styles.metricCard}>
                  <h3 style={styles.cardHeader}>Metas do Racha</h3>
                  
                  {/* Attendance Progress */}
                  <div style={styles.progressSection}>
                    <div style={styles.progressRow}>
                      <span style={styles.progressLabel}>Adesão de Jogadores</span>
                      <span style={styles.progressVal}>
                        {confirmedCount} / {maxPlayers} ({Math.round(fillingPercentage)}%)
                      </span>
                    </div>
                    <div style={styles.progressBg}>
                      <div
                        style={{
                          ...styles.progressFill,
                          width: `${fillingPercentage}%`,
                          background: fillingPercentage >= 100 ? '#22c55e' : '#f97316',
                        }}
                      />
                    </div>
                  </div>

                  {/* Payment Progress */}
                  <div style={styles.progressSection}>
                    <div style={styles.progressRow}>
                      <span style={styles.progressLabel}>Meta de Arrecadação</span>
                      <span style={styles.progressVal}>
                        {Math.round(paymentPercentage)}%
                      </span>
                    </div>
                    <div style={styles.progressBg}>
                      <div
                        style={{
                          ...styles.progressFill,
                          width: `${paymentPercentage}%`,
                          background: '#22c55e',
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Participant list summary */}
                <div style={styles.metricCard}>
                  <h3 style={styles.cardHeader}>Confirmados ({confirmedCount})</h3>
                  {attendances.filter(a => a.confirmed).length === 0 ? (
                    <p style={styles.emptyText}>Nenhuma presença confirmada ainda.</p>
                  ) : (
                    <div style={styles.playerList}>
                      {attendances
                        .filter((a) => a.confirmed)
                        .map((a) => (
                          <div key={a.id} style={styles.playerItem}>
                            <span style={styles.playerName}>{a.player?.name}</span>
                            <span style={styles.playerPhone}>
                              {a.player?.phone
                                ? `(${a.player.phone.slice(0, 2)}) ${a.player.phone.slice(2, 7)}-${a.player.phone.slice(7)}`
                                : 'Sem telefone'}
                            </span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            )
          )}
        </div>
      )}

      {error && <p style={styles.errorText}>{error}</p>}
      <BottomNav />
    </div>
  )
}

function StatBox({ label, value, color }) {
  return (
    <div style={styles.statBox}>
      <span style={styles.statLabel}>{label}</span>
      <span style={{ ...styles.statValue, color }}>{value}</span>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    background: '#111111',
    paddingBottom: 85,
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    padding: '24px 20px 8px',
  },
  title: {
    fontSize: 26,
    fontWeight: 800,
    color: '#fff',
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    padding: '0 16px',
  },
  selectorCard: {
    background: '#1c1c1c',
    borderRadius: 14,
    padding: '16px',
    border: '1px solid #2e2e2e',
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  selectorLabel: {
    fontSize: 12,
    color: '#9ca3af',
    fontWeight: 600,
    textTransform: 'uppercase',
  },
  select: {
    background: '#2a2a2a',
    border: '1px solid #3a3a3a',
    borderRadius: 10,
    padding: '12px',
    color: '#fff',
    fontSize: 14,
    outline: 'none',
    width: '100%',
  },
  analyticsPanel: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  matchMetaInfo: {
    background: '#1c1c1c',
    borderRadius: 14,
    padding: '16px',
    border: '1px solid #2e2e2e',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  matchMetaLocation: {
    fontSize: 18,
    fontWeight: 800,
    color: '#fff',
  },
  matchMetaDateTime: {
    fontSize: 14,
    color: '#9ca3af',
  },
  grid: {
    display: 'flex',
    gap: 12,
  },
  statBox: {
    flex: 1,
    background: '#1c1c1c',
    border: '1px solid #2e2e2e',
    borderRadius: 14,
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#9ca3af',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 800,
  },
  metricCard: {
    background: '#1c1c1c',
    borderRadius: 14,
    padding: '18px 16px',
    border: '1px solid #2e2e2e',
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
  },
  cardHeader: {
    fontSize: 15,
    fontWeight: 700,
    color: '#fff',
  },
  progressSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  progressRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: 12,
  },
  progressLabel: {
    color: '#9ca3af',
  },
  progressVal: {
    color: '#fff',
    fontWeight: 650,
  },
  progressBg: {
    height: 8,
    background: '#2e2e2e',
    borderRadius: 99,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 99,
    transition: 'width 0.4s ease',
  },
  playerList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  playerItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 8,
    borderBottom: '1px solid #2e2e2e',
  },
  playerName: {
    fontSize: 14,
    color: '#fff',
    fontWeight: 500,
  },
  playerPhone: {
    fontSize: 12,
    color: '#6b7280',
  },
  emptyText: {
    color: '#6b7280',
    fontSize: 13,
  },
  errorText: {
    color: '#ef4444',
    textAlign: 'center',
    padding: '16px',
  },
  info: {
    color: '#9ca3af',
    textAlign: 'center',
    padding: '40px 0',
  },
  emptyContainer: {
    padding: '40px 20px',
    textAlign: 'center',
    background: '#1c1c1c',
    borderRadius: 14,
    margin: '0 16px',
    border: '1px solid #2e2e2e',
  },
}
