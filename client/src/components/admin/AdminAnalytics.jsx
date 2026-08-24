import React, { useEffect, useState } from 'react';
import api from '../../services/api';

export default function AdminAnalytics() {
  const [stats, setStats] = useState({ users: 0, lots: 0, disputes: 0, txnValue: 0, txnCount: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/users?limit=1'),
      api.get('/lots?limit=1'),
      api.get('/disputes'),
      api.get('/transactions/stats'),
    ]).then(([usersRes, lotsRes, disputesRes, statsRes]) => {
      setStats({
        users: usersRes.data.total || 0,
        lots: lotsRes.data.total || 0,
        disputes: disputesRes.data.count || 0,
        txnValue: statsRes.data.totalValue || 0,
        txnCount: statsRes.data.total || 0,
      });
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading analytics...</div>;

  return (
    <div>
      <div className="page-header">
        <h2>📊 System Analytics</h2>
        <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>CodingJem Admin Dashboard</span>
      </div>

      <div className="grid-4" style={{ marginBottom: '24px' }}>
        {[
          { icon: '👥', label: 'Registered Users',   value: stats.users,    color: '#22c55e' },
          { icon: '🌾', label: 'Total Crop Lots',     value: stats.lots,     color: '#60a5fa' },
          { icon: '⚠️', label: 'Active Disputes',     value: stats.disputes, color: '#f87171' },
          { icon: '💰', label: 'Trade Volume',        value: `₹${(stats.txnValue / 100000).toFixed(1)}L`, color: '#a78bfa' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginBottom: '14px', fontSize: '1rem', fontWeight: 700 }}>🏷️ Platform Info</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.87rem' }}>
            {[
              ['🌐 Platform', 'CodingJem AgriMarket Intelligence'],
              ['⚙️ Stack', 'MERN (MongoDB + Express + React + Node.js)'],
              ['🔐 Auth', 'JWT + bcryptjs (role-based)'],
              ['📦 Payments', 'Escrow model with delivery-triggered release'],
              ['📈 Data Source', 'AGMARKNET (mandi prices)'],
              ['🚀 Version', '1.0.0'],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(34,197,94,0.07)', paddingBottom: '8px' }}>
                <span style={{ color: '#94a3b8' }}>{k}</span>
                <span style={{ fontWeight: 600, textAlign: 'right', maxWidth: '60%' }}>{v}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '14px', fontSize: '1rem', fontWeight: 700 }}>📋 Quick Stats</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.87rem' }}>
            {[
              ['Total Transactions', stats.txnCount],
              ['Total Trade Value', `₹${stats.txnValue.toLocaleString('en-IN')}`],
              ['Open Disputes', stats.disputes],
              ['Crop Lots Listed', stats.lots],
              ['Platform Users', stats.users],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(34,197,94,0.07)', paddingBottom: '8px' }}>
                <span style={{ color: '#94a3b8' }}>{k}</span>
                <span style={{ fontWeight: 700, color: '#22c55e' }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
