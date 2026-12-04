import React, { useState, useEffect } from 'react';
import api from '../services/api';
import styles from './Rateio.module.css';
import {
  ChevronLeft,
  UserPlus,
  CheckCircle2,
  Share2,
  Copy,
  Check,
  Shuffle,
} from 'lucide-react';

export default function Rateio({ match, userProfile, onBack }) {
  const [rateioData, setRateioData] = useState(null);
  const [teams, setTeams] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedPix, setCopiedPix] = useState(false);
  const [teamsError, setTeamsError] = useState('');

  const isAdmin = userProfile?.role === 'ADMIN';

  useEffect(() => {
    fetchRateio();
  }, [match?.id]);

  const fetchRateio = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.get(`/matches/${match.id}/rateio`);
      setRateioData(response.data);
    } catch (err) {
      console.error('Erro ao buscar rateio:', err);
      setError('Erro ao carregar os dados do rateio.');
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePaid = async (person) => {
    if (!isAdmin || !person.attendanceId) return;
    try {
      await api.patch(`/attendances/${person.attendanceId}/payment`, null, {
        params: { paid: !person.paid },
      });
      await fetchRateio();
    } catch (err) {
      alert(err.response?.data?.message || 'Erro ao atualizar pagamento.');
    }
  };

  const handleDrawTeams = async () => {
    try {
      setTeamsError('');
      const res = await api.get(`/matches/${match.id}/teams`);
      setTeams(res.data);
    } catch (err) {
      setTeamsError(
        err.response?.data?.message ||
          'Confirme pelo menos 2 jogadores para sortear os times.'
      );
    }
  };

  const handleCopyPix = async () => {
    if (!rateioData?.pixKey) return;
    await navigator.clipboard.writeText(rateioData.pixKey);
    setCopiedPix(true);
    setTimeout(() => setCopiedPix(false), 2000);
  };

  const formatCurrency = (value) =>
    Number(value || 0).toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const handleShare = () => {
    const pixLine = rateioData?.pixKey ? `\nPIX: ${rateioData.pixKey}` : '';
    const text = `EasyRacha – ${match.location}\nRateio por avulso: R$ ${formatCurrency(
      rateioData?.costPerPerson
    )}\nConfirmados: ${rateioData?.confirmedCount || 0}/${
      rateioData?.maxPlayers || 0
    }${pixLine}`;

    if (navigator.share) {
      navigator.share({ title: 'EasyRacha', text });
    } else {
      navigator.clipboard.writeText(text);
      alert('Rateio copiado para a área de transferência!');
    }
  };

  const courtCost = Number(rateioData?.courtCost || 0);
  const collected = Number(rateioData?.collected || 0);
  const remainingAmount = Number(rateioData?.remainingAmount || 0);
  const costPerPerson = Number(rateioData?.costPerPerson || 0);
  const confirmed = rateioData?.confirmed || [];
  const pending = rateioData?.pending || [];

  const total = courtCost > 0 ? courtCost : 1;
  const collectedPct = Math.min((collected / total) * 100, 100);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const collectedDash = (collectedPct / 100) * circumference;
  const remainingDash = circumference - collectedDash;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <button type="button" className={styles.backBtn} onClick={onBack} aria-label="Voltar">
          <ChevronLeft size={24} />
        </button>
        <span className={styles.headerTitle}>{match?.location}</span>
      </header>

      {loading ? (
        <p className={styles.loading}>Carregando rateio...</p>
      ) : error ? (
        <div className={styles.errorBox}>
          <p className={styles.errorText}>{error}</p>
          <button type="button" className={styles.retryBtn} onClick={fetchRateio}>
            Tentar Novamente
          </button>
        </div>
      ) : (
        <div className={styles.content}>
          <div className={styles.rateioHeader}>
            <h1 className={styles.rateioValue}>
              Rateio Atual: R$ {formatCurrency(costPerPerson)}
            </h1>
            <p className={styles.rateioSub}>
              por jogador avulso ({rateioData?.casualCount || 0} avulsos /{' '}
              {rateioData?.monthlyCount || 0} mensalistas)
            </p>
          </div>

          {/* Donut chart */}
          <div className={styles.chartWrapper}>
            <svg width="140" height="140" viewBox="0 0 140 140" aria-label="Gráfico de rateio">
              <circle cx="70" cy="70" r={radius} fill="none" stroke="#333" strokeWidth="16" />
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#4ade80"
                strokeWidth="16"
                strokeDasharray={`${collectedDash} ${remainingDash}`}
                strokeLinecap="round"
                transform="rotate(-90 70 70)"
              />
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#FF6B00"
                strokeWidth="16"
                strokeDasharray={`${remainingDash} ${collectedDash}`}
                strokeDashoffset={-collectedDash}
                strokeLinecap="round"
                transform="rotate(-90 70 70)"
              />
              <text
                x="70"
                y="75"
                textAnchor="middle"
                fill="#fff"
                fontSize="16"
                fontWeight="700"
              >
                {Math.round(collectedPct)}%
              </text>
            </svg>

            <div className={styles.legend}>
              <span className={styles.legendItem}>
                <span className={styles.dotGreen} /> Arrecadado: R$ {formatCurrency(collected)}
              </span>
              <span className={styles.legendItem}>
                <span className={styles.dotOrange} /> Faltam: R$ {formatCurrency(remainingAmount)}
              </span>
            </div>
          </div>

          {rateioData?.pixKey && (
            <div className={styles.pixBox}>
              <div>
                <span className={styles.pixLabel}>Chave PIX para pagamento</span>
                <p className={styles.pixKey}>{rateioData.pixKey}</p>
              </div>
              <button type="button" className={styles.copyPixBtn} onClick={handleCopyPix}>
                {copiedPix ? <Check size={16} /> : <Copy size={16} />}
                {copiedPix ? 'Copiado' : 'Copiar'}
              </button>
            </div>
          )}

          {/* Confirmed */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>
                Confirmados ({confirmed.length}/{rateioData?.maxPlayers || 0})
              </h2>
              <CheckCircle2 size={18} color="#4ade80" />
            </div>
            <div className={styles.participantList}>
              {confirmed.map((person) => (
                <div key={person.playerId} className={styles.participantRow}>
                  <div className={styles.participantLeft}>
                    <div className={styles.avatar}>
                      {person.name?.charAt(0).toUpperCase() || '?'}
                    </div>
                    <div>
                      <p className={styles.participantName}>{person.name}</p>
                      <span className={styles.participantMeta}>
                        {person.type === 'MONTHLY' ? 'Mensalista (Isento)' : 'Avulso'}
                        {person.phone && person.phone !== 'Não informado'
                          ? ` • ${person.phone}`
                          : ''}
                      </span>
                    </div>
                  </div>
                  {person.type === 'CASUAL' && (
                    <button
                      type="button"
                      className={`${styles.payBadge} ${
                        person.paid ? styles.payBadgePaid : styles.payBadgePending
                      }`}
                      onClick={() => handleTogglePaid(person)}
                      disabled={!isAdmin}
                      title={isAdmin ? 'Clique para alternar pagamento' : 'Status do pagamento'}
                    >
                      {person.paid ? 'Pago ✓' : isAdmin ? 'Marcar Pago' : 'Pendente'}
                    </button>
                  )}
                </div>
              ))}
              {confirmed.length === 0 && (
                <p className={styles.emptyText}>Nenhum confirmado ainda.</p>
              )}
            </div>
          </section>

          {/* Pending */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Faltam Confirmar</h2>
              <UserPlus size={18} color="#888" />
            </div>
            <div className={styles.avatarRow}>
              {pending.map((person) => (
                <div key={person.playerId} className={styles.avatarItem}>
                  <div className={`${styles.avatar} ${styles.avatarPending}`}>
                    {person.name?.charAt(0).toUpperCase() || '?'}
                  </div>
                  <span className={styles.avatarName}>{person.name?.split(' ')[0]}</span>
                </div>
              ))}
              {pending.length === 0 && (
                <p className={styles.emptyText}>Todos os jogadores da base confirmaram!</p>
              )}
            </div>
          </section>

          {/* Team Draw */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Sorteio de Times</h2>
              <button type="button" className={styles.drawBtn} onClick={handleDrawTeams}>
                <Shuffle size={15} />
                {teams ? 'Resortear' : 'Sortear Times'}
              </button>
            </div>
            {teamsError && <p className={styles.errorText}>{teamsError}</p>}
            {teams && (
              <div className={styles.teamsGrid}>
                <div className={styles.teamCol}>
                  <h3 className={styles.teamTitle}>Time A ({teams.teamA.length})</h3>
                  {teams.teamA.map((p) => (
                    <span key={p.playerId} className={styles.teamPlayer}>
                      • {p.name}
                    </span>
                  ))}
                </div>
                <div className={styles.teamCol}>
                  <h3 className={styles.teamTitle}>Time B ({teams.teamB.length})</h3>
                  {teams.teamB.map((p) => (
                    <span key={p.playerId} className={styles.teamPlayer}>
                      • {p.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          <button type="button" className={styles.shareBtn} onClick={handleShare}>
            <Share2 size={18} />
            Compartilhar Rateio
          </button>
        </div>
      )}
    </div>
  );
}
