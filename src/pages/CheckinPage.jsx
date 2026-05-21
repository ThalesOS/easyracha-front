import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getMatch, confirmAttendance } from '../services/api'
import { useAuth } from '../context/AuthContext'
import BackButton from '../components/BackButton'

export default function CheckinPage() {
  const { matchId } = useParams()
  const navigate = useNavigate()
  const { auth } = useAuth()

  const [match, setMatch] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [step, setStep] = useState(1) // 1 = confirm, 2 = success
  const [phone, setPhone] = useState('')
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    if (auth?.phone && auth.phone !== 'Não informado') {
      setPhone(auth.phone)
    }
  }, [auth?.phone])

  useEffect(() => {
    getMatch(matchId)
      .then(setMatch)
      .catch((e) => console.warn('Não foi possível carregar dados da partida:', e.message))
  }, [matchId])

  async function handleConfirm(goToRateio = false) {
    const playerId = auth?.playerId
    if (!playerId) {
      setError('ID do jogador não encontrado. Tente recarregar a página.')
      return
    }

    if (!phone.trim()) {
      setError('Por favor, informe seu número de telefone (WhatsApp) para confirmar.')
      return
    }

    setError(null)
    setLoading(true)

    try {
      await confirmAttendance(playerId, matchId, phone)
      if (goToRateio) {
        navigate(`/rateio/${matchId}`)
      } else {
        setStep(2)
      }
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const matchName = match ? match.location : `Partida #${matchId}`

  const isAlreadyConfirmed = match?.attendances?.some(
    (a) => a.confirmed && a.player?.id === auth?.playerId
  )

  if (isAlreadyConfirmed) {
    return (
      <div style={styles.page}>
        <BackButton onClick={() => navigate('/')} />
        <div style={styles.successBox}>
          <div style={styles.successIcon}>✓</div>
          <h2 style={styles.successTitle}>Você já confirmou presença!</h2>
          <p style={styles.successSub}>{matchName}</p>
          <button style={styles.primaryBtn} onClick={() => navigate(`/rateio/${matchId}`)}>
            Ver Rateio
          </button>
          <button style={styles.ghostBtn} onClick={() => navigate('/')}>
            Voltar às partidas
          </button>
        </div>
      </div>
    )
  }

  if (step === 2) {
    return (
      <div style={styles.page}>
        <BackButton onClick={() => navigate('/')} />
        <div style={styles.successBox}>
          <div style={styles.successIcon}>✓</div>
          <h2 style={styles.successTitle}>Presença confirmada!</h2>
          <p style={styles.successSub}>{matchName}</p>
          <button style={styles.primaryBtn} onClick={() => navigate(`/rateio/${matchId}`)}>
            Ver Rateio
          </button>
          <button style={styles.ghostBtn} onClick={() => navigate('/')}>
            Voltar às partidas
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={styles.page}>
      <BackButton onClick={() => navigate('/')} />

      <div style={styles.stepRow}>
        <div style={styles.stepBar}>
          <div style={{ ...styles.stepFill, width: '50%' }} />
        </div>
        <span style={styles.stepLabel}>Passo 1 de 2</span>
      </div>

      <h1 style={styles.title}>Confirmar Presença</h1>

      <div style={styles.illustration}>
        <SoccerIcon />
      </div>

      <div style={styles.form}>
        <div style={styles.infoCard}>
          <p style={styles.infoLabel}>Racha</p>
          <p style={styles.infoValue}>{matchName}</p>
          {match?.creatorName && (
            <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>
              Criado(a) por: <span style={{ color: '#f97316', fontWeight: 600 }}>{match.creatorName}</span>
            </p>
          )}
          
          <div style={{ height: 1, background: '#2e2e2e', margin: '12px 0' }} />
          
          <p style={styles.infoLabel}>Jogador Autenticado</p>
          <p style={styles.infoValue}>{auth?.name || 'Carregando...'}</p>
          <p style={styles.infoSub}>{auth?.email}</p>
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.inputLabel}>WhatsApp / Telefone de Contato</label>
          <input
            type="text"
            placeholder="Ex: (83) 99999-9999"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            style={{
              ...styles.input,
              borderColor: focused ? '#f97316' : '#2e2e2e',
              boxShadow: focused ? '0 0 8px rgba(249, 115, 22, 0.15)' : 'none'
            }}
            disabled={loading}
          />
        </div>

        {error && <p style={styles.errorText}>{error}</p>}

        <button
          style={{ ...styles.primaryBtn, opacity: loading || !auth?.playerId ? 0.7 : 1 }}
          onClick={() => handleConfirm(false)}
          disabled={loading || !auth?.playerId}
        >
          {loading ? 'Confirmando...' : 'Confirmar Presença'}
        </button>

        <button
          style={{ ...styles.secondaryBtn, opacity: loading || !auth?.playerId ? 0.7 : 1 }}
          onClick={() => handleConfirm(true)}
          disabled={loading || !auth?.playerId}
        >
          {loading ? 'Confirmando...' : 'Confirmar e Ver Rateio'}
        </button>

        <button
          style={styles.ghostBtn}
          onClick={() => navigate('/')}
          disabled={loading}
        >
          Cancelar
        </button>
      </div>
    </div>
  )
}



function SoccerIcon() {
  return (
    <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
      <circle cx="40" cy="18" r="8" stroke="#f97316" strokeWidth="3" fill="none" />
      <path d="M28 36c0-6.627 5.373-12 12-12h0c6.627 0 12 5.373 12 12v10H28V36z" stroke="#f97316" strokeWidth="3" fill="none" />
      <path d="M28 38l-8 10" stroke="#f97316" strokeWidth="3" strokeLinecap="round" />
      <path d="M52 38l10-6" stroke="#f97316" strokeWidth="3" strokeLinecap="round" />
      <path d="M34 46v14" stroke="#f97316" strokeWidth="3" strokeLinecap="round" />
      <path d="M46 46l6 12" stroke="#f97316" strokeWidth="3" strokeLinecap="round" />
      <circle cx="58" cy="62" r="6" stroke="#f97316" strokeWidth="2.5" fill="none" />
      <path d="M54 60l4 4M58 56v4M62 60l-4 4" stroke="#f97316" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    background: '#111111',
    padding: '16px 20px 40px',
    display: 'flex',
    flexDirection: 'column',
  },
  stepRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  stepBar: {
    flex: 1,
    height: 4,
    background: '#2e2e2e',
    borderRadius: 99,
    overflow: 'hidden',
  },
  stepFill: {
    height: '100%',
    background: '#f97316',
    borderRadius: 99,
  },
  stepLabel: {
    fontSize: 13,
    color: '#9ca3af',
    whiteSpace: 'nowrap',
  },
  title: {
    fontSize: 22,
    fontWeight: 800,
    color: '#f97316',
    marginBottom: 8,
    textAlign: 'center',
  },
  illustration: {
    display: 'flex',
    justifyContent: 'center',
    margin: '16px 0 24px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
  },
  infoCard: {
    background: '#1c1c1c',
    borderRadius: 14,
    padding: '16px 18px',
    border: '1px solid #2e2e2e',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 11,
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 700,
  },
  infoSub: {
    fontSize: 13,
    color: '#9ca3af',
    marginTop: 2,
  },
  primaryBtn: {
    background: '#f97316',
    color: '#fff',
    fontWeight: 700,
    fontSize: 16,
    borderRadius: 12,
    padding: '16px 0',
    width: '100%',
    marginTop: 4,
    transition: 'background 0.2s',
  },
  secondaryBtn: {
    background: 'transparent',
    color: '#f97316',
    fontWeight: 700,
    fontSize: 16,
    borderRadius: 12,
    padding: '16px 0',
    width: '100%',
    border: '2px solid #f97316',
    transition: 'background 0.2s',
  },
  ghostBtn: {
    background: 'transparent',
    color: '#9ca3af',
    fontWeight: 600,
    fontSize: 15,
    borderRadius: 12,
    padding: '14px 0',
    width: '100%',
    border: '1px solid #2e2e2e',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 14,
    textAlign: 'center',
  },
  successBox: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    padding: '0 20px',
  },
  successIcon: {
    width: 72,
    height: 72,
    borderRadius: '50%',
    background: '#22c55e',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 36,
    color: '#fff',
    fontWeight: 700,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 800,
    color: '#fff',
  },
  successSub: {
    fontSize: 15,
    color: '#9ca3af',
    marginBottom: 8,
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    margin: '8px 0',
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: 600,
    color: '#9ca3af',
    paddingLeft: 2,
  },
  input: {
    background: '#1c1c1c',
    border: '1px solid #2e2e2e',
    borderRadius: 12,
    padding: '14px 16px',
    color: '#fff',
    fontSize: 15,
    outline: 'none',
    transition: 'all 0.2s ease',
  },
}
