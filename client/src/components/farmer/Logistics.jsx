import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const statusColor = { Pending: 'yellow', Loading: 'yellow', 'En Route': 'blue', Delivered: 'green', Failed: 'red', Cancelled: 'red' };

export default function Logistics() {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/shipments').then(r => setShipments(r.data.shipments || [])).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header"><h2>🚚 Transport & Logistics</h2></div>
      <div className="card" style={{ marginBottom: '16px', padding: '14px', background: 'rgba(96,165,250,0.06)', border: '1px solid rgba(96,165,250,0.2)' }}>
        <p style={{ color: '#94a3b8', fontSize: '0.87rem' }}>
          📦 Once a buyer accepts your lot and payment enters escrow, a logistics provider will create a shipment and you can track it here in real time.
        </p>
      </div>

      <div className="card">
        {loading ? <div className="loading">Loading shipments...</div> : shipments.length === 0 ? (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>No shipments linked to your lots yet.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Shipment ID</th><th>Vehicle</th><th>Commodity</th><th>Qty (Q)</th><th>Buyer</th><th>Route</th><th>ETA</th><th>Status</th><th>Progress</th></tr>
            </thead>
            <tbody>
              {shipments.map(s => (
                <tr key={s._id}>
                  <td><code style={{ color: '#60a5fa', fontSize: '0.78rem' }}>{s.shipmentId}</code></td>
                  <td style={{ fontSize: '0.83rem' }}>{s.vehicleNo || '—'}</td>
                  <td>{s.commodity}</td>
                  <td>{s.quantityQtl}</td>
                  <td>{s.buyerId?.name || '—'}</td>
                  <td style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{s.fromLocation} → {s.toLocation}</td>
                  <td style={{ color: '#94a3b8', fontSize: '0.82rem' }}>{s.eta ? new Date(s.eta).toLocaleDateString('en-IN') : '—'}</td>
                  <td><span className={`badge badge-${statusColor[s.status] || 'yellow'}`}>{s.status}</span></td>
                  <td style={{ minWidth: '80px' }}>
                    <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: '4px', height: '6px', overflow: 'hidden' }}>
                      <div style={{ width: `${s.progressPercent || 0}%`, background: s.progressPercent === 100 ? '#22c55e' : '#60a5fa', height: '100%' }} />
                    </div>
                    <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '2px', textAlign: 'center' }}>{s.progressPercent || 0}%</div>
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
