import React, { useEffect, useState } from 'react';
import api from '../../services/api';

export default function AdminTransactions() {
  const [txns, setTxns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/transactions').then(r => setTxns(r.data.transactions || [])).finally(() => setLoading(false));
  }, []);

  const total = txns.reduce((s, t) => s + (t.amount || 0), 0);

  return (
    <div>
      <div className="page-header">
        <h2>💳 All Transactions</h2>
        <span style={{ color: '#22c55e', fontWeight: 700 }}>Total: ₹{total.toLocaleString('en-IN')}</span>
      </div>

      <div className="card">
        {loading ? <div className="loading">Loading transactions...</div> : txns.length === 0 ? (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>No transactions yet.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Txn ID</th><th>Commodity</th><th>Farmer</th><th>Buyer</th><th>Amount</th><th>Escrow</th><th>Delivery</th><th>Date</th></tr>
            </thead>
            <tbody>
              {txns.map(t => (
                <tr key={t._id}>
                  <td><code style={{ color: '#60a5fa', fontSize: '0.78rem' }}>{t.txnId}</code></td>
                  <td>{t.commodity}</td>
                  <td>{t.farmerId?.name || '—'}</td>
                  <td>{t.buyerId?.name || '—'}</td>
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
