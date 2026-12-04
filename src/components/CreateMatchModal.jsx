import React, { useState } from 'react';
import api from '../services/api';
import styles from './CreateMatchModal.module.css';
import { X } from 'lucide-react';

export default function CreateMatchModal({ onClose, onCreated }) {
  const [form, setForm] = useState({
    location: '',
    sport: 'Futebol Society',
    dateTime: '',
    courtCost: '',
    maxPlayers: '14',
    pixKey: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.location.trim() || form.location.trim().length < 3) {
      setError('Informe o local do racha (mín. 3 caracteres).');
      return;
    }
    if (!form.dateTime) {
      setError('Informe a data e horário da partida.');
      return;
    }
    const cost = Number(form.courtCost);
    if (!cost || cost <= 0) {
      setError('O custo da quadra deve ser maior que zero.');
      return;
    }
    const maxP = Number(form.maxPlayers);
    if (!Number.isInteger(maxP) || maxP < 2) {
      setError('O número mínimo de jogadores é 2.');
      return;
    }

    try {
      setLoading(true);
      await api.post('/matches', {
        location: form.location.trim(),
        sport: form.sport.trim() || 'Futebol Society',
        dateTime: form.dateTime.length === 16 ? `${form.dateTime}:00` : form.dateTime,
        courtCost: cost,
        maxPlayers: maxP,
        pixKey: form.pixKey.trim() || null,
      });
      onCreated();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Erro ao criar racha. Verifique os dados e tente novamente.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="Novo Racha">
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Novo Racha</h2>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Fechar">
            <X size={20} />
          </button>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <label className={styles.label}>
            Local / Quadra *
            <input
              className={styles.input}
              type="text"
              name="location"
              placeholder="Ex: Arena Society Campina"
              value={form.location}
              onChange={handleChange}
            />
          </label>

          <label className={styles.label}>
            Modalidade
            <input
              className={styles.input}
              type="text"
              name="sport"
              placeholder="Futebol Society"
              value={form.sport}
              onChange={handleChange}
            />
          </label>

          <label className={styles.label}>
            Data e Horário *
            <input
              className={styles.input}
              type="datetime-local"
              name="dateTime"
              value={form.dateTime}
              onChange={handleChange}
            />
          </label>

          <div className={styles.row}>
            <label className={styles.label}>
              Custo da Quadra (R$) *
              <input
                className={styles.input}
                type="number"
                step="0.01"
                min="1"
                name="courtCost"
                placeholder="280.00"
                value={form.courtCost}
                onChange={handleChange}
              />
            </label>

            <label className={styles.label}>
              Máx. Jogadores *
              <input
                className={styles.input}
                type="number"
                min="2"
                name="maxPlayers"
                value={form.maxPlayers}
                onChange={handleChange}
              />
            </label>
          </div>

          <label className={styles.label}>
            Chave PIX (opcional)
            <input
              className={styles.input}
              type="text"
              name="pixKey"
              placeholder="E-mail, CPF, telefone ou chave aleatória"
              value={form.pixKey}
              onChange={handleChange}
            />
          </label>

          {error && <p className={styles.error}>{error}</p>}

          <div className={styles.actions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose} disabled={loading}>
              Cancelar
            </button>
            <button type="submit" className={styles.saveBtn} disabled={loading}>
              {loading ? 'Criando...' : 'Criar Racha'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
