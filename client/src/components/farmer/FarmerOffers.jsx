import React, { useEffect, useState } from 'react';
import api from '../../services/api';

export default function FarmerOffers() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const load = () => api.get('/offers/received').then(r => setOffers(r.data.offers || [])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleAction = async (id, status) => {
    try {
      await api.put(`/offers/${id}/status`, { status });
      setMsg(`Offer ${status.toLowerCase()} successfully!`);
      load();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      setMsg(`Error: ${err.message}`);
    }
  };

  return (
    <div>
      <div className="page-header"><h2>🤝 Buyer Offers Received</h2></div>
      {msg && <div className={`alert ${msg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}

      <div className="card">
        {loading ? <div className="loading">Loading offers...</div> : offers.length === 0 ? (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>No offers received yet. List your crop lots to attract buyers.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Buyer</th><th>Commodity</th><th>Offered ₹/Qtl</th><th>Qty (Q)</th><th>Message</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {offers.map(o => (
                <tr key={o._id}>
                  <td style={{ fontWeight: 600 }}>{o.buyerName}</td>
                  <td>{o.lotId?.commodity || o.commodity || '—'}</td>
                  <td style={{ color: '#22c55e', fontWeight: 700 }}>₹{o.offeredPrice}</td>
                  <td>{o.quantity}</td>
                  <td style={{ color: '#94a3b8', fontSize: '0.82rem', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{o.message || '—'}</td>
                  <td><span className={`badge badge-${o.status === 'Pending' ? 'yellow' : o.status === 'Accepted' ? 'green' : 'red'}`}>{o.status}</span></td>
                  <td>
                    {o.status === 'Pending' && (
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button className="btn btn-primary btn-sm" onClick={() => handleAction(o._id, 'Accepted')}>✅ Accept</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleAction(o._id, 'Rejected')}>❌ Reject</button>
                      </div>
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
