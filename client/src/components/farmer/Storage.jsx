import React, { useEffect, useState } from 'react';
import api from '../../services/api';

export default function Storage() {
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/warehouses').then(r => setWarehouses(r.data.warehouses || [])).finally(() => setLoading(false));
  }, []);

  const pct = w => Math.min(100, Math.round((w.usedQtl / w.capacityQtl) * 100));
  const statusColor = { Operational: 'green', 'Near Full': 'yellow', 'Under Maintenance': 'red', Closed: 'red' };

  return (
    <div>
      <div className="page-header"><h2>🏬 Warehousing & Cold Storage</h2></div>

      {loading ? <div className="loading">Loading warehouses...</div> : warehouses.length === 0 ? (
        <div className="card">
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>No warehouses found. Admin can add registered facilities.</p>
        </div>
      ) : (
        <>
          <div className="grid-3" style={{ marginBottom: '24px' }}>
            {warehouses.map(w => (
              <div key={w._id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <div style={{ fontSize: '0.93rem', fontWeight: 700, lineHeight: 1.3 }}>{w.name}</div>
                  <span className={`badge badge-${statusColor[w.status] || 'yellow'}`} style={{ flexShrink: 0, marginLeft: '8px' }}>{w.status}</span>
                </div>

                <div style={{ display: 'flex', gap: '14px', marginBottom: '10px', flexWrap: 'wrap' }}>
                  {[
                    ['Type', w.type],
                    ['Temp', w.temperatureC],
                    ['Humidity', w.humidityPct],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <div style={{ fontSize: '0.65rem', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '2px' }}>{k}</div>
                      <div style={{ fontSize: '0.83rem' }}>{v}</div>
                    </div>
                  ))}
                </div>

                {w.ratePerQtlPerMonth > 0 && (
                  <div style={{ fontSize: '0.78rem', color: '#60a5fa', marginBottom: '8px' }}>
                    💰 ₹{w.ratePerQtlPerMonth}/Qtl/month
                  </div>
                )}

                <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: '6px' }}>
                  {w.usedQtl.toLocaleString('en-IN')} / {w.capacityQtl.toLocaleString('en-IN')} Qtl used
                </div>
                <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden', height: '6px', marginBottom: '4px' }}>
                  <div style={{ width: `${pct(w)}%`, background: pct(w) > 85 ? '#f87171' : '#22c55e', height: '100%', borderRadius: '4px' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#94a3b8' }}>
                  <span>{pct(w)}% full</span>
                  {w.contact && <span>{w.contact}</span>}
                </div>

                {w.isWdraRegistered && (
                  <div style={{ marginTop: '8px', fontSize: '0.7rem', color: '#22c55e', background: 'rgba(34,197,94,0.07)', borderRadius: '6px', padding: '4px 8px' }}>
                    ✅ WDRA Registered — e-NWR Eligible
                    {w.wdraRegistrationNo && <span style={{ color: '#94a3b8', marginLeft: '6px' }}>({w.wdraRegistrationNo})</span>}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '10px', fontSize: '0.95rem', fontWeight: 700 }}>📋 About WDRA Warehousing</h3>
            <p style={{ color: '#94a3b8', fontSize: '0.87rem', lineHeight: 1.7 }}>
              WDRA-registered facilities issue <strong style={{ color: '#f1f5f9' }}>Digital Warehouse Receipts (e-NWR)</strong> upon deposit.
              These receipts can be pledged with banks for crop loans — a powerful tool for farmers to avoid distress selling.
              CodingJem facilitates the booking and receipt generation process.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
