import React, { useState, useEffect } from 'react';
import api from '../services/api';
import styles from './MatchList.module.css';
import BottomNav from '../components/BottomNav';
import CreateMatchModal from '../components/CreateMatchModal';
import {
  Plus,
  Users,
  Calendar,
  DollarSign,
  PieChart,
  Trash2,
  Lock,
  Unlock,
  RefreshCw,
} from 'lucide-react';

export default function MatchList({
  userProfile,
  onCheckIn,
  onOpenRateio,
  onChangeTab,
  onProfileSync,
}) {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const isAdmin = userProfile?.role === 'ADMIN';

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.get('/matches');
      setMatches(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Erro ao buscar rachas:', err);
      setError('Erro ao carregar rachas. Tente novamente.');
      setMatches([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateTime) => {
    if (!dateTime) return '';
    const date = new Date(dateTime);
    return (
      date.toLocaleDateString('pt-BR') +
      ' – ' +
      date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    );
  };

  const calcEstimatedPerSlot = (match) => {
    if (!match.courtCost || !match.maxPlayers) return '0,00';
    return (Number(match.courtCost) / Number(match.maxPlayers))
      .toFixed(2)
      .replace('.', ',');
  };

  const getConfirmedCount = (match) => {
    if (typeof match.confirmedCount === 'number') return match.confirmedCount;
    if (Array.isArray(match.attendances)) {
      return match.attendances.filter((a) => a.confirmed).length;
    }
    return 0;
  };

  const getMyAttendance = (match) => {
    if (!userProfile?.playerId || !Array.isArray(match.attendances)) return null;
    return match.attendances.find(
      (a) => a.confirmed && a.player?.id === userProfile.playerId
    );
  };

  const handleCancelCheckIn = async (attendanceId) => {
    try {
      await api.delete(`/attendances/${attendanceId}`);
      await fetchMatches();
      if (onProfileSync) await onProfileSync();
    } catch (err) {
      alert(err.response?.data?.message || 'Erro ao cancelar presença.');
    }
  };

  const handleToggleFinish = async (match) => {
    try {
      await api.patch(`/matches/${match.id}/finish`, null, {
        params: { finished: !match.finished },
      });
      await fetchMatches();
    } catch (err) {
      alert(err.response?.data?.message || 'Erro ao alterar status da partida.');
    }
  };

  const handleDeleteMatch = async (match) => {
    if (!window.confirm(`Deseja realmente excluir o racha "${match.location}"?`)) {
      return;
    }
    try {
      await api.delete(`/matches/${match.id}`);
      await fetchMatches();
      if (onProfileSync) await onProfileSync();
    } catch (err) {
      alert(err.response?.data?.message || 'Erro ao excluir partida.');
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.brandWrap}>
          <span className={styles.logo}>EasyRacha</span>
          <span className={styles.userTag}>
            Olá, {userProfile?.name?.split(' ')[0] || 'Jogador'}
          </span>
        </div>
        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={fetchMatches}
            aria-label="Atualizar lista"
          >
            <RefreshCw size={18} />
          </button>
          {isAdmin && (
            <button
              type="button"
              className={styles.iconBtnOrange}
              onClick={() => setShowCreateModal(true)}
              aria-label="Novo racha"
            >
              <Plus size={20} />
            </button>
          )}
        </div>
      </header>

      <h1 className={styles.title}>Rachas Disponíveis</h1>

      <div className={styles.list}>
        {loading ? (
          <p className={styles.loading}>Carregando...</p>
        ) : error ? (
          <div className={styles.errorBox}>
            <p className={styles.errorText}>{error}</p>
            <button type="button" className={styles.retryBtn} onClick={fetchMatches}>
              Tentar Novamente
            </button>
          </div>
        ) : matches.length === 0 ? (
          <p className={styles.empty}>Nenhum racha disponível no momento.</p>
        ) : (
          matches.map((match) => {
            const confirmedCount = getConfirmedCount(match);
            const myAttendance = getMyAttendance(match);
            const isFull = confirmedCount >= (match.maxPlayers || 0);
            const isFinished = Boolean(match.finished);

            return (
              <div key={match.id} className={styles.card}>
                <div className={styles.cardTopRow}>
                  <h2 className={styles.cardTitle}>{match.location}</h2>
                  <span
                    className={`${styles.statusBadge} ${
                      isFinished ? styles.statusFinished : styles.statusOpen
                    }`}
                  >
                    {isFinished ? 'Encerrado' : isFull ? 'Lotado' : 'Aberto'}
                  </span>
                </div>

                <div className={styles.cardMeta}>
                  <span className={styles.metaItem}>
                    <Users size={14} /> {match.sport || 'Futebol Society'}
                  </span>
                  <span className={styles.metaItem}>
                    <Calendar size={14} /> {formatDate(match.dateTime)}
                  </span>
                  <span className={styles.metaItem}>
                    <DollarSign size={14} /> Quadra: R${' '}
                    {Number(match.courtCost || 0).toFixed(2).replace('.', ',')} (estim. R${' '}
                    {calcEstimatedPerSlot(match)}/vaga)
                  </span>
                </div>

                <div className={styles.progressBar}>
                  <div
                    className={styles.progressFill}
                    style={{
                      width: `${Math.min(
                        (confirmedCount / (match.maxPlayers || 1)) * 100,
                        100
                      )}%`,
                    }}
                  />
                </div>
                <span className={styles.confirmedCount}>
                  {confirmedCount}/{match.maxPlayers || 0} Confirmados
                </span>

                <div className={styles.cardButtons}>
                  {myAttendance ? (
                    <button
                      type="button"
                      className={styles.cancelCheckInBtn}
                      onClick={() => handleCancelCheckIn(myAttendance.id)}
                      disabled={isFinished}
                    >
                      Confirmado ✓ (Cancelar)
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={styles.confirmBtn}
                      onClick={() => onCheckIn(match)}
                      disabled={isFinished || isFull}
                    >
                      {isFinished
                        ? 'Racha Encerrado'
                        : isFull
                        ? 'Vagas Esgotadas'
                        : 'Confirmar Presença'}
                    </button>
                  )}

                  <button
                    type="button"
                    className={styles.rateioBtn}
                    onClick={() => onOpenRateio(match)}
                  >
                    <PieChart size={16} />
                    Rateio & Times
                  </button>
                </div>

                {isAdmin && (
                  <div className={styles.adminBar}>
                    <button
                      type="button"
                      className={styles.adminBtn}
                      onClick={() => handleToggleFinish(match)}
                    >
                      {isFinished ? <Unlock size={14} /> : <Lock size={14} />}
                      {isFinished ? 'Reabrir' : 'Encerrar'}
                    </button>
                    <button
                      type="button"
                      className={`${styles.adminBtn} ${styles.adminBtnDanger}`}
                      onClick={() => handleDeleteMatch(match)}
                    >
                      <Trash2 size={14} />
                      Excluir
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {showCreateModal && (
        <CreateMatchModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            fetchMatches();
          }}
        />
      )}

      <BottomNav activeTab="matches" onChangeTab={onChangeTab} />
    </div>
  );
}
