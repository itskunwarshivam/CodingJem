import React, { useEffect, useState } from 'react';
import api from '../../services/api';

export default function AllLots() {
  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/lots?limit=200&status=Listed').then(r => setLots(r.data.lots || [])).finally(() => setLoading(false));
  }, []);

  const filtered = lots.filter(l =>
    !search ||
    l.commodity.toLowerCase().includes(search.toLowerCase()) ||
    (l.ownerName || '').toLowerCase().includes(search.toLowerCase()) ||
    (l.location || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <h2>🌾 All Crop Lots</h2>
        <input style={{ width: '220px' }} placeholder="Search commodity / farmer..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="card">
        {loading ? <div className="loading">Loading lots...</div> : (
          <>
            <p style={{ color: '#94a3b8', fontSize: '0.83rem', marginBottom: '14px' }}>{filtered.length} listed lots</p>
            <table>
              <thead>
                <tr><th>Lot ID</th><th>Commodity</th><th>Farmer</th><th>Qty (Q)</th><th>₹/Qtl</th><th>Grade</th><th>Location</th><th>Status</th></tr>
              </thead>
              <tbody>
                {filtered.map(lot => (
                  <tr key={lot._id}>
                    <td><code style={{ color: '#60a5fa', fontSize: '0.78rem' }}>{lot.lotId}</code></td>
                    <td>{lot.commodity} {lot.variety && <span style={{ color: '#94a3b8', fontSize: '0.78rem' }}>({lot.variety})</span>}</td>
                    <td style={{ fontWeight: 600 }}>{lot.ownerName}</td>
                    <td>{lot.quantity}</td>
                    <td>₹{lot.expectedPrice}</td>
                    <td><span className="badge badge-green">{lot.grade || 'FAQ'}</span></td>
                    <td style={{ color: '#94a3b8', fontSize: '0.82rem' }}>{lot.location || '—'}</td>
                    <td><span className={`badge badge-${lot.status === 'Listed' ? 'green' : lot.status === 'Sold' ? 'blue' : 'red'}`}>{lot.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </div>
  );
}
