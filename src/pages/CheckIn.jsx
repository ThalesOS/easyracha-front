import React, { useState, useEffect } from 'react';
import api from '../services/api';
import styles from './CheckIn.module.css';
import { ChevronLeft } from 'lucide-react';

function applyPhoneMask(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export default function CheckIn({ match, userProfile, onBack, onSuccess }) {
  const [form, setForm] = useState({ name: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const initialPhone =
      userProfile?.phone && userProfile.phone !== 'Não informado'
        ? applyPhoneMask(userProfile.phone)
        : '';
    setForm({
      name: userProfile?.name || '',
      phone: initialPhone,
    });
  }, [userProfile]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({
      ...form,
      [name]: name === 'phone' ? applyPhoneMask(value) : value,
    });
    setError('');
  };

  const handleSubmit = async (goToRateio = false) => {
    if (!form.name.trim()) {
      setError('Nome completo é obrigatório.');
      return;
    }

    const digits = form.phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 11) {
      setError('Telefone inválido. Use o formato (XX) XXXXX-XXXX.');
      return;
    }

    if (!userProfile?.playerId) {
      setError('Perfil de jogador não identificado. Faça login novamente.');
      return;
    }

    try {
      setLoading(true);
      await api.post(`/attendances/${userProfile.playerId}/${match.id}`, null, {
        params: { phone: form.phone.trim() },
      });

      await onSuccess(match, goToRateio);
    } catch (err) {
      console.error('Erro no check-in:', err);
      setError(
        err.response?.data?.message ||
          'Erro ao confirmar presença. Tente novamente.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <button type="button" className={styles.backBtn} onClick={onBack} aria-label="Voltar">
          <ChevronLeft size={24} />
        </button>
        <div className={styles.stepIndicator}>
          <div className={styles.stepBar}>
            <div className={styles.stepFill} style={{ width: '50%' }} />
          </div>
          <span className={styles.stepText}>Check-in</span>
        </div>
      </header>

      <div className={styles.content}>
        <h1 className={styles.title}>Check-in: {match?.location}</h1>

        <div className={styles.iconWrapper}>
          <svg width="80" height="80" viewBox="0 0 80 80" fill="none" aria-hidden="true">
            <circle cx="40" cy="28" r="12" stroke="#FF6B00" strokeWidth="2.5" fill="none" />
            <line x1="40" y1="40" x2="40" y2="58" stroke="#FF6B00" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="40" y1="50" x2="28" y2="62" stroke="#FF6B00" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="40" y1="50" x2="52" y2="62" stroke="#FF6B00" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="28" y1="44" x2="52" y2="44" stroke="#FF6B00" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </div>

        <div className={styles.form}>
          <input
            className={styles.input}
            type="text"
            name="name"
            placeholder="Nome Completo"
            value={form.name}
            onChange={handleChange}
            readOnly={Boolean(userProfile?.name)}
          />
          <input
            className={styles.input}
            type="tel"
            name="phone"
            placeholder="Telefone (WhatsApp) (XX) XXXXX-XXXX"
            value={form.phone}
            onChange={handleChange}
            autoComplete="tel"
          />
          {error && <p className={styles.error}>{error}</p>}
        </div>
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.btnPrimary}
          onClick={() => handleSubmit(false)}
          disabled={loading}
        >
          {loading ? 'Salvando...' : 'Confirmar Presença'}
        </button>
        <button
          type="button"
          className={styles.btnSecondary}
          onClick={() => handleSubmit(true)}
          disabled={loading}
        >
          {loading ? 'Salvando...' : 'Confirmar e Ver Rateio'}
        </button>
      </div>
    </div>
  );
}
