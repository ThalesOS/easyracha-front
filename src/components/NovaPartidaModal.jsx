import React, { useState } from 'react'
import { createMatch } from '../services/api'

const defaultForm = { location: '', dateTime: '', courtCost: '', maxPlayers: '' }

export default function NovaPartidaModal({ onClose, onCreated }) {
  const [form, setForm] = useState(defaultForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.location || !form.dateTime || !form.courtCost || !form.maxPlayers) {
      setError('Preencha todos os campos.')
      return
    }
    setError(null)
    setLoading(true)
    try {
      await createMatch({
        location: form.location.trim(),
        dateTime: new Date(form.dateTime).toISOString(),
        courtCost: parseFloat(form.courtCost),
        maxPlayers: parseInt(form.maxPlayers, 10),
      })
      onCreated()
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      {/* Modal centralizado no meio da tela */}
      <div style={styles.modal}>
        <div style={styles.modalHeader}>
          <h2 style={styles.modalTitle}>Nova Partida</h2>
          <button style={styles.closeBtn} onClick={onClose} aria-label="Fechar">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6l12 12" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Local</label>
            <input style={styles.input} name="location" placeholder="Ex: Arena Campina" value={form.location} onChange={handleChange} />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Data e Hora</label>
            <input style={styles.input} name="dateTime" type="datetime-local" value={form.dateTime} onChange={handleChange} />
          </div>

          <div style={styles.row}>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Custo da Quadra (R$)</label>
              <input style={styles.input} name="courtCost" type="number" min="0" step="0.01" placeholder="248.00" value={form.courtCost} onChange={handleChange} />
            </div>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Máx. Jogadores</label>
              <input style={styles.input} name="maxPlayers" type="number" min="2" max="100" placeholder="16" value={form.maxPlayers} onChange={handleChange} />
            </div>
          </div>

          {error && <p style={styles.errorText}>{error}</p>}

          <button type="submit" style={{ ...styles.submitBtn, opacity: loading ? 0.7 : 1 }} disabled={loading}>
            {loading ? 'Criando...' : 'Criar Partida'}
          </button>
        </form>
      </div>
    </div>
  )
}

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.8)',
    display: 'flex',
    alignItems: 'center',      // centralizado verticalmente
    justifyContent: 'center',  // centralizado horizontalmente
    zIndex: 200,
    padding: '20px',
  },
  modal: {
    background: '#1c1c1c',
    borderRadius: 20,
    padding: '24px 20px',
    width: '100%',
    maxWidth: 440,
    maxHeight: '90vh',
    overflowY: 'auto',
  },
  modalHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 800,
    color: '#fff',
  },
  closeBtn: { background: 'none', padding: 4 },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  field: { display: 'flex', flexDirection: 'column', gap: 6 },
  row: { display: 'flex', gap: 12 },
  label: { fontSize: 13, color: '#9ca3af', fontWeight: 500 },
  input: {
    background: '#2a2a2a',
    border: '1px solid #3a3a3a',
    borderRadius: 10,
    padding: '14px 12px',
    color: '#fff',
    fontSize: 15,
    width: '100%',
    colorScheme: 'dark',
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
  },
  errorText: { color: '#ef4444', fontSize: 14, textAlign: 'center' },
}
