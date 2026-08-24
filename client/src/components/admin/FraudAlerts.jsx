import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const severityColor = { High: 'red', Medium: 'yellow', Low: 'blue' };
const typeLabel = {
  MULTIPLE_DISPUTES: '⚠️ Multiple Disputes',
  SUSPICIOUSLY_LOW_OFFER: '💸 Suspicious Offer',
  NEW_ACCOUNT_HIGH_ACTIVITY: '🆕 New Account Activity',
  STALE_PENDING_APPROVAL: '⏳ Stale Pending',
};

export default function FraudAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => api.get('/admin/fraud-alerts').then(r => setAlerts(r.data.alerts || [])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const high = alerts.filter(a => a.severity === 'High').length;
  const medium = alerts.filter(a => a.severity === 'Medium').length;

  return (
    <div>
      <div className="page-header">
        <h2>🚨 Fraud Alerts</h2>
        <button className="btn btn-outline" onClick={load}>🔄 Refresh</button>
      </div>

      {alerts.length > 0 && (
        <div className="grid-3" style={{ marginBottom: '20px' }}>
          <div className="stat-card">
            <div className="stat-icon">🚨</div>
            <div className="stat-value" style={{ color: '#f87171' }}>{high}</div>
            <div className="stat-label">High Severity</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⚠️</div>
            <div className="stat-value" style={{ color: '#fbbf24' }}>{medium}</div>
            <div className="stat-label">Medium Severity</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📋</div>
            <div className="stat-value">{alerts.length}</div>
            <div className="stat-label">Total Alerts</div>
          </div>
        </div>
      )}

      <div className="card">
        {loading ? <div className="loading">Scanning for fraud signals...</div> : alerts.length === 0 ? (
          <p style={{ color: '#22c55e', textAlign: 'center', padding: '40px', fontSize: '1rem' }}>
            ✅ No fraud signals detected. Platform looks clean!
          </p>
        ) : (
          <table>
            <thead>
              <tr><th>Severity</th><th>Alert Type</th><th>User</th><th>Detail</th><th>Action</th></tr>
            </thead>
            <tbody>
              {alerts.map((a, i) => (
                <tr key={i}>
                  <td><span className={`badge badge-${severityColor[a.severity] || 'blue'}`}>{a.severity}</span></td>
                  <td style={{ fontWeight: 600, fontSize: '0.87rem' }}>{typeLabel[a.type] || a.type}</td>
                  <td style={{ color: '#94a3b8', fontSize: '0.87rem' }}>{a.userName || '—'}</td>
                  <td style={{ fontSize: '0.82rem', color: '#94a3b8', maxWidth: '260px' }}>{a.detail}</td>
                  <td>
                    {a.userId && (
                      <div style={{ display: 'flex', gap: '5px' }}>
                        <a href="#kyc" style={{ fontSize: '0.78rem', color: '#60a5fa', textDecoration: 'underline', cursor: 'pointer' }}>View User</a>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card" style={{ marginTop: '16px', background: 'rgba(248,113,113,0.04)', border: '1px solid rgba(248,113,113,0.1)' }}>
        <h3 style={{ marginBottom: '10px', fontSize: '0.95rem', fontWeight: 700 }}>🔍 Auto-Detection Rules</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.84rem', color: '#94a3b8' }}>
          {[
            ['⚠️ Multiple Disputes', 'User with >3 open disputes simultaneously'],
            ['💸 Suspicious Offer', 'Bid price >40% below AGMARKNET modal price for that commodity'],
            ['🆕 New Account Activity', 'Account created <48 hours ago with active offers'],
            ['⏳ Stale Pending', 'Registration pending for >7 days without admin action'],
          ].map(([title, desc]) => (
            <div key={title} style={{ display: 'flex', gap: '12px', padding: '8px 0', borderBottom: '1px solid rgba(34,197,94,0.06)' }}>
              <span style={{ minWidth: '180px', fontWeight: 600, color: '#f1f5f9' }}>{title}</span>
              <span>{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
