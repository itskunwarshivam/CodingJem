import React from 'react';
import { useAuth } from './context/AuthContext';
import AuthPage from './components/auth/AuthPage';
import Dashboard from './components/layout/Dashboard';

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#0a0f0a', color: '#22c55e' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🌾</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>CodingJem</div>
          <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '8px' }}>Loading platform...</div>
        </div>
      </div>
    );
  }

  return user ? <Dashboard /> : <AuthPage />;
}
