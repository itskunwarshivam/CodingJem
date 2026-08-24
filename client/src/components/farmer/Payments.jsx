import React, { useEffect, useState } from 'react';
import api from '../../services/api';

export default function Payments() {
  const [txns, setTxns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/transactions').then(r => setTxns(r.data.transactions || [])).finally(() => setLoading(false));
  }, []);

  const total    = txns.reduce((s, t) => s + (t.amount || 0), 0);
  const released = txns.filter(t => t.status === 'Released').reduce((s, t) => s + (t.amount || 0), 0);
  const inEscrow = total - released;

  return (
    <div>
      <div className="page-header"><h2>💰 Escrow Payments</h2></div>

      <div className="grid-3" style={{ marginBottom: '24px' }}>
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-value">₹{(total / 100000).toFixed(1)}L</div>
          <div className="stat-label">Total Trade Value</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-value" style={{ color: '#22c55e' }}>₹{(released / 100000).toFixed(1)}L</div>
          <div className="stat-label">Released to Account</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🔒</div>
          <div className="stat-value" style={{ color: '#fbbf24' }}>₹{(inEscrow / 100000).toFixed(1)}L</div>
          <div className="stat-label">In Escrow</div>
        </div>
      </div>

      <div className="card">
        {loading ? <div className="loading">Loading payments...</div> : txns.length === 0 ? (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>No payment records yet.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Txn ID</th><th>Commodity</th><th>Amount</th><th>Escrow Status</th><th>Delivery</th><th>Date</th></tr>
            </thead>
            <tbody>
              {txns.map(t => (
                <tr key={t._id}>
                  <td><code style={{ color: '#60a5fa', fontSize: '0.78rem' }}>{t.txnId}</code></td>
                  <td>{t.commodity}</td>
                  <td style={{ color: '#22c55e', fontWeight: 700 }}>₹{t.amount?.toLocaleString('en-IN')}</td>
                  <td><span className={`badge badge-${t.status === 'Released' ? 'green' : t.status === 'Disputed' ? 'red' : 'yellow'}`}>{t.status}</span></td>
                  <td><span className={`badge badge-${t.deliveryStatus === 'Delivered' ? 'green' : t.deliveryStatus === 'In Transit' ? 'blue' : 'yellow'}`}>{t.deliveryStatus}</span></td>
                  <td style={{ color: '#94a3b8' }}>{new Date(t.createdAt).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
