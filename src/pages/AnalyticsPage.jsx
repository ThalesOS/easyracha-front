import React, { useState, useEffect } from 'react';
import api from '../services/api';
import styles from './AnalyticsPage.module.css';
import BottomNav from '../components/BottomNav';
import { RefreshCw } from 'lucide-react';

export default function AnalyticsPage({ onChangeTab }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/matches/analytics');
      setData(res.data);
    } catch (err) {
      setError('Não foi possível carregar os indicadores.');
    } finally {
      setLoading(false);
    }
  };

  const formatMoney = (val) =>
    Number(val || 0).toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <span className={styles.logo}>EasyRacha</span>
        <button type="button" className={styles.refreshBtn} onClick={fetchAnalytics} aria-label="Atualizar analytics">
          <RefreshCw size={18} />
        </button>
      </header>

      <h1 className={styles.title}>Analytics</h1>

      {loading ? (
        <p className={styles.status}>Carregando indicadores...</p>
      ) : error ? (
        <p className={styles.error}>{error}</p>
      ) : (
        <div className={styles.grid}>
          <div className={styles.kpiCard}>
            <span className={styles.kpiLabel}>Total de Rachas</span>
            <strong className={styles.kpiValue}>{data?.totalMatches ?? 0}</strong>
          </div>
          <div className={styles.kpiCard}>
            <span className={styles.kpiLabel}>Em Aberto / Encerrados</span>
            <strong className={styles.kpiValue}>
              {data?.openMatches ?? 0} / {data?.finishedMatches ?? 0}
            </strong>
          </div>
          <div className={styles.kpiCard}>
            <span className={styles.kpiLabel}>Presenças Confirmadas</span>
            <strong className={styles.kpiValue}>{data?.totalConfirmedAttendances ?? 0}</strong>
          </div>
          <div className={styles.kpiCard}>
            <span className={styles.kpiLabel}>Jogadores na Base</span>
            <strong className={styles.kpiValue}>{data?.totalRegisteredPlayers ?? 0}</strong>
          </div>
          <div className={`${styles.kpiCard} ${styles.kpiWide}`}>
            <span className={styles.kpiLabel}>Custo Total das Quadras</span>
            <strong className={styles.kpiValueOrange}>
              R$ {formatMoney(data?.totalCourtCost)}
            </strong>
          </div>
          <div className={`${styles.kpiCard} ${styles.kpiWide}`}>
            <span className={styles.kpiLabel}>Total Arrecadado (Confirmado Pago)</span>
            <strong className={styles.kpiValueGreen}>
              R$ {formatMoney(data?.totalCollected)}
            </strong>
          </div>
        </div>
      )}

      <BottomNav activeTab="analytics" onChangeTab={onChangeTab} />
    </div>
  );
}
