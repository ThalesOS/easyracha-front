import React, { useState, useEffect, useCallback } from 'react';
import api from './services/api';
import AuthPage from './pages/AuthPage';
import MatchList from './pages/MatchList';
import CheckIn from './pages/CheckIn';
import Rateio from './pages/Rateio';
import ProfilePage from './pages/ProfilePage';
import AnalyticsPage from './pages/AnalyticsPage';

// Screens: 'matches' | 'checkin' | 'rateio' | 'profile' | 'analytics'
export default function App() {
  const [userProfile, setUserProfile] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [screen, setScreen] = useState('matches');
  const [selectedMatch, setSelectedMatch] = useState(null);

  const loadProfile = useCallback(async () => {
    const token = localStorage.getItem('easyracha_token');
    if (!token) {
      setUserProfile(null);
      setAuthChecking(false);
      return;
    }

    try {
      const res = await api.get('/auth/me');
      setUserProfile(res.data);
    } catch (err) {
      localStorage.removeItem('easyracha_token');
      setUserProfile(null);
    } finally {
      setAuthChecking(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();

    const handleUnauthorized = () => {
      setUserProfile(null);
      setScreen('matches');
      setSelectedMatch(null);
    };

    window.addEventListener('easyracha:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('easyracha:unauthorized', handleUnauthorized);
  }, [loadProfile]);

  const handleLogout = () => {
    localStorage.removeItem('easyracha_token');
    setUserProfile(null);
    setScreen('matches');
    setSelectedMatch(null);
  };

  const handleCheckIn = (match) => {
    setSelectedMatch(match);
    setScreen('checkin');
  };

  const handleOpenRateio = (match) => {
    setSelectedMatch(match);
    setScreen('rateio');
  };

  const handleCheckInSuccess = async (match, goToRateio) => {
    await loadProfile();
    if (goToRateio) {
      setSelectedMatch(match);
      setScreen('rateio');
    } else {
      setScreen('matches');
    }
  };

  const handleBackToMatches = () => {
    setScreen('matches');
    setSelectedMatch(null);
  };

  if (authChecking) {
    return (
      <div style={{ color: '#888', textAlign: 'center', marginTop: '80px' }}>
        Carregando EasyRacha...
      </div>
    );
  }

  if (!userProfile) {
    return <AuthPage onAuthSuccess={loadProfile} />;
  }

  return (
    <>
      {screen === 'matches' && (
        <MatchList
          userProfile={userProfile}
          onCheckIn={handleCheckIn}
          onOpenRateio={handleOpenRateio}
          onChangeTab={setScreen}
          onProfileSync={loadProfile}
        />
      )}
      {screen === 'checkin' && selectedMatch && (
        <CheckIn
          match={selectedMatch}
          userProfile={userProfile}
          onBack={handleBackToMatches}
          onSuccess={handleCheckInSuccess}
        />
      )}
      {screen === 'rateio' && selectedMatch && (
        <Rateio
          match={selectedMatch}
          userProfile={userProfile}
          onBack={handleBackToMatches}
        />
      )}
      {screen === 'profile' && (
        <ProfilePage
          userProfile={userProfile}
          onRefreshProfile={loadProfile}
          onLogout={handleLogout}
          onChangeTab={setScreen}
        />
      )}
      {screen === 'analytics' && (
        <AnalyticsPage onChangeTab={setScreen} />
      )}
    </>
  );
}
