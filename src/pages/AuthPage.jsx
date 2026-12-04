import React, { useState, useEffect } from 'react';
import api from '../services/api';
import styles from './AuthPage.module.css';
import { Trophy, Mail, Lock, User } from 'lucide-react';

export default function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'PLAYER',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Acorda a API no Render em segundo plano assim que a tela abre
    api.get('/health').catch(() => {});
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.email.trim() || !form.password.trim()) {
      setError('Preencha e-mail e senha.');
      return;
    }

    if (mode === 'register') {
      if (form.name.trim().length < 3) {
        setError('Nome completo deve ter pelo menos 3 caracteres.');
        return;
      }
      if (form.password.length < 6) {
        setError('A senha deve ter no mínimo 6 caracteres.');
        return;
      }
    }

    try {
      setLoading(true);
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload =
        mode === 'login'
          ? { email: form.email.trim(), password: form.password }
          : {
              name: form.name.trim(),
              email: form.email.trim(),
              password: form.password,
              role: form.role,
            };

      const res = await api.post(endpoint, payload);
      localStorage.setItem('easyracha_token', res.data.token);
      await onAuthSuccess();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (mode === 'login'
          ? 'E-mail ou senha inválidos.'
          : 'Não foi possível concluir o cadastro. Verifique os dados.');
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (email, password) => {
    setError('');
    try {
      setLoading(true);
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('easyracha_token', res.data.token);
      await onAuthSuccess();
    } catch (err) {
      setError('Não foi possível fazer login de demonstração.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.brand}>
        <div className={styles.logoCircle}>
          <Trophy size={32} color="#FF6B00" />
        </div>
        <h1 className={styles.title}>EasyRacha</h1>
        <p className={styles.subtitle}>
          Organize seus rachas, confirme presenças e divida os custos sem dor de cabeça.
        </p>
      </div>

      <div className={styles.card}>
        <div className={styles.tabs}>
          <button
            type="button"
            className={`${styles.tab} ${mode === 'login' ? styles.tabActive : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Entrar
          </button>
          <button
            type="button"
            className={`${styles.tab} ${mode === 'register' ? styles.tabActive : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            Criar Conta
          </button>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className={styles.inputGroup}>
              <User size={18} className={styles.inputIcon} />
              <input
                className={styles.input}
                type="text"
                name="name"
                placeholder="Nome completo"
                value={form.name}
                onChange={handleChange}
                autoComplete="name"
              />
            </div>
          )}

          <div className={styles.inputGroup}>
            <Mail size={18} className={styles.inputIcon} />
            <input
              className={styles.input}
              type="email"
              name="email"
              placeholder="E-mail"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
            />
          </div>

          <div className={styles.inputGroup}>
            <Lock size={18} className={styles.inputIcon} />
            <input
              className={styles.input}
              type="password"
              name="password"
              placeholder="Senha (mín. 6 caracteres)"
              value={form.password}
              onChange={handleChange}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          </div>

          {mode === 'register' && (
            <div className={styles.roleBox}>
              <label className={styles.roleLabel} htmlFor="role-select">
                Perfil de acesso
              </label>
              <select
                id="role-select"
                name="role"
                className={styles.select}
                value={form.role}
                onChange={handleChange}
              >
                <option value="PLAYER">Jogador (Check-in e Rateio)</option>
                <option value="ADMIN">Organizador / Admin (Criar e gerenciar rachas)</option>
              </select>
            </div>
          )}

          {error && <p className={styles.error}>{error}</p>}

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading
              ? 'Conectando ao servidor...'
              : mode === 'login'
              ? 'Entrar no EasyRacha'
              : 'Criar Conta'}
          </button>
        </form>

        <div className={styles.demoBox}>
          <span className={styles.demoTitle}>Acesso rápido (dados iniciais):</span>
          <div className={styles.demoActions}>
            <button
              type="button"
              className={styles.demoBtn}
              disabled={loading}
              onClick={() => handleDemoLogin('thales@easyracha.com', '123456')}
            >
              Entrar como Admin
            </button>
            <button
              type="button"
              className={styles.demoBtn}
              disabled={loading}
              onClick={() => handleDemoLogin('carlos@easyracha.com', '123456')}
            >
              Entrar como Jogador
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
