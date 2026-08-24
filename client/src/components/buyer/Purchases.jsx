import React, { useEffect, useState } from 'react';
import api from '../../services/api';

export default function Purchases() {
  const [txns, setTxns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/transactions').then(r => setTxns(r.data.transactions || [])).finally(() => setLoading(false));
  }, []);

  const total     = txns.reduce((s, t) => s + (t.amount || 0), 0);
  const delivered = txns.filter(t => t.deliveryStatus === 'Delivered').length;

  return (
    <div>
      <div className="page-header"><h2>📦 Purchase History</h2></div>

      <div className="grid-3" style={{ marginBottom: '24px' }}>
        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div className="stat-value">{txns.length}</div>
          <div className="stat-label">Total Purchases</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-value">₹{(total / 100000).toFixed(1)}L</div>
          <div className="stat-label">Total Spent</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-value" style={{ color: '#22c55e' }}>{delivered}</div>
          <div className="stat-label">Delivered</div>
        </div>
      </div>

      <div className="card">
        {loading ? <div className="loading">Loading...</div> : txns.length === 0 ? (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>No purchase history yet.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Txn ID</th><th>Commodity</th><th>Qty (Q)</th><th>Amount</th><th>Farmer</th><th>Escrow</th><th>Delivery</th></tr>
            </thead>
            <tbody>
              {txns.map(t => (
                <tr key={t._id}>
                  <td><code style={{ color: '#60a5fa', fontSize: '0.78rem' }}>{t.txnId}</code></td>
                  <td>{t.commodity}</td>
                  <td>{t.quantity}</td>
                  <td style={{ color: '#22c55e', fontWeight: 700 }}>₹{t.amount?.toLocaleString('en-IN')}</td>
                  <td>{t.farmerId?.name || '—'}</td>
                  <td><span className={`badge badge-${t.status === 'Released' ? 'green' : t.status === 'Disputed' ? 'red' : 'yellow'}`}>{t.status}</span></td>
                  <td><span className={`badge badge-${t.deliveryStatus === 'Delivered' ? 'green' : t.deliveryStatus === 'In Transit' ? 'blue' : 'yellow'}`}>{t.deliveryStatus}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
