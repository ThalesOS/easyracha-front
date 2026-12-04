import React from 'react';
import styles from './ProfilePage.module.css';
import BottomNav from '../components/BottomNav';
import { User, Mail, Phone, Shield, Trophy, LogOut, RefreshCw } from 'lucide-react';

export default function ProfilePage({ userProfile, onRefreshProfile, onLogout, onChangeTab }) {
  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <span className={styles.logo}>EasyRacha</span>
        <button type="button" className={styles.refreshBtn} onClick={onRefreshProfile} aria-label="Atualizar perfil">
          <RefreshCw size={18} />
        </button>
      </header>

      <h1 className={styles.title}>Meu Perfil</h1>

      <div className={styles.card}>
        <div className={styles.avatarRow}>
          <div className={styles.avatar}>
            {userProfile?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <h2 className={styles.name}>{userProfile?.name || 'Usuário'}</h2>
            <span className={styles.badge}>
              {userProfile?.role === 'ADMIN' ? 'Organizador (ADMIN)' : 'Jogador (PLAYER)'}
            </span>
          </div>
        </div>

        <div className={styles.infoList}>
          <div className={styles.infoItem}>
            <Mail size={16} color="#FF6B00" />
            <span>{userProfile?.email}</span>
          </div>
          <div className={styles.infoItem}>
            <Phone size={16} color="#FF6B00" />
            <span>{userProfile?.phone || 'Não informado'}</span>
          </div>
          <div className={styles.infoItem}>
            <Shield size={16} color="#FF6B00" />
            <span>ID do Jogador: #{userProfile?.playerId ?? '-'}</span>
          </div>
          <div className={styles.infoItem}>
            <Trophy size={16} color="#FF6B00" />
            <span>Rachas confirmados: {userProfile?.matchesCount ?? 0}</span>
          </div>
        </div>
      </div>

      <button type="button" className={styles.logoutBtn} onClick={onLogout}>
        <LogOut size={18} />
        Sair da Conta
      </button>

      <BottomNav activeTab="profile" onChangeTab={onChangeTab} />
    </div>
  );
}
