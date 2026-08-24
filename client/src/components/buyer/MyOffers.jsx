import React, { useEffect, useState } from 'react';
import api from '../../services/api';

export default function MyOffers() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const load = () => api.get('/offers/sent').then(r => setOffers(r.data.offers || [])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const withdraw = async id => {
    if (!window.confirm('Withdraw this offer?')) return;
    try {
      await api.put(`/offers/${id}/status`, { status: 'Withdrawn' });
      setMsg('Offer withdrawn.');
      load();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { setMsg(`Error: ${err.message}`); }
  };

  return (
    <div>
      <div className="page-header"><h2>🤝 My Active Bids</h2></div>
      {msg && <div className={`alert ${msg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}

      <div className="card">
        {loading ? <div className="loading">Loading bids...</div> : offers.length === 0 ? (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>No offers placed yet. Go to Browse Lots to make your first bid.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Commodity</th><th>Offered ₹/Qtl</th><th>Quantity</th><th>Total Value</th><th>Status</th><th>Date</th><th></th></tr>
            </thead>
            <tbody>
              {offers.map(o => (
                <tr key={o._id}>
                  <td style={{ fontWeight: 600 }}>{o.lotId?.commodity || o.commodity || '—'}</td>
                  <td style={{ color: '#22c55e', fontWeight: 700 }}>₹{o.offeredPrice}</td>
                  <td>{o.quantity} Qtl</td>
                  <td style={{ color: '#60a5fa' }}>₹{((o.offeredPrice || 0) * (o.quantity || 0)).toLocaleString('en-IN')}</td>
                  <td><span className={`badge badge-${o.status === 'Pending' ? 'yellow' : o.status === 'Accepted' ? 'green' : 'red'}`}>{o.status}</span></td>
                  <td style={{ color: '#94a3b8' }}>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                  <td>
                    {o.status === 'Pending' && (
                      <button className="btn btn-danger btn-sm" onClick={() => withdraw(o._id)}>Withdraw</button>
                    )}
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
