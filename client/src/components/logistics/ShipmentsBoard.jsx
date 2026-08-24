import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const DELIVERY_STATUSES = ['Pending', 'In Transit', 'Delivered', 'Failed'];
const statusColor = { Pending: 'yellow', 'In Transit': 'blue', Delivered: 'green', Failed: 'red' };

export default function ShipmentsBoard() {
  const [txns, setTxns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const load = () => api.get('/transactions').then(r => setTxns(r.data.transactions || [])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const updateDelivery = async (id, status) => {
    try {
      await api.put(`/transactions/${id}/delivery`, { deliveryStatus: status });
      setMsg(`Status updated → ${status}`);
      load();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { setMsg(`Error: ${err.message}`); }
  };

  return (
    <div>
      <div className="page-header"><h2>📋 Shipments Board</h2></div>
      {msg && <div className={`alert ${msg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}

      <div className="card">
        {loading ? <div className="loading">Loading shipments...</div> : txns.length === 0 ? (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>No active shipments found.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Txn ID</th><th>Commodity</th><th>Qty (Q)</th><th>Farmer</th><th>Buyer</th><th>Amount</th><th>Status</th><th>Update Status</th></tr>
            </thead>
            <tbody>
              {txns.map(t => (
                <tr key={t._id}>
                  <td><code style={{ color: '#60a5fa', fontSize: '0.78rem' }}>{t.txnId}</code></td>
                  <td>{t.commodity}</td>
                  <td>{t.quantity}</td>
                  <td>{t.farmerId?.name || '—'}</td>
                  <td>{t.buyerId?.name || '—'}</td>
                  <td style={{ color: '#22c55e', fontWeight: 700 }}>₹{t.amount?.toLocaleString('en-IN')}</td>
                  <td><span className={`badge badge-${statusColor[t.deliveryStatus] || 'yellow'}`}>{t.deliveryStatus}</span></td>
                  <td>
                    <select
                      style={{ width: 'auto', padding: '4px 8px', fontSize: '0.8rem' }}
                      value={t.deliveryStatus}
                      onChange={e => updateDelivery(t._id, e.target.value)}
                    >
                      {DELIVERY_STATUSES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
