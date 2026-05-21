import React, { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { setAuthToken } from './services/api'
import LoginPage from './pages/LoginPage'
import MatchesPage from './pages/MatchesPage'
import CheckinPage from './pages/CheckinPage'
import RateioPage from './pages/RateioPage'
import PerfilPage from './pages/PerfilPage'
import AnalyticsPage from './pages/AnalyticsPage'

function TokenSync() {
  const { token } = useAuth()
  useEffect(() => { setAuthToken(token) }, [token])
  return null
}

function PrivateRoute({ children }) {
  const { auth } = useAuth()
  if (!auth) return <Navigate to="/login" replace />
  return children
}

function PublicRoute({ children }) {
  const { auth } = useAuth()
  if (auth) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <TokenSync />
        <Routes>
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/" element={<PrivateRoute><MatchesPage /></PrivateRoute>} />
          <Route path="/checkin/:matchId" element={<PrivateRoute><CheckinPage /></PrivateRoute>} />
          <Route path="/rateio/:matchId" element={<PrivateRoute><RateioPage /></PrivateRoute>} />
          <Route path="/perfil" element={<PrivateRoute><PerfilPage /></PrivateRoute>} />
          <Route path="/analytics" element={<PrivateRoute><AnalyticsPage /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
