import React from 'react';
import styles from './BottomNav.module.css';
import { LayoutGrid, User, BarChart3 } from 'lucide-react';

export default function BottomNav({ activeTab, onChangeTab }) {
  return (
    <nav className={styles.bottomNav}>
      <button
        type="button"
        className={`${styles.navItem} ${activeTab === 'matches' ? styles.navActive : ''}`}
        onClick={() => onChangeTab('matches')}
      >
        <LayoutGrid size={20} />
        <span>Matches</span>
      </button>
      <button
        type="button"
        className={`${styles.navItem} ${activeTab === 'profile' ? styles.navActive : ''}`}
        onClick={() => onChangeTab('profile')}
      >
        <User size={20} />
        <span>Perfil</span>
      </button>
      <button
        type="button"
        className={`${styles.navItem} ${activeTab === 'analytics' ? styles.navActive : ''}`}
        onClick={() => onChangeTab('analytics')}
      >
        <BarChart3 size={20} />
        <span>Analytics</span>
      </button>
    </nav>
  );
}
